import { rng, sequence, build, advance, grow, sense, commit, curve, peak } from './model.js'

const HOURS = 9000, BURN = 900, BACK = 5

// Net doublings and the Normal share over the first 400 hours, for the chart.
export function history(o, seq) {
  let v = [.5, .5], time = 0, total = 0
  const points = [[0, 0, .5]], bands = []
  for (const [env, t] of seq) {
    const end = Math.min(400, time + t), A = build(o, env)
    bands.push([time, end, env])
    while (time < end) {
      const next = Math.min(end, time + .25), [mix, log] = advance(A, v, next - time)
      v = mix; total += log / Math.LN2; time = next
      points.push([time, total, v[0]])
    }
    if (time >= 400) break
  }
  return { points, bands }
}

export function solve(o) {
  // Tune on an independent history. In a constant environment, cut only for the
  // growth calculation. A sensor reads once, not at artificial boundaries.
  const historyFor = seed => o.mean[1] ? sequence(o, rng(seed), HOURS) : Array.from({ length: 90 }, () => [0, 100])
  const past = historyFor(8), seq = historyFor(7)
  const now = { ...o, switch: [o.rate, BACK * o.rate] }
  const points = curve(o, past, BACK, BURN, 1e-5, 3, 120)
  const best = peak(points)
  const gamble = grow({ ...o, switch: [best[0], BACK * best[0]] }, seq, BURN)
  const reading = shared => o.mean[1] ? sense(o, seq, { ...o, shared }, BURN)
    : sense(o, [[0, BURN], [0, HOURS - BURN]], { ...o, delay: Infinity, shared }, BURN)
  const separate = reading(false), shared = reading(true)
  return { score: grow(now, seq, BURN), ...history(now, seq), curve: points, peak: best,
    gamble, separate, shared, others: [o.shared ? shared : separate, commit(o, seq, BURN)] }
}

if (typeof self !== 'undefined') self.onmessage = ({ data: { id, o } }) => {
  try { postMessage({ id, ...solve(o) }) } catch (error) { postMessage({ id, error: error.message }) }
}
