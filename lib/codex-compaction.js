import { BasicCompactionEngine } from '@deepseek-ai/dsh-compaction-basic';
import { toolPairingBalancedBefore, toolPairingBalancedAfter, isCompactCheckpointSource } from '@deepseek-ai/dsh-compaction';
import { isCodexProvider } from './codex-route.js';
import { lastContextSample } from './context-pressure.js';
import { budgets, policyFor, selectRange } from './pressure-policy.js';
import Schema from '@deepseek-ai/schemastery';
function readThreshold(value) {
    const threshold = typeof value === 'object' ? value.get() : value;
    if (threshold !== undefined && (!Number.isSafeInteger(threshold) || threshold <= 0))
        throw new Error('thresholdTokens must be a positive safe integer');
    return threshold;
}
/** Codex pressure backend for the stock composition: dsh-agent-loop supplies
 * the provider/model assembly variables from the current model selection. */
export class CodexCompactionEngine extends BasicCompactionEngine {
    assembledRoutes = new WeakMap();
    static Config = Schema.object({
        ...BasicCompactionEngine.Config.dict,
        thresholdTokens: Schema.number().step(1).min(1).max(Number.MAX_SAFE_INTEGER).volatile().description('Codex pressure compaction token cap'),
    });
    thresholdTokens;
    constructor(ctx, config = {}) {
        const { thresholdTokens, ...basicConfig } = config;
        readThreshold(thresholdTokens);
        super(ctx, basicConfig);
        this.thresholdTokens = thresholdTokens;
        ctx.on('system-prompt/assemble', async (_assembly, context, next) => {
            if (context.agent)
                this.assembledRoutes.delete(context.agent);
            const assembly = await next();
            if (context.agent) {
                const { provider, model } = assembly.variables;
                if (provider && model)
                    this.assembledRoutes.set(context.agent, { provider, model });
                else
                    this.assembledRoutes.delete(context.agent);
            }
            return assembly;
        }, { prepend: true });
    }
    async compactIfNeeded(agent, trigger, signal) {
        // Preserve native overflow bookkeeping and its actual failed-request route.
        if (trigger !== 'pressure')
            return super.compactIfNeeded(agent, trigger, signal);
        const assembled = this.assembledRoutes.get(agent);
        const header = agent.session.requestHeader();
        // Scoped assembly hooks need not have run at the first pressure check (or
        // after replay). The durable request route is sufficient then. Never send a
        // Codex request through the superclass's aggregate-billing pressure path.
        const target = assembled ?? (header ? { provider: header.config.provider, model: header.config.model } : undefined);
        if (!target || !header)
            return null;
        if (target.provider !== header.config.provider || target.model !== header.config.model)
            return null;
        if (!isCodexProvider(target.provider))
            return super.compactIfNeeded(agent, trigger, signal);
        signal.throwIfAborted();
        // The public region summarizer uses the durable envelope. Do not summarize
        // under a previous model on the first step of a switch. Native overflow
        // recovery remains enabled and sees the newly admitted request's header.
        if (header?.config.provider !== target.provider || header.config.model !== target.model)
            return null;
        const policy = policyFor(this.config, target);
        const info = await this.ctx.llm.resolveModelInfo(target.provider, target.model, signal);
        const { threshold, retain } = budgets({ ...policy, thresholdTokens: readThreshold(this.thresholdTokens) }, info.context?.contextWindow ?? 0, header.config.maxTokens ?? info.defaultMaxTokens ?? 0);
        const occupied = lastContextSample(agent.session);
        if (occupied === null || occupied < threshold)
            return null;
        // Price only the span to retain locally. Never feed an estimated residual
        // back into a second summary. The next decision needs a new Codex sample.
        this.ctx.get('toolResultPruner')?.pruneSession(agent.session);
        const { nodes } = this.ctx.tokenMeter.measure(agent.session);
        const range = selectRange(agent.session, nodes, retain);
        if (!range || !toolPairingBalancedBefore(agent.session, range.start) ||
            !toolPairingBalancedAfter(agent.session, range.end))
            return null;
        if (this.onlyCheckpoints(agent, range.start, range.end))
            return null;
        return this.compactRegion(range.start, range.end, agent, signal);
    }
    onlyCheckpoints(agent, start, end) {
        const surface = agent.session.surface.nodes;
        const from = surface.findIndex(seq => seq === start);
        const to = surface.findIndex(seq => seq === end);
        if (from < 0 || to < from)
            throw new Error('Compaction range no longer on the surface');
        return surface.slice(from, to + 1).every(seq => {
            const event = agent.session.eventAt(seq);
            return event?.type === 'user/message' && !!event.data.source && isCompactCheckpointSource(event.data.source);
        });
    }
    // Overflow and model-switch recovery can call compactRegion directly.
    // Reject a no-op before the host creates a new compaction/start marker.
    async compactRegion(...args) {
        const [start, end, agent] = args;
        if (isCodexProvider(agent.session.requestHeader()?.config.provider) && this.onlyCheckpoints(agent, start, end)) {
            throw new Error('Codex compaction skipped: the range contains only a previous summary');
        }
        return super.compactRegion(...args);
    }
}
export default CodexCompactionEngine;
