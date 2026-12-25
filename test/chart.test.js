import test from 'node:test'
import assert from 'node:assert/strict'
import {plot} from '../src/draw.js'

function render(points) {
  const paths=[]
  const ctx=new Proxy({
    beginPath(){paths.push([])},
    lineTo(x,y){paths.at(-1).push([x,y])}
  },{get:(obj,key)=>obj[key]??(()=>{})})
  globalThis.devicePixelRatio=1
  try{
    plot({clientWidth:800,clientHeight:400,getContext:()=>ctx},{points,bands:[]})
    return paths
  }finally{delete globalThis.devicePixelRatio}
}

test('total log growth and linear percentage use separate axes',()=>{
  const [share,total]=render([[0,0,1],[1,-2,.5],[2,-3,0]])
  assert.ok(total[0][1]<total[1][1]&&total[1][1]<total[2][1])
  assert.ok(share[0][1]>share[1][1]&&share[1][1]>share[2][1])
  assert.ok(share[2][1]>total[2][1])
  assert.equal(share[1][1],(share[0][1]+share[2][1])/2)
  assert.deepEqual(render([[0,0,.3],[1,-2,.3],[2,-3,.3]])[1],total)
  assert.deepEqual(render([[0,0,1],[1,4,.5],[2,20,0]])[0],share)
})
