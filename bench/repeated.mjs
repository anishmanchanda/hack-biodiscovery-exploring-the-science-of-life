// Follow-up analysis. Keep the earlier draws and training histories intact.
import {readFileSync, writeFileSync} from 'node:fs'
import {sequence, rng, tune, grow, sense, commit, compareErrors} from '../src/model.js'

export const repeats = 5
const keys = ['hedge','commit','good','goodShared','poor','poorShared']
const errors = [.001,.01,.05,.1,.25]
const mean = xs => xs.reduce((a,b)=>a+b,0)/xs.length
function quantile(xs, f) {
  const a = [...xs].sort((x,y)=>x-y)
  const pos = f*(a.length-1), left = Math.floor(pos)
  return a[left]+(pos-left)*(a[Math.ceil(pos)]-a[left])
}
const median = xs => quantile(xs,.5)
const range = xs => Math.max(...xs)-Math.min(...xs)
export function evaluate({hours,burn,seed,sensors}, {i,mean:timing,growth}) {
  const o = {mean:timing,growth}
  const { hide,wake } = tune(o,sequence(o,rng(seed+i),hours),burn)
  const runs = Array.from({length:repeats},(_,j)=>{
    const testSeed = seed+(j+1)*1000000+i
    const seq = sequence(o,rng(testSeed),hours)
    const s = (model,shared=false)=>sense(o,seq,{...model,shared},burn)
    const byError = errors.map(wrong=>{
      const model = {...sensors.good,wrong}
      return [s(model),s(model,true)]
    })
    const [good,goodShared] = byError[errors.indexOf(sensors.good.wrong)]
    return {testSeed,hedge:grow({...o,switch:[hide,wake]},seq,burn),commit:commit(o,seq,burn),
      good,goodShared,poor:s(sensors.poor),poorShared:s(sensors.poor,true),
      perfect:s({...sensors.good,wrong:0}),byError}
  })
  const summary = op=>Object.fromEntries([...keys,'perfect'].map(k=>[k,op(runs.map(r=>r[k]))]))
  const scores = summary(mean)
  const crossings = errors.map((_,j)=>{
    const [a,b] = [0,1].map(k=>mean(runs.map(r=>r.byError[j][k])))
    return compareErrors(a,b,scores.hedge,0).crossing
  })
  return {i,mean:timing,growth,hide,wake,...scores,spread:summary(range),crossings,runs}
}
export function summarize(rows,sensors) {
  const values = k=>rows.map(x=>x[k])
  const share = fn=>rows.filter(fn).length/rows.length
  const scores = Object.fromEntries(keys.map(k=>[k,{
    p5:quantile(values(k),.05),median:median(values(k)),p95:quantile(values(k),.95),
    medianRange:median(rows.map(x=>x.spread[k]))
  }]))
  const claims = {
    A_hedgeBeatsCommit:share(x=>x.hedge>x.commit),
    B_goodSensorBeatsHedge:share(x=>x.good>x.hedge),
    B_shared:share(x=>x.goodShared>x.hedge),
    C_hedgeBeatsPoorSensor:share(x=>x.hedge>x.poor),
    C_shared:share(x=>x.hedge>x.poorShared),
    D_rateNearGoodTimesEnding:share(x=>x.hide*x.mean[0]>1/3 && x.hide*x.mean[0]<3)
  }
  const bins = [[5,20],[20,30],[30,40],[40,50],[50,60]].map(([from,to])=>{
    const sample = rows.filter(x=>x.mean[0]>=from && (to===60 || x.mean[0]<to))
    return {from,to,size:sample.length,counts:errors.map((_,j)=>sample.filter(x=>x.crossings[j]!=null).length)}
  })
  const totals = errors.map((_,j)=>bins.reduce((sum,b)=>sum+b.counts[j],0))
  const loss = k=>median(rows.map(x=>x.perfect-x[k]))
  const j = errors.indexOf(sensors.good.wrong)
  const thresholds = rows.map(x=>x.crossings[j]).filter(x=>x!=null)
  const boundary = k=>rows.filter(x=>x[k]<=1.000001e-5 || x[k]>=2.999999).length
  return {scores,claims,errors,bins,totals,medianFlip:median(thresholds),
    boundaries:{hide:boundary('hide'),wake:boundary('wake')},
    medianCostSeparate:loss('good'),medianCostShared:loss('goodShared')}
}
if (process.argv[1]?.endsWith('repeated.mjs')) {
  const input = JSON.parse(readFileSync('results/study.json'))
  const {draws,seed,hours,burn,sensors} = input
  const rows = input.rows.map(row=>evaluate(input,row))
  const summary = {draws,seed,hours,burn,sensors,repeats,...summarize(rows,sensors)}
  writeFileSync('results/repeated.json',JSON.stringify({...summary,rows})+'\n')
  console.log(summary)
}
