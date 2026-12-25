import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { replay } from '../bench/mistakes.mjs'
import { flipMap } from '../bench/flips.mjs'
import { evaluate, summarize } from '../bench/repeated.mjs'
import { DEFAULTS, tune, compareErrors, grow, sequence, rng } from '../src/model.js'
import { solve } from '../src/worker.js'

const result = file => JSON.parse(readFileSync(new URL('../results/' + file + '.json', import.meta.url)))
const study = result('study')
const close = (a,b,label) => assert.ok(Math.abs(a-b)<1e-9, label + ' — ' + a + ' vs ' + b)

test('mistakes analysis replays both held-out sensor scores for every original study row', () => {
  assert.equal(study.seed, 20261225)
  assert.equal(study.rows.length, 200)
  const { runs, cost } = replay(study)
  assert.equal(runs.length, study.draws)
  runs.forEach(({ i, readings }, index) => {
    assert.equal(i,index)
    const pair = readings.find(x => x.wrong === study.sensors.good.wrong)
    close(pair.separate, study.rows[i].good, 'separate row ' + i)
    close(pair.shared, study.rows[i].goodShared, 'shared row ' + i)
  })
  assert.deepEqual(result('mistakes'), { seed: study.seed, sets: runs.length, matches: runs.length, cost })
})

test('map partitions the sample and counts paired flips, not differences between percentages', () => {
  const map = flipMap(study)
  assert.deepEqual(map, result('flips'))
  assert.equal(map.bins.reduce((a,b) => a+b.size, 0), study.draws)
  const j = map.errors.indexOf(study.sensors.good.wrong)
  const flipped = study.rows.filter(o => o.good > o.hedge && o.goodShared < o.hedge)
  assert.equal(map.totals[j], flipped.length)
  for (const bin of map.bins) {
    const inBin = o => o.mean[0] >= bin.from && (o.mean[0] < bin.to || bin.to === 60)
    assert.equal(bin.size, study.rows.filter(inBin).length)
    assert.equal(bin.counts[j], flipped.filter(inBin).length)
  }
})

const base = { ...DEFAULTS, rate: DEFAULTS.switch[0], ...study.sensors.good }
test('demo searches one history and evaluates the chosen gamble on a different one', () => {
  const { hours, burn } = study
  const d = solve(base)
  const best = tune(base, sequence(base, rng(8), hours), burn)
  assert.deepEqual(d.peak,[best.hide,best.score])
  assert.equal(d.wake,best.wake)
  assert.ok(d.curve.every(([,score])=>score<=best.score))
  assert.notEqual(best.wake,5*best.hide)
  close(d.gamble,grow({ ...base, switch: [best.hide,best.wake] },sequence(base,rng(7),hours),burn),'test score')
  assert.notEqual(d.peak[1],d.gamble)
})

test('rare example flips the winner and toggling the ranking preserves both scores', () => {
  const options = { ...base, mean: [100,2] }
  const a = solve(options), b = solve({ ...options, shared: true })
  assert.ok(a.separate > a.gamble && a.gamble > a.shared && a.gamble > a.others[1])
  assert.equal(a.others[0],b.separate)
  assert.equal(b.others[0],a.shared)
  const perfect = solve({ ...options, wrong: 0 })
  close(perfect.separate,perfect.shared,'perfect reading')
})

test('illustrative baseline shows a declining population with a slower tail in the longest plotted drug band', () => {
  const { bands, points } = solve(base)
  const [a, b] = bands.filter(x => x[2]).sort((x,y) => (y[1]-y[0])-(x[1]-x[0]))[0]
  const band = points.filter(([t]) => t>=a && t<=b)
  const slope = (x,y) => (y[1]-x[1])/(y[0]-x[0])
  const first = slope(band[0],band[1]), last = slope(band.at(-2),band.at(-1))
  assert.ok(first < last && last < 0)
  assert.ok(band[0][2] > band.at(-1)[2])
})

test('the opening crossover is a tie and the slider changes the winner on opposite sides',()=>{
  const opts={...base,mean:[100,2]}
  const d=solve(opts)
  const score=rho=>compareErrors(d.separate,d.shared,d.gamble,rho).score
  assert.equal((d.crossing*100).toFixed(1),'37.1')
  close(score(d.crossing),d.gamble,'tie')
  assert.ok(score(d.crossing-.01)>d.gamble)
  assert.ok(score(d.crossing+.01)<d.gamble)
  close(solve({...opts,rho:.4}).others[0],score(.4),'worker')
  assert.equal(solve({...opts,wrong:0}).crossing,null)
  assert.equal(compareErrors(1,1,1,.2).crossing,null)
  assert.equal(compareErrors(1,2,3,.5).crossing,null)
})

test('common reading probability is the pairwise error correlation',()=>{
  for(const rho of [0,.2,.5,1]){
    const p=.05
    const bothWrong=rho*p+(1-rho)*p*p
    close((bothWrong-p*p)/(p*(1-p)),rho,'correlation')
    const independent=Math.log((1-p)*Math.E+p)
    const common=(1-p)*Math.log(Math.E)+p*Math.log(1)
    const expected=(1-rho)*independent+rho*common
    close(compareErrors(independent,common,.98,rho).score,expected,'expected log')
  }
})

test('repeated study preserves the sample, separates histories, and reports actual spreads and flips',()=>{
  const r=result('repeated')
  assert.equal(r.rows.length,study.draws)
  assert.equal(r.repeats,5)
  const seeds=new Set(study.rows.map(x=>study.seed+x.i))
  for(const [i,x] of r.rows.entries()){
    assert.deepEqual(x.mean,study.rows[i].mean)
    assert.deepEqual(x.growth,study.rows[i].growth)
    assert.equal(x.runs.length,r.repeats)
    for(const run of x.runs){
      assert.ok(!seeds.has(run.testSeed))
      seeds.add(run.testSeed)
    }
    for(const k of Object.keys(r.scores)){
      const vals=x.runs.map(y=>y[k])
      close(x[k],vals.reduce((a,b)=>a+b,0)/r.repeats,k)
      close(x.spread[k],Math.max(...vals)-Math.min(...vals),k+' spread')
    }
    for(const [j,cross] of x.crossings.entries()){
      const avg=k=>x.runs.reduce((sum,y)=>sum+y.byError[j][k]/r.repeats,0)
      const a=avg(0),b=avg(1)
      assert.equal(cross!==null,a>x.hedge&&b<x.hedge)
      if(cross!==null)close((1-cross)*a+cross*b,x.hedge,'threshold')
    }
  }
  const summary=summarize(r.rows,r.sensors)
  for(const [k,v] of Object.entries(summary))assert.deepEqual(v,r[k])
  for(const i of [0,17,199]){
    const fresh=evaluate(study,study.rows[i])
    for(const k of ['hide','wake',...Object.keys(r.scores)])close(fresh[k],r.rows[i][k],k+' replay')
  }
})
