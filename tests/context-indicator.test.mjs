import test from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import { SessionProjectionRegistry } from '@deepseek-ai/dsh-session-projection'
import { createSession, sessionCtx } from './rc4-fixture.mjs'
import { createUserMessage, createAssistantMessage } from '@deepseek-ai/dsh-llm/message'
import { codexContextProjection as p, apply } from '../lib/context-indicator.js'

const route={provider:'openai-codex',model:'test'}
function fixture(){
 const session=createSession('indicator-test')
 let state=p.init()
 const append=(type,data,meta)=>{const e=session.append(type,data,meta);state=p.apply(state,e);p.stateSchema.parse(state);return e}
 const view=()=>p.wire.view(state)
 const user=text=>append('user/message',createUserMessage({source:{kind:'user'},content:[{type:'text',text}]}),{surfaceOp:'append'})
 const answer=(usage,extra={})=>append('assistant/message',{turn:1,step:1,stream:[],message:createAssistantMessage({source:route,content:[{type:'text',text:'Answer'}]}),usage,...extra},{surfaceOp:'append'})
 append('request/header',{header:{config:route},reason:'initial'})
 append('request/context',{...route,contextWindow:10000})
 return {session,append,user,answer,view,state:()=>state}
}
const usage={inputTokens:778,cacheReadTokens:401920,outputTokens:313,totalTokens:403011,contextUsage:{inputTokens:2000,outputTokens:313,resetsOnHistoryChange:true}}
test('indicator reads independent occupancy and ignores unpriced growth',()=>{
 const h=fixture();h.user('secret text')
 h.answer(usage)
 assert.equal(h.view().totalTokens,2313)
 assert.equal(h.view().capacity,10000)
 assert.equal(h.view().source,'contextUsage')
 h.user('new work')
 assert.equal(h.view().totalTokens,2313)
 assert.equal(JSON.stringify(h.state()).includes('secret text'),false)
 assert.equal(h.session.eventAt(3).data.usage.totalTokens,403011)
})
test('actual incident billing remains separate and wrong-account sample is rejected',()=>{
 const h=fixture()
 const billed={inputTokens:1059,cacheReadTokens:493056,outputTokens:372,totalTokens:494487,contextUsage:{inputTokens:165008,outputTokens:54,resetsOnHistoryChange:true}}
 h.answer(billed)
 assert.equal(h.view().totalTokens,165062)
 h.append('request/header',{header:{config:{provider:'openai-codex-01234567-89ab-4cde-8fab-0123456789ab',model:'test'}},reason:'change'})
 h.answer(billed)
 assert.equal(h.view().source,'unavailable')
})
test('replacement invalidates sample without pricing the replacement',()=>{
 const h=fixture();const a=h.user('long '.repeat(1000));const b=h.answer(usage)
 h.append('user/message',createUserMessage({source:{kind:'compact-checkpoint',compactionId:'test'},content:[{type:'text',text:'summary'}]}),{surfaceOp:{op:'replace',startSeq:a.seq,endSeq:b.seq},sourceEventSeqs:[a.seq,b.seq]})
 assert.equal(h.view().source,'unavailable');assert.equal(h.view().totalTokens,null)
 assert.equal(h.state().sample,null)
})
test('failed calls and offload do not reuse stale occupancy',()=>{
 const h=fixture();h.user('task');h.answer(usage,{interrupted:true})
 assert.equal(h.view().source,'unavailable')
 h.answer(usage)
 h.append('assistant/attempt',{turn:1,step:2,stream:[]})
 assert.equal(h.view().source,'unavailable')
 const state=p.apply(h.state(),{type:'image/offload',seq:99,data:{}})
 assert.equal(state.view.source,'unavailable');assert.equal(state.view.totalTokens,null)
})
test('route changes never combine old capacity and new route usage',()=>{
 const h=fixture();h.answer(usage)
 h.append('request/header',{header:{config:{...route,model:'new'}},reason:'change'})
 assert.equal(h.view().capacity,null);assert.equal(h.view().source,'unavailable')
 h.append('request/context',{...route,model:'new',contextWindow:20000})
 assert.equal(h.view().capacity,20000)
 h.append('request/header',{header:{config:{provider:'other',model:'x'}},reason:'change'})
 assert.equal(h.view(),null)
})
test('request context may precede the new header without mixing capacities',()=>{
 const h=fixture();h.answer(usage)
 h.append('request/context',{...route,model:'new',contextWindow:20000})
 assert.equal(h.view().capacity,null)
 h.append('request/header',{header:{config:{...route,model:'new'}},reason:'change'})
 assert.equal(h.view().capacity,20000)
 assert.equal(h.view().source,'unavailable')
})
test('image-related unrelated log records do not invalidate the sample',()=>{
 const h=fixture();h.answer(usage)
 assert.equal(p.apply(h.state(),{type:'plugin:image/generated',seq:99,data:{}}),h.state())
})
test('projection registers and replays real serialized session with text-free numeric surface state',async()=>{
 const h=fixture();h.user('task');h.answer(usage)
 const seed=Array.from({length:h.session.seq},(_,i)=>h.session.eventAt(i))
 const replay=createSession('indicator-replay',JSON.parse(JSON.stringify(seed)))
 const ctx=sessionCtx;const registry=new SessionProjectionRegistry(ctx);await apply(ctx)
 const snapshot=registry.snapshot(replay)
 assert.deepEqual(snapshot.values.codexContext,h.view())
 const saved=JSON.parse(JSON.stringify(h.state()))
 assert.deepEqual(p.stateSchema.parse(saved),h.state())
})
