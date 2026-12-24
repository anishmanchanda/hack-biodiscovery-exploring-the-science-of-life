import { grow, sequence, rng, DEFAULTS } from '../src/model.js'
const perHour = d => d * Math.LN2 / 24
// asymmetric default: drug 2h, good 20h
let seq = sequence(DEFAULTS, rng(7), 6000)
const sweep = (o, label, list) => {
  const r = list.map(s => [s, grow({ ...o, switch: [s, s * 5] }, seq).perDay])
  const best = [...r].sort((a, b) => b[1] - a[1])[0]
  console.log(label, 'best s =', best[0], 'perDay', best[1].toFixed(3), '|', r.map(([s, g]) => s + ':' + g.toFixed(2)).join(' '))
}
sweep(DEFAULTS, 'default', [0.001,0.01,0.03,0.05,0.1,0.3,1,3,10])
// symmetric: two environments of equal length, mirror-image growth. Theory: best switch rate = environment rate.
for (const mean of [[10,10],[4,4],[50,50]]) {
  const o = { ...DEFAULTS, mean, growth: [[0.6,-0.6],[-0.6,0.6]] }
  seq = sequence(o, rng(11), 40000)
  const r = []
  for (let e = -3; e <= 0.7; e += 0.1) { const s = 10 ** e; r.push([s, grow({ ...o, switch: [s, s] }, seq).perDay]) }
  const best = [...r].sort((a, b) => b[1] - a[1])[0]
  console.log('symmetric mean', mean[0], 'best switch', best[0].toFixed(3), 'environment rate', (1/mean[0]).toFixed(3), 'ratio', (best[0]*mean[0]).toFixed(2))
}
// Mass must be conserved by switching alone: with no growth, the population stays put.
const flat = { ...DEFAULTS, growth: [[0, 0], [0, 0]] }
console.log('no-growth drift (should be ~0):', grow(flat, sequence(flat, rng(3), 2000)).perDay.toFixed(12))
