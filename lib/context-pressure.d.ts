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
type RequestSample = Readonly<{
    inputTokens: number;
    outputTokens: number;
}>;
/** Distinguish an invalidated transcript (which Harness must price for replay)
 * from a live provider request with no usable occupancy sample. */
export declare function contextReading(session: PressureSession): RequestSample | 'replay' | null;
export declare function lastContextUsage(session: PressureSession): RequestSample | null;
export declare function lastContextSample(session: PressureSession): number | null;
export {};
