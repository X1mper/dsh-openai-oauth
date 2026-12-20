import { z } from 'zod';
import { isCodexProvider } from './codex-route.js';
import { validContextSample } from './context-pressure.js';
const routeSchema = z.object({ provider: z.string(), model: z.string() });
const viewSchema = z.object({
    provider: z.string(), model: z.string(), totalTokens: z.number().nonnegative().nullable(),
    capacity: z.number().positive().nullable(),
    source: z.enum(['contextUsage', 'unavailable']),
});
const stateSchema = z.object({
    route: routeSchema.nullable(),
    context: routeSchema.extend({ capacity: z.number().positive().nullable() }).nullable(),
    sample: z.number().nonnegative().nullable(),
    view: viewSchema.nullable(),
});
const sameRoute = (a, b) => a !== null && b !== null && a.provider === b.provider && a.model === b.model;
function publish(state) {
    const route = state.route;
    const view = !route || !isCodexProvider(route.provider) ? null : {
        ...route,
        capacity: sameRoute(route, state.context) ? state.context.capacity : null,
        totalTokens: state.sample,
        source: state.sample !== null ? 'contextUsage' : 'unavailable',
    };
    return { ...state, view: JSON.stringify(view) === JSON.stringify(state.view) ? state.view : view };
}
/** Expose only Codex's last valid measurement, with no text or derived prices. */
export const codexContextProjection = {
    key: 'codexContext', stateVersion: 3, stateSchema,
    init: () => ({ route: null, context: null, sample: null, view: null }),
    apply(state, event) {
        if (event.type === 'request/header') {
            const { provider, model } = event.data.header.config;
            return publish({ ...state, route: { provider, model }, sample: null });
        }
        if (event.type === 'request/context') {
            const { provider, model, contextWindow } = event.data;
            const capacity = Number.isSafeInteger(contextWindow) && contextWindow > 0 ? contextWindow : null;
            return publish({ ...state, context: { provider, model, capacity }, sample: null });
        }
        if (event.type === 'assistant/attempt' || event.type === 'compaction/summary' ||
            String(event.type) === 'image/offload' ||
            ('surfaceOp' in event && event.surfaceOp && event.surfaceOp !== 'append')) {
            return publish({ ...state, sample: null });
        }
        if (event.type !== 'assistant/message')
            return state;
        const usage = event.data.usage;
        const sample = state.route && isCodexProvider(state.route.provider)
            ? validContextSample(usage?.contextUsage, event.data.interrupted, state.route, event.data.message?.source)
            : null;
        return publish({ ...state, sample });
    },
    wire: { viewSchema: viewSchema.nullable(), view: (state) => state.view },
};
export const name = 'codex-context-indicator';
export const inject = ['sessionProjections'];
// 0.2.2: registration is asynchronous and must settle before consumers read snapshots.
export async function apply(ctx) { await ctx.sessionProjections.register(codexContextProjection); }
export default { name, inject, apply };
