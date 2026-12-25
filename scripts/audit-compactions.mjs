/** Read a decompressed Harness v4 log from stdin. Never write the session or call the provider. */
import { createInterface } from 'node:readline'
import { strict as assert } from 'node:assert'
import { CodexCompactionEngine } from '../lib/codex-compaction.js'
import { CodexTokenMeter } from '../lib/token-meter.js'
import { TokenMeter } from '@deepseek-ai/dsh-token-meter'
import { lastContextSample } from '../lib/context-pressure.js'
import { isCodexProvider } from '../lib/codex-route.js'
import { createSession, engineContext } from '../tests/rc4-fixture.mjs'

const events = []
let capacity
let checked = 0
for await (const line of createInterface({input:process.stdin})) {
  const event = JSON.parse(line)
  if (event.type === 'session') continue
  assert.equal(event.seq,events.length,'expected contiguous v4 log')
  events.push(event)
  if(event.type === 'request/context') capacity = event.data.contextWindow
  const op = event.surfaceOp
  if (op?.op !== 'replace' || op.startSeq !== op.endSeq ||
      event.data?.source?.kind !== 'compact-checkpoint' ||
      events[op.startSeq]?.data?.source?.kind !== 'compact-checkpoint') continue
  const start = events.findLast(e => e.type === 'compaction/start' &&
    e.data.compactionId === event.data.source.compactionId)
  assert.ok(start)
  const session = createSession('offline-audit',events.slice(0,start.seq),'restore')
  // A restored rc.4 session may append its own session/end-seed marker.
  const baseline = session.seq
  if (baseline !== start.seq) assert.equal(session.eventAt(start.seq).type,'session/end-seed')
  const provider = session.requestHeader()?.config.provider
  if (!isCodexProvider(provider)) continue
  const ctx=engineContext()
  ctx.provide('llm',{imageRequestPricing(){},resolveModelInfo: async () => ({context:{contextWindow:capacity}})})
  const meter = new CodexTokenMeter(ctx)
  const stock = new TokenMeter(engineContext())
  const original = events.findLast(e => e.type === 'compaction/start' &&
    e.data.compactionId === events[op.startSeq].data.source.compactionId)
  assert.ok(original)
  const before = createSession('offline-audit',events.slice(0, original.seq),'restore')
  const previous = events.slice(0, original.seq).findLast(e => e.type === 'assistant/message')
  assert.ok(previous)
  const afterReply = createSession('offline-audit',events.slice(0, previous.seq + 1),'restore')
  console.log('reply', previous.seq, 'billed', previous.data.usage?.totalTokens,
    'request', meter.measure(afterReply).totalTokens)
  const measured = meter.measure(before)
  const first = lastContextSample(before)
  if (first !== null) assert.equal(measured.totalTokens, first)
  const replay = meter.measure(session)
  assert.equal(replay.baseline.kind, 'estimated')
  assert.ok(replay.totalTokens >= replay.surfaceTokens)
  console.log('before',original.seq,'stock',stock.measure(before).totalTokens,'request',first,
    'stock after replacement',stock.measure(session).totalTokens,'request unavailable')
  const engine=new CodexCompactionEngine(ctx,{auto:false,thresholdTokens:160000,retainTokens:32000})
  const signal = new AbortController().signal
  const agent = {ctx,session,options:{}}
  assert.equal(lastContextSample(session),null)
  assert.equal(await engine.compactIfNeeded(agent,'pressure',signal),null)
  await assert.rejects(engine.compactRegion(op.startSeq,op.endSeq,agent,signal),/only a previous summary/)
  assert.equal(session.seq,baseline)
  console.log('blocked',start.seq,'checkpoint',op.startSeq,'elapsed ms',event.time-start.time)
  checked++
}
console.log('checked',checked)
