/** The request route and immutable events are the only required inputs. */
export interface PressureSession {
  readonly seq: number
  eventAt(seq: number): unknown
  requestHeader(): { readonly config?: { provider?: string; model?: string } } | undefined
}
/** Occupancy is a single validated request sample, never a billing sum. */
export function validContextSample(usage: any, interrupted: unknown, route?: { provider?: string; model?: string }, source?: { provider?: string; model?: string }): number | null {
  const input = usage?.inputTokens, output = usage?.outputTokens
  if (interrupted || usage?.resetsOnHistoryChange !== true ||
      !Number.isSafeInteger(input) || input < 0 || !Number.isSafeInteger(output) || output < 0 ||
      !Number.isSafeInteger(input + output) || input + output === 0) return null
  if (route && (!source || source.provider !== route.provider || source.model !== route.model)) return null
  return input + output
}
type RequestSample = Readonly<{inputTokens: number; outputTokens: number}>
/** Distinguish an invalidated transcript (which Harness must price for replay)
 * from a live provider request with no usable occupancy sample. */
export function contextReading(session: PressureSession): RequestSample | 'replay' | null {
  const route = session.requestHeader()?.config
  if (!route?.provider || !route.model) return null
  let restored = false
  for (let seq = session.seq - 1; seq >= 0; --seq) {
    const event = session.eventAt(seq) as import('@deepseek-ai/dsh-session').SessionEvent | undefined
    if (!event) return null
    if (event.type === 'session/end-seed') restored = true
    if ('surfaceOp' in event && event.surfaceOp && event.surfaceOp !== 'append') return 'replay'
    if (event.type === 'assistant/message') {
      const usage = event.data.usage as import('./usage.js').ContextualUsage | undefined
      const sample = usage?.contextUsage
      if (!sample || validContextSample(sample, event.data.interrupted, route, event.data.message?.source) === null) {
        return restored || event.data.interrupted ? 'replay' : null
      }
      return { inputTokens: sample.inputTokens, outputTokens: sample.outputTokens }
    }
    if (event.type === 'assistant/attempt' || event.type === 'request/header' ||
      event.type === 'request/context' || String(event.type) === 'image/offload' ||
      event.type === 'compaction/summary') return 'replay'
  }
  return null
}

export function lastContextUsage(session: PressureSession): RequestSample | null {
  const reading = contextReading(session)
  return reading === 'replay' ? null : reading
}

export function lastContextSample(session: PressureSession): number | null {
  const sample = lastContextUsage(session)
  return sample ? sample.inputTokens + sample.outputTokens : null
}
