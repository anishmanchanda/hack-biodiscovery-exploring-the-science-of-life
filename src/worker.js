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
  // With no drug there is one endless stretch, cut in pieces so that the start-up can be left out.
  const seq = o.mean[1] ? sequence(o, rng(7), HOURS) : Array.from({ length: 90 }, () => [0, 100])
  const now = { ...o, switch: [o.rate, BACK * o.rate] }, points = curve(o, seq, BACK, BURN)
  return { score: grow(now, seq, BURN), ...history(now, seq), curve: points, peak: peak(points), others: [sense(o, seq, o, BURN), commit(o, seq, BURN)] }
}

if (typeof self !== 'undefined') self.onmessage = ({ data: { id, o } }) => {
  try { postMessage({ id, ...solve(o) }) } catch (error) { postMessage({ id, error: error.message }) }
}
