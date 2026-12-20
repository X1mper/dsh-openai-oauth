import { TokenMeter } from '@deepseek-ai/dsh-token-meter';
import type { TokenMeasurement } from '@deepseek-ai/dsh-token-meter';
import type { EpochHeader, Session } from '@deepseek-ai/dsh-session';
/**
 * One Codex adapter call can cover many Responses requests. Only the server's
 * last request describes occupancy. The inherited meter still owns surface
 * pricing, image handling, service lifecycle and all accounting projections.
 */
export declare class CodexTokenMeter extends TokenMeter {
    measure(session: Session, requestHeader?: EpochHeader): TokenMeasurement;
    contextPressure(session: Session): ReturnType<TokenMeter['contextPressure']>;
}
export default CodexTokenMeter;
