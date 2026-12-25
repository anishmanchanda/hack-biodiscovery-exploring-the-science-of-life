// The pass marks for the model. Writes results/checks.json.
import { writeFileSync } from 'node:fs'
import { DEFAULTS, build, grow, curve, peak, sequence, rng } from '../src/model.js'

// Independent of advance(): plain Runge-Kutta steps, no formula for the exponential.
export function rk4(A, v, t) {
  const n = Math.ceil(t * 200), h = t / n, f = ([x, y]) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y]
  const at = (a, b, s) => [a[0] + s * b[0], a[1] + s * b[1]]
  for (let i = 0; i < n; i++) {
    const a = f(v), b = f(at(v, a, h / 2)), c = f(at(v, b, h / 2)), d = f(at(v, c, h))
    v = v.map((x, j) => x + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j]))
  }
  return v
}
// Repeating environments: long-run growth is the leading eigenvalue of one period's 2 x 2 matrix.
export function eigen(o, [good, drug]) {
  const col = e => rk4(build(o, 1), rk4(build(o, 0), e, good), drug), [a, c] = col([1, 0]), [b, d] = col([0, 1])
  return Math.log((a + d) / 2 + Math.sqrt(((a - d) / 2) ** 2 + b * c)) / Math.LN2 / (good + drug) * 24
}
export function against(count = 30) {
  const r = rng(99), u = (a, b) => a + (b - a) * r()
  return Array.from({ length: count }, () => {
    const o = { growth: [[u(.3, 1), u(0, .3)], [u(-4, -.5), u(-.2, 0)]], switch: [10 ** u(-3, 0), 10 ** u(-2, .3)] }, p = [u(5, 40), u(.5, 10)]
    const simulated = grow(o, Array.from({ length: 400 }, () => [[0, p[0]], [1, p[1]]]).flat(), 100 * (p[0] + p[1]))
    return { simulated, eigenvalue: eigen(o, p) }
  })
}
if (process.argv[1]?.endsWith('check.mjs')) {
  const pairs = against(), worst = Math.max(...pairs.map(x => Math.abs(x.simulated - x.eigenvalue)))
  const symmetric = [4, 10, 25, 50, 100, 200].map(m => {
    const o = { mean: [m, m], growth: [[.6, -.6], [-.6, .6]] }, [rate] = peak(curve(o, sequence(o, rng(11), 400 * m * 5), 1, 0, 1e-4, 3, 300))
    return { hours: m, best: +rate.toPrecision(3), environment: 1 / m, ratio: +(rate * m).toFixed(2) }
  })
  const still = grow({ ...DEFAULTS, growth: [[0, 0], [0, 0]] }, sequence(DEFAULTS, rng(3), 2000))
  const out = { eigenvalue: { settings: pairs.length, worstGapDoublingsPerDay: worst, pairs }, symmetric, noGrowthDrift: still }
  writeFileSync('results/checks.json', JSON.stringify(out, null, 1) + '\n')
  console.log('worst gap', worst, 'drift', still); console.table(symmetric)
}
