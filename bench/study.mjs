// The uncertainty study described in docs/STUDY.md. Writes results/study.json in a few seconds.
import { writeFileSync } from 'node:fs'
import { sense, commit, curve, peak, grow, sequence, rng } from '../src/model.js'

const DRAWS = 200, SEED = 20261225, HOURS = 9000, BURN = 900, LOW = 1e-5
const good = { delay: .5, wrong: .05, cost: .02 }, poor = { delay: 4, wrong: .25, cost: .05 }
const r3 = x => +x.toFixed(3)

const rows = Array.from({ length: DRAWS }, (_, i) => {
  const r = rng(SEED + i * 7919), u = (a, b) => r3(a + (b - a) * r())
  const mean = [u(5, 60), u(.5, 12)], growth = [[u(.3, 1), u(0, .3)], [u(-4, -.5), u(-.2, 0)]], back = u(1, 10), o = { mean, growth }
  // The switching rate is tuned on one random history and scored on another, like the other strategies.
  const past = sequence(o, rng(SEED + i), HOURS), next = sequence(o, rng(SEED + 1e6 + i), HOURS)
  const [rate] = peak(curve(o, past, back, BURN, LOW, 3, 120)), s = x => sense(o, next, x, BURN)
  return { i, mean, growth, back, rate, hedge: grow({ ...o, switch: [rate, back * rate] }, next, BURN), commit: commit(o, next, BURN),
    good: s(good), poor: s(poor), goodShared: s({ ...good, shared: true }), poorShared: s({ ...poor, shared: true }) }
})
const q = (k, f) => r3(rows.map(x => x[k]).sort((a, b) => a - b)[Math.min(DRAWS - 1, Math.floor(f * DRAWS))])
const share = f => r3(rows.filter(f).length / DRAWS)
const summary = {
  draws: DRAWS, seed: SEED, hours: HOURS, burn: BURN, sensors: { good, poor },
  scores: Object.fromEntries(['hedge', 'commit', 'good', 'poor', 'goodShared', 'poorShared'].map(k => [k, { p5: q(k, .05), median: q(k, .5), p95: q(k, .95) }])),
  claims: {
    A_hedgeBeatsCommit: share(x => x.hedge > x.commit),
    B_goodSensorBeatsHedge: share(x => x.good > x.hedge),
    C_hedgeBeatsPoorSensor: share(x => x.hedge > x.poor),
    D_rateNearGoodTimesEnding: share(x => x.rate * x.mean[0] > 1 / 3 && x.rate * x.mean[0] < 3),
    B_shared: share(x => x.goodShared > x.hedge),
    C_shared: share(x => x.hedge > x.poorShared)
  },
  rateAtSearchFloor: rows.filter(x => x.rate <= LOW * 1.01).length
}
writeFileSync('results/study.json', JSON.stringify({ ...summary, rows }, (k, x) => typeof x === 'number' ? +x.toPrecision(5) : x) + '\n')
console.log(JSON.stringify(summary, null, 1))
