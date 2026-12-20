import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lastContextSample } from '../lib/context-pressure.js'

const route = {provider:'openai-codex',model:'test'}
const sample = { type: 'assistant/message', surfaceOp: 'append', data: { message:{source:route}, usage: { totalTokens: 403011, contextUsage: { inputTokens: 130000, outputTokens: 3000, resetsOnHistoryChange: true } } } }
function run(events) {
  return lastContextSample({seq:events.length,eventAt:i=>events[i],requestHeader:()=>({config:route})})
}
test('only the last measured request counts, without growth estimates', () => {
  assert.equal(run([sample,{ type:'user/message', surfaceOp:'append' }]),133000)
})
test('sample from another account or model cannot price current route',()=>{
 for (const source of [{...route,model:'other'},{...route,provider:'openai-codex-work'}])
   assert.equal(run([{...sample,data:{...sample.data,message:{source}}}]),null)
})
test('no decision without a durable route',()=>{
 assert.equal(lastContextSample({seq:1,eventAt:()=>sample,requestHeader:()=>undefined}),null)
})
test('no estimate for absent or malformed sample', () => {
  assert.equal(run([]), null)
  assert.equal(run([{ ...sample, data: { usage: { contextUsage: { inputTokens: -1, outputTokens: 5, resetsOnHistoryChange: true } } } }]), null)
})
test('does not reuse successful occupancy after failed or interrupted attempts', () => {
  assert.equal(run([sample, { type: 'assistant/attempt', data: { stream: [] } }]), null)
  assert.equal(run([{ ...sample, data: { ...sample.data, interrupted: true } }]), null)
  assert.equal(run([sample, { ...sample, data: { usage: { totalTokens: 900000, contextUsage: null } } }]), null)
})
test('serialized samples preserve separate billing and occupancy without mutation', () => {
  const restored = JSON.parse(JSON.stringify(sample))
  const before = JSON.stringify(restored)
  assert.equal(run([restored]), 133000)
  assert.equal(restored.data.usage.totalTokens, 403011)
  assert.equal(JSON.stringify(restored), before)
})
test('invalidates on replacement, offload and route or header change', () => {
  assert.equal(run([{ ...sample, surfaceOp: { op: 'replace' } }]), null)
  for (const event of [{ type: 'user/message', surfaceOp: { op: 'replace' } }, { type: 'image/offload' }, { type: 'request/header' }, { type: 'request/context' }]) assert.equal(run([sample, event]), null)
})
