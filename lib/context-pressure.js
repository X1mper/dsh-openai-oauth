/** Occupancy is a single validated request sample, never a billing sum. */
export function validContextSample(usage, interrupted, route, source) {
    const input = usage?.inputTokens, output = usage?.outputTokens;
    if (interrupted || usage?.resetsOnHistoryChange !== true ||
        !Number.isSafeInteger(input) || input < 0 || !Number.isSafeInteger(output) || output < 0 ||
        !Number.isSafeInteger(input + output) || input + output === 0)
        return null;
    if (route && (!source || source.provider !== route.provider || source.model !== route.model))
        return null;
    return input + output;
}
/** Distinguish an invalidated transcript (which Harness must price for replay)
 * from a live provider request with no usable occupancy sample. */
export function contextReading(session) {
    const route = session.requestHeader()?.config;
    if (!route?.provider || !route.model)
        return null;
    let restored = false;
    for (let seq = session.seq - 1; seq >= 0; --seq) {
        const event = session.eventAt(seq);
        if (!event)
            return null;
        if (event.type === 'session/end-seed')
            restored = true;
        if ('surfaceOp' in event && event.surfaceOp && event.surfaceOp !== 'append')
            return 'replay';
        if (event.type === 'assistant/message') {
            const usage = event.data.usage;
            const sample = usage?.contextUsage;
            if (!sample || validContextSample(sample, event.data.interrupted, route, event.data.message?.source) === null) {
                return restored || event.data.interrupted ? 'replay' : null;
            }
            return { inputTokens: sample.inputTokens, outputTokens: sample.outputTokens };
        }
        if (event.type === 'assistant/attempt' || event.type === 'request/header' ||
            event.type === 'request/context' || String(event.type) === 'image/offload' ||
            event.type === 'compaction/summary')
            return 'replay';
    }
    return null;
}
export function lastContextUsage(session) {
    const reading = contextReading(session);
    return reading === 'replay' ? null : reading;
}
export function lastContextSample(session) {
    const sample = lastContextUsage(session);
    return sample ? sample.inputTokens + sample.outputTokens : null;
}
