import { TokenMeter } from '@deepseek-ai/dsh-token-meter'
import type { TokenMeasurement, TokenMeasurementBaseline } from '@deepseek-ai/dsh-token-meter'
import type { EpochHeader, Session } from '@deepseek-ai/dsh-session'
import { isCodexProvider } from './codex-route.js'
import { lastContextUsage } from './context-pressure.js'

/**
 * One Codex adapter call can cover many Responses requests. Only the server's
 * last request describes occupancy. The inherited meter still owns surface
 * pricing, image handling, service lifecycle and all accounting projections.
 */
export class CodexTokenMeter extends TokenMeter {
  override measure(session: Session, requestHeader?: EpochHeader): TokenMeasurement {
    const measured = super.measure(session, requestHeader)
    const logged = session.requestHeader()
    const route = requestHeader?.config ?? logged?.config
    if (!route || !isCodexProvider(route.provider)) return measured

    // A proposed route cannot borrow another account's sample. Keep the node
    // prices available even when no pressure sample exists (manual/overflow).
    const sample = logged?.config.provider === route.provider && logged.config.model === route.model
      ? lastContextUsage(session) : null
    const totalTokens = sample ? sample.inputTokens + sample.outputTokens : 0
    const baseline: TokenMeasurementBaseline = sample
      ? Object.freeze({ kind: 'usage', tokens: totalTokens, usage: Object.freeze({ ...sample, totalTokens }) })
      : Object.freeze({ kind: 'none', tokens: 0 })
    return Object.freeze({ ...measured, baseline, surfaceDeltaTokens: 0, totalTokens })
  }

  override contextPressure(session: Session): ReturnType<TokenMeter['contextPressure']> {
    const pressure = super.contextPressure(session)
    if (!isCodexProvider(session.requestHeader()?.config.provider)) return pressure
    const sample = lastContextUsage(session)
    return {
      ...(pressure.contextWindow === undefined ? {} : { contextWindow: pressure.contextWindow }),
      ...(sample ? { pressureTokens: sample.inputTokens } : {}),
    }
  }
}

export default CodexTokenMeter
