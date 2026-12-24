import test from 'node:test'
import assert from 'node:assert/strict'
import {compare,history} from '../src/worker.js'

const opts={growth:[[1,0],[-1,0]],cost:0,wrong:0,delay:0}
const seq=[[0,1],[1,1]]
test('perfect sensing avoids losses, while commitment breaks even',()=>{
  assert.deepEqual(compare(opts,seq),[12/Math.LN2,0])
})
test('a full interval of delay prevents a response',()=>{
  assert.deepEqual(compare({...opts,delay:1},seq),[0,0])
})
test('errors and costs reduce expected growth',()=>{
  assert.deepEqual(compare({...opts,wrong:.5,cost:.25},seq),[-6/Math.LN2,0])
})
test('history truncates at 400 hours and preserves negative doublings',()=>{
  const result=history({...opts,switch:[.02,.1]},[[1,500]])
  assert.deepEqual(result.bands,[[0,400,1]])
  const [end,total,fraction]=result.points.at(-1)
  assert.equal(end,400)
  assert.ok(total<0 && fraction>0 && fraction<1)
})
