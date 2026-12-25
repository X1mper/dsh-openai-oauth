import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TokenMeter } from '@deepseek-ai/dsh-token-meter'
import { BasicCompactionEngine } from '@deepseek-ai/dsh-compaction-basic'
import { createUserMessage, createAssistantMessage } from '@deepseek-ai/dsh-llm/message'
import { CodexTokenMeter } from '../lib/token-meter.js'
import { lastContextSample } from '../lib/context-pressure.js'
import { createSession, engineContext } from './rc4-fixture.mjs'

const route = { provider:'openai-codex-default', model:'test' }
const header = config => ({header:{config}, reason:'initial'})
const sample = (inputTokens=80061) => ({inputTokens,outputTokens:373,resetsOnHistoryChange:true})
const append = {surfaceOp:'append'}
const message = text => createUserMessage({source:{kind:'user'},content:[{type:'text',text}]})
const signal = new AbortController().signal
function fixture({config=route, source=config, context=sample(), interrupted=false}={}) {
  const ctx=engineContext()
  ctx.provide('llm',{resolveModelInfo:async()=>({context:{contextWindow:258400},defaultMaxTokens:0}),imageRequestPricing(){}})
  const meter=new CodexTokenMeter(ctx)
  const session=createSession('pressure-test')
  session.append('turn/start',{turn:1})
  session.append('request/header',header(config))
  for(let i=0;i<4;i++)session.append('user/message',message('history '.repeat(4000)),append)
  session.append('step/start',{turn:1,step:1})
  const usage={inputTokens:4358,cacheReadTokens:307060,outputTokens:967,totalTokens:312385,contextUsage:context}
  const event=session.append('assistant/message',{turn:1,step:1,interrupted,stream:[],message:createAssistantMessage({
    source,content:[{type:'text',text:'Done.'}]}), usage},append)
  session.append('step/end',{turn:1,step:1})
  return {ctx,session,meter,seq:event.seq}
}

test('stock consumer gets the single request, while the journal keeps all billed requests', async()=>{
  const {ctx,session,meter,seq}=fixture()
  const stock=new TokenMeter(engineContext()).measure(session)
  assert.equal(stock.baseline.tokens,312385)
  const m=meter.measure(session)
  assert.equal(ctx.tokenMeter.measure(session).totalTokens,80434)
  assert.equal(m.totalTokens,80434)
  assert.equal(m.baseline.tokens+m.surfaceDeltaTokens,m.totalTokens)
  assert.equal(m.baseline.usage.inputTokens,80061)
  assert.ok(Object.isFrozen(m)&&Object.isFrozen(m.baseline.usage))
  assert.deepEqual(m.nodes,stock.nodes)
  assert.equal(m.surfaceTokens,stock.surfaceTokens)
  assert.equal(session.eventAt(seq).data.usage.totalTokens,312385)
  const backend=new BasicCompactionEngine(ctx,{auto:false,retainTokens:2000})
  backend.compactRegion=()=>assert.fail('billed tokens caused a false compaction')
  assert.equal(await backend.compactIfNeeded({session,ctx,options:{}},'pressure',signal),null)
  session.append('user/message',message('added '.repeat(5000)),append)
  assert.equal(meter.measure(session).totalTokens,80434)
  assert.ok(meter.measure(session).surfaceTokens>m.surfaceTokens)
})

test('real pressure works with an unmodified basic engine and expires on checkpoint commit and replay', async()=>{
  const {ctx,session,meter}=fixture({context:sample(210000)})
  let calls=0
  class Probe extends BasicCompactionEngine {
    async summarize(){
      calls++
      return {summary:'Keep the last instruction.',...route,usage:{inputTokens:100,outputTokens:10,totalTokens:110}}
    }
  }
  const backend=new Probe(ctx,{auto:false,retainTokens:2000,compactionRetries:3})
  const agent={ctx,session,options:{}}
  assert.equal(meter.measure(session).totalTokens,210373)
  assert.ok(await backend.compactIfNeeded(agent,'pressure',signal))
  assert.equal(await backend.compactIfNeeded(agent,'pressure',signal),null)
  assert.equal(calls,1)
  const restored=createSession('pressure-test',Array.from({length:session.seq},(_,i)=>session.eventAt(i)),'restore')
  for(const s of [session,restored]) {
    const m=meter.measure(s)
    assert.equal(m.baseline.kind,'estimated')
    assert.equal(m.totalTokens,m.surfaceTokens)
    assert.ok(m.totalTokens<160000)
    assert.ok(m.surfaceTokens>0)
  }
})
test('unavailable, stale, interrupted or wrong-route Codex samples cannot fall back to billing',()=>{
  for(const options of [{context:null},{context:sample(-1)},{source:{...route,provider:'openai-codex-work'}}]) {
    const {meter,session}=fixture(options)
    assert.equal(meter.measure(session).baseline.kind,'none')
  }
  const {meter,session}=fixture()
  assert.equal(meter.measure(session,{config:{...route,model:'other'}}).baseline.kind,'estimated')
  session.append('request/header',header(route))
  assert.equal(meter.measure(session).baseline.kind,'estimated')
  assert.equal(meter.measure(session).totalTokens,meter.measure(session).surfaceTokens)
  const interrupted=fixture({interrupted:true})
  assert.equal(interrupted.meter.measure(interrupted.session).baseline.kind,'estimated')
})

test('overflow and partial replacement keep the remaining replay visible to Weave',()=>{
  const {meter,session}=fixture({context:null})
  session.append('user/message',message('large history '.repeat(90000)),append)
  session.append('assistant/attempt',{turn:1,step:2,stream:[]})
  const before=meter.measure(session)
  assert.equal(before.baseline.kind,'estimated')
  assert.ok(before.totalTokens>160000)
  const first=session.surface.nodes[0]
  session.append('user/message',message('shorter'),{surfaceOp:{op:'replace',startSeq:first,endSeq:first},sourceEventSeqs:[first]})
  const after=meter.measure(session)
  assert.ok(after.totalTokens<before.totalTokens && after.totalTokens>160000)
  assert.equal(after.totalTokens,after.surfaceTokens)
  assert.equal(lastContextSample(session),null)
})
test('other providers keep the original measurement and exact usage',()=>{
  const {meter,session}=fixture({config:{provider:'deepseek',model:'test'}})
  const stock=new TokenMeter(engineContext())
  assert.deepEqual(meter.measure(session),stock.measure(session))
})
