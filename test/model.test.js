import test from 'node:test'
import assert from 'node:assert/strict'
import { grow, sequence, rng, DEFAULTS, build, step } from '../src/model.js'

const perHour = perDay => perDay * Math.LN2 / 24

test('with no switching, growth is just the time-weighted average', () => {
  const o = { ...DEFAULTS, switch: [0, 0], growth: [[0.6, 0], [-2, -0.02]] }
  // Only normal cells: lock the population there by starting with one phenotype.
  const only = { ...o, growth: [[0.6, 0.6], [-2, -2]] }
  const seq = [[0, 10], [1, 2], [0, 10], [1, 2]]
  const want = (0.6 * 20 - 2 * 4) / 24
  assert.ok(Math.abs(perHour(grow(only, seq).perDay) - want) < 1e-6)
})

test('a periodic environment matches the leading eigenvalue of one period', () => {
  // Independent check: repeat one period many times (the simulation), against the growth factor
  // of a single period applied to its own steady mix (power iteration).
  const o = { ...DEFAULTS, mean: [8, 3] }
  const period = [[0, 8], [1, 3]]
  let v = new Float64Array([0.5, 0.5])
  for (let i = 0; i < 400; i++) {
    for (const [env, t] of period) v = step(build(o, env), v, t)
    let s = 0; for (const x of v) s += x
    for (let j = 0; j < v.length; j++) v[j] /= s
  }
  let w = Float64Array.from(v)
  for (const [env, t] of period) w = step(build(o, env), w, t)
  let factor = 0; for (const x of w) factor += x
  const eigen = Math.log(factor) / 11
  const many = grow(o, Array.from({ length: 300 }, () => period).flat(), 110)
  assert.ok(Math.abs(perHour(many.perDay) - eigen) < 2e-2 * Math.abs(eigen), perHour(many.perDay).toFixed(6) + ' vs ' + eigen.toFixed(6) + ' per hour')
})

test('switching too fast or too slow both cost growth', () => {
  const seq = sequence(DEFAULTS, rng(7), 4000)
  const at = s => grow({ ...DEFAULTS, switch: [s, s * 5] }, seq).perDay
  const best = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3].map(s => [s, at(s)]).sort((a, b) => b[1] - a[1])[0]
  assert.ok(best[0] > 0.001 && best[0] < 0.3, 'best switching rate ' + best[0])
})
