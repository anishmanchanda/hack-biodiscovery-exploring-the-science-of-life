import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULTS, grow, sense, commit, curve, peak, sequence, rng } from '../src/model.js'
import { against } from '../bench/check.mjs'
import { history, solve } from '../src/worker.js'

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
const day = x => x * 24 / Math.LN2
const seq = sequence(DEFAULTS, rng(7), 9000)

test('matches the eigenvalue of a repeating environment, found another way', () => {
  for (const x of against(8)) near(x.simulated, x.eigenvalue, 1e-4)
})
test('switching alone neither makes nor loses cells', () => near(grow({ ...DEFAULTS, growth: [[0, 0], [0, 0]] }, seq), 0))
test('no strategy beats the best cell type in each environment', () => {
  const ceiling = sense(DEFAULTS, seq, { delay: 0, wrong: 0, cost: 0 })
  for (const [, y] of curve(DEFAULTS, seq, 5)) assert.ok(y < ceiling)
})
test('never persisting is the time-weighted average', () => near(commit(DEFAULTS, [[0, 10], [1, 2]]), day((6 - 4) / 12)))
test('sensing: perfect, delayed, costly', () => {
  const o = { growth: [[1, 0], [-1, 0]] }, two = [[0, 1], [1, 1]], s = x => sense(o, two, { delay: 0, wrong: 0, cost: 0, ...x })
  near(s({}), day(.5)); near(s({ delay: 1 }), 0); near(s({ cost: .25 }), day(.25))
})
test('separate mistakes hedge, shared mistakes do not', () => {
  const o = { growth: [[1, 0], [-1, 0]] }, s = shared => sense(o, [[0, 1]], { delay: 0, wrong: .5, cost: 0, shared })
  near(s(false), day(Math.log((Math.E + 1) / 2))); near(s(true), day(.5))
})
test('best rate is near the environment rate when the two mirror each other', () => {
  const o = { mean: [50, 50], growth: [[.6, -.6], [-.6, .6]] }, [rate] = peak(curve(o, sequence(o, rng(11), 40000), 1))
  assert.ok(rate * 50 > 1 / 3 && rate * 50 < 3, String(rate))
})
test('the chart stops at 400 hours and can go down', () => {
  const { points, bands } = history(DEFAULTS, [[1, 500]]), [end, total] = points.at(-1)
  assert.deepEqual(bands, [[0, 400, 1]]); assert.equal(end, 400); assert.ok(total < 0)
})
test('extreme settings still give finite numbers', () => {
  const base = { rate: .02, delay: 12, wrong: 1, cost: .5, shared: false }
  for (const mean of [[100, 50], [1, .5], [20, 0]]) for (const growth of [[[2, 2], [2, 2]], [[-3, -3], [-3, -3]], [[2, -3], [-3, 2]]]) {
    const r = solve({ ...base, mean, growth })
    assert.ok([r.score, ...r.others, ...r.peak, ...r.points.flat()].every(Number.isFinite), JSON.stringify({ mean, growth }))
  }
})
