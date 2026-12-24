// Bet-hedging in a changing environment: a population of cells, each in one of a few phenotypes,
// grows at a rate that depends on the environment. Cells switch phenotype at a constant rate.
// Everything here is deterministic given the sequence of environments.

export const DEFAULTS = {
  // Growth rate of each phenotype, per hour, in each environment. Rows: environment. Columns: phenotype.
  // Normal cells grow fast without the drug and die with it; persisters barely grow, but survive.
  growth: [[0.6, 0.0], [-2.0, -0.02]],
  names: ['Good times', 'Drug'],
  cells: ['Normal', 'Persister'],
  mean: [20, 2],        // average hours each environment lasts
  switch: [0.02, 0.1],  // per hour, chance a cell leaves phenotype i for the next one
  sense: null           // or {delay: hours, wrong: 0..1, cost: per-hour growth paid always}
}

const S = o => ({ ...DEFAULTS, ...o })

// dn/dt = (diag(growth) + switching) n, solved exactly for a fixed environment by one matrix exponential.
export function build(o, env) {
  const p = S(o), k = p.growth[env].length, A = Array.from({ length: k }, () => new Float64Array(k))
  // Growth on the diagonal first, then switching: every cell that leaves phenotype j must arrive somewhere.
  for (let i = 0; i < k; i++) A[i][i] = p.growth[env][i] - (p.sense ? p.sense.cost : 0)
  for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) if (i !== j) {
    A[i][j] += p.switch[j] / (k - 1)
    A[j][j] -= p.switch[j] / (k - 1)
  }
  return A
}

// exp(A t) v, by scaling and squaring on the vector (enough terms for the sizes we use).
export function step(A, v, t) {
  const k = v.length, m = Math.max(1, Math.ceil(t * 40)), h = t / m
  let x = Float64Array.from(v)
  for (let s = 0; s < m; s++) {
    let term = Float64Array.from(x), next = Float64Array.from(x)
    for (let q = 1; q <= 8; q++) {
      const y = new Float64Array(k)
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) y[i] += A[i][j] * term[j]
      for (let i = 0; i < k; i++) { term[i] = y[i] * h / q; next[i] += term[i] }
    }
    x = next
  }
  return x
}

// Long-run growth, in doublings per day, by walking through a sequence of environments.
// The population vector is renormalised every step, and the log of each factor is added up.
// burn: hours to let the mix settle before the score starts counting. The population starts evenly
// split, which no strategy would really do, and that start-up is worth a few per cent over a short run.
export function grow(o, sequence, burn = 0) {
  const p = S(o), k = p.growth[0].length
  let v = new Float64Array(k).fill(1 / k), log = 0, hours = 0, counted = 0
  for (const [env, t] of sequence) {
    v = step(build(p, env), v, t)
    let sum = 0
    for (const x of v) sum += x
    if (!(sum > 0)) return { perDay: -Infinity, hours: hours + t, dead: true }
    if (hours >= burn) { log += Math.log(sum); counted += t }
    for (let i = 0; i < k; i++) v[i] /= sum
    hours += t
  }
  hours = counted || hours
  return { perDay: log / Math.LN2 / hours * 24, hours, mix: Array.from(v), dead: false }
}

// A random sequence of environments: each lasts an exponentially distributed time.
export function sequence(o, rng, hours) {
  const p = S(o), out = []
  let t = 0, env = 0
  while (t < hours) {
    const d = -p.mean[env] * Math.log(1 - rng())
    out.push([env, Math.min(d, hours - t)])
    t += d
    env = (env + 1) % p.mean.length
  }
  return out
}

// Sensing: the cell reads the environment and moves to the matching phenotype, but only after a
// delay, sometimes reading it wrong, and paying a cost in growth the whole time. The move itself is
// fast compared with everything else here, so we use one high rate for it.
export const FAST = 20

export function growSense(o, seq, sense) {
  const p = S(o), k = p.growth[0].length
  const parts = []
  let target = 0
  for (const [env, t] of seq) {
    const wait = Math.min(sense.delay, t)
    if (wait > 0) parts.push([env, wait, target])             // still acting on the last reading
    const read = sense.wrong > 0 && sense.read?.() < sense.wrong ? (env + 1) % k : env
    target = read
    if (t > wait) parts.push([env, t - wait, target])
  }
  let v = new Float64Array(k).fill(1 / k), log = 0, hours = 0
  for (const [env, t, want] of parts) {
    const A = build({ ...p, switch: new Array(k).fill(0), sense: { cost: sense.cost } }, env)
    for (let j = 0; j < k; j++) if (j !== want) { A[want][j] += FAST; A[j][j] -= FAST }
    v = step(A, v, t)
    let sum = 0
    for (const x of v) sum += x
    if (!(sum > 0)) return { perDay: -Infinity, hours: hours + t, dead: true }
    log += Math.log(sum)
    for (let i = 0; i < k; i++) v[i] /= sum
    hours += t
  }
  return { perDay: log / Math.LN2 / hours * 24, hours, mix: Array.from(v), dead: false }
}

// The best constant switching rate, found by searching on a log scale.
export function best(o, seq, lo = 1e-3, hi = 3, steps = 36) {
  let top = { perDay: -Infinity, rate: lo }
  for (let i = 0; i <= steps; i++) {
    const rate = lo * (hi / lo) ** (i / steps)
    const g = grow({ ...o, switch: o.switch.map((_, j) => rate * (o.ratio ? o.ratio[j] : 1)) }, seq)
    if (g.perDay > top.perDay) top = { perDay: g.perDay, rate, mix: g.mix }
  }
  return top
}

export function rng(seed) {
  let a = seed
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32 }
}
