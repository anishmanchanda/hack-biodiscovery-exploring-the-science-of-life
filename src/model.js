// Bet-hedging in a changing environment. A population of two cell types grows at rates set by the
// environment, and cells switch type at random. Results are exact for a given sequence of environments.

export const DEFAULTS = {
  // Growth per hour. Rows: good times, drug. Columns: Normal, Persister. Illustrative, not measured.
  growth: [[0.6, 0], [-2, -0.02]],
  mean: [20, 2],       // average hours each environment lasts
  switch: [0.02, 0.1]  // per hour: Normal to Persister, Persister to Normal
}

// dn/dt = A n. Every cell that leaves one type arrives in the other.
export function build(o, env) {
  const [a, b] = o.growth[env], [out, back] = o.switch
  return [[a - out, back], [out, b - back]]
}

// exp(A t) v in closed form, returned as [shares that sum to 1, log of the growth in population].
export function advance(A, v, t) {
  const mid = (A[0][0] + A[1][1]) / 2, d = (A[0][0] - A[1][1]) / 2
  const q = Math.sqrt(d * d + A[0][1] * A[1][0]), fade = Math.exp(-2 * q * t)
  const c = (1 + fade) / 2, s = q * t < 1e-9 ? t : (1 - fade) / (2 * q)
  const x = c * v[0] + s * (d * v[0] + A[0][1] * v[1]), y = c * v[1] + s * (A[1][0] * v[0] - d * v[1])
  return [[x / (x + y), y / (x + y)], (mid + q) * t + Math.log(x + y)]
}

const perDay = (log, hours) => log / Math.LN2 / hours * 24

// Long-run doublings per day with random switching. Stretches starting before `burn` hours are not scored.
export function grow(o, seq, burn = 0) {
  const A = [build(o, 0), build(o, 1)]
  let v = [.5, .5], time = 0, log = 0, hours = 0
  for (const [env, t] of seq) {
    const [next, g] = advance(A[env], v, t)
    v = next
    if (time >= burn) { log += g; hours += t }
    time += t
  }
  return perDay(log, hours)
}

// Sensing. `delay` hours after each change, every cell reads the environment and takes the matching type.
// Separate mistakes: each cell misreads on its own, so a share `wrong` of cells takes the other type.
// Shared mistakes: all cells misread together, with chance `wrong`; this is the average over that chance.
export function sense(o, seq, { delay, wrong, cost, shared = false }, burn = 0) {
  let p = 1 - wrong, z = wrong, time = 0, log = 0, hours = 0 // shares of cells (or chances that all cells are) Normal, Persister
  for (const [env, t] of seq) {
    const [a, b] = o.growth[env], lag = Math.min(delay, t)
    let g = -cost * t
    const live = h => {
      if (h <= 0) return
      if (shared) { g += (p * a + z * b) * h; return }
      const top = Math.max(p > 0 ? a : -Infinity, z > 0 ? b : -Infinity)
      const x = p && p * Math.exp((a - top) * h), y = z && z * Math.exp((b - top) * h)
      g += top * h + Math.log(x + y); p = x / (x + y); z = y / (x + y)
    }
    live(lag)
    if (t > delay) { p = env ? wrong : 1 - wrong; z = 1 - p; live(t - lag) }
    if (time >= burn) { log += g; hours += t }
    time += t
  }
  return perDay(log, hours)
}

export const commit = (o, seq, burn = 0) => sense(o, seq, { delay: Infinity, wrong: 0, cost: 0 }, burn)

// Score against switching rate, evenly spaced on a log scale. `back` is how many times faster persisters wake.
export function curve(o, seq, back, burn = 0, lo = 1e-3, hi = 3, steps = 60) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const rate = lo * (hi / lo) ** (i / steps)
    return [rate, grow({ ...o, switch: [rate, back * rate] }, seq, burn)]
  })
}
export const peak = points => points.reduce((a, b) => b[1] > a[1] ? b : a)

// Environments alternate; each stretch lasts an exponentially distributed time.
export function sequence(o, rng, hours) {
  const out = []
  for (let t = 0, env = 0; t < hours; env = 1 - env) {
    const d = Math.min(-o.mean[env] * Math.log(1 - rng()), hours - t)
    out.push([env, d]); t += d
  }
  return out
}

export function rng(a) {
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32 }
}
