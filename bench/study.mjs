// The uncertainty study described in docs/STUDY.md. Writes results/study.json. A few minutes on 4 cores.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { writeFileSync } from 'node:fs'
import { grow, growSense, best, sequence, rng, DEFAULTS } from '../src/model.js'

const DRAWS = +(process.argv[2] || 200), SEED = 20261225, HOURS = 9000, BURN = 900
const GOOD = { delay: 0.5, wrong: 0.05, cost: 0.02 }   // a quick, fairly reliable, cheap sensor
const POOR = { delay: 4, wrong: 0.25, cost: 0.05 }     // a slow, unreliable, costly one
const r3 = x => +x.toFixed(3)

export function draw(i) {
  const r = rng(SEED + i * 7919), u = (a, b) => r3(a + (b - a) * r())
  const good = u(5, 60), drug = u(0.5, 12)
  return {
    mean: [good, drug],
    growth: [[u(0.3, 1), u(0, 0.3)], [u(-4, -0.5), u(-0.2, 0)]],
    ratio: [1, u(1, 10)],   // persisters wake faster than normals hide
    switch: [0.02, 0.1]
  }
}

function one(i) {
  const p = draw(i), seq = sequence(p, rng(SEED + i), HOURS)
  const b = best({ ...p }, seq, 1e-3, 3, 30)
  const at = o => r3(grow({ ...p, ...o }, seq, BURN).perDay)
  const commit = at({ switch: [0, 0], growth: [[p.growth[0][0], p.growth[0][0]], [p.growth[1][0], p.growth[1][0]]] })
  const sense = s => r3(growSense(p, seq, { ...s, read: rng(SEED + i * 31) }).perDay)
  return {
    i, good: p.mean[0], drug: p.mean[1],
    hedge: r3(b.perDay), rate: r3(b.rate), commit, goodSense: sense(GOOD), poorSense: sense(POOR),
    // How does the best switching rate compare with how often the drug arrives?
    perGood: r3(b.rate * p.mean[0])
  }
}

if (isMainThread) {
  const W = 4, rows = [], t0 = Date.now()
  await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, no) => {
    const k = new Worker(new URL(import.meta.url), { workerData: { w, W, DRAWS } })
    k.on('message', m => { rows.push(m); if (rows.length % 25 === 0) console.log(rows.length, Math.round((Date.now() - t0) / 1000) + 's') })
    k.on('error', no); k.on('exit', ok)
  })))
  rows.sort((a, b) => a.i - b.i)
  const live = rows.filter(x => Number.isFinite(x.hedge) && Number.isFinite(x.commit))
  const q = (a, f) => { a = [...a].sort((x, y) => x - y); return r3(a[Math.min(a.length - 1, Math.floor(f * a.length))]) }
  const band = k => ({ p5: q(live.map(x => x[k]), .05), median: q(live.map(x => x[k]), .5), p95: q(live.map(x => x[k]), .95) })
  const share = f => r3(live.filter(f).length / live.length)
  const summary = {
    draws: DRAWS, used: live.length, hours: HOURS, burn: BURN, sensors: { good: GOOD, poor: POOR },
    scores: Object.fromEntries(['hedge', 'commit', 'goodSense', 'poorSense'].map(k => [k, band(k)])),
    rate: band('rate'), perGood: band('perGood'),
    claims: {
      A_hedgeBeatsCommit: share(x => x.hedge > x.commit),
      B_goodSensorBeatsHedge: share(x => x.goodSense > x.hedge),
      C_poorSensorLosesToHedge: share(x => x.poorSense < x.hedge),
      D_rateNearDrugArrival: share(x => x.perGood > 1 / 3 && x.perGood < 3)
    }
  }
  writeFileSync('results/study.json', JSON.stringify({ ...summary, rows }) + '\n')
  console.log(JSON.stringify(summary, null, 1))
} else { const { w, W, DRAWS: n } = workerData; for (let i = w; i < n; i += W) parentPort.postMessage(one(i)) }
