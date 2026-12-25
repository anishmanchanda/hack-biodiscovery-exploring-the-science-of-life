import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { replay } from '../bench/mistakes.mjs'
import { flipMap } from '../bench/flips.mjs'
import { DEFAULTS, curve, peak, grow, sequence, rng } from '../src/model.js'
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
  const best = peak(curve(base, sequence(base, rng(8), hours), 5, burn, 1e-5, 3, 120))
  assert.deepEqual(d.peak,best)
  close(d.gamble,grow({ ...base, switch: [best[0],5*best[0]] },sequence(base,rng(7),hours),burn),'test score')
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
