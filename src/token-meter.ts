import { TokenMeter } from '@deepseek-ai/dsh-token-meter'
import { estimateToolsTokens } from '@deepseek-ai/dsh-token-meter/estimate'
import type { TokenMeasurement, TokenMeasurementBaseline } from '@deepseek-ai/dsh-token-meter'
import type { EpochHeader, Session } from '@deepseek-ai/dsh-session'
import { isCodexProvider } from './codex-route.js'
import { contextReading, lastContextUsage } from './context-pressure.js'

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

    // On a rebuild the next request carries the current Harness surface. Use
    // rc.4's unanchored price including tools. The stock usage anchor may be
    // a sum over several Codex requests, even after its messages were replaced.
    const sample = logged?.config.provider === route.provider && logged.config.model === route.model
      ? contextReading(session) : 'replay'
    if (sample === 'replay') {
      const totalTokens = measured.surfaceTokens + estimateToolsTokens(requestHeader ?? logged)
      const baseline = Object.freeze({ kind: 'estimated' as const, tokens: totalTokens })
      return Object.freeze({ ...measured, baseline, surfaceDeltaTokens: 0, totalTokens })
    }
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
