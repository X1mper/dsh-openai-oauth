/** The request route and immutable events are the only required inputs. */
export interface PressureSession {
    readonly seq: number;
    eventAt(seq: number): unknown;
    requestHeader(): {
        readonly config?: {
            provider?: string;
            model?: string;
        };
    } | undefined;
}
/** Occupancy is a single validated request sample, never a billing sum. */
export declare function validContextSample(usage: any, interrupted: unknown, route?: {
    provider?: string;
    model?: string;
}, source?: {
    provider?: string;
    model?: string;
}): number | null;
/** Only a completed sample on the current route can trigger automatic compaction.
 * Appended messages have no server price yet. An intervening replacement,
 * failed attempt, header or context change retires the sample, including on replay.
 */
export declare function lastContextUsage(session: PressureSession): Readonly<{
    inputTokens: number;
    outputTokens: number;
}> | null;
export declare function lastContextSample(session: PressureSession): number | null;
