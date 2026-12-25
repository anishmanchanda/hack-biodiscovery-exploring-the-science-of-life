// Replay the held-out histories and compare each sensor with a zero-error reading.
import { readFileSync, writeFileSync } from 'node:fs'
import { sense, sequence, rng } from '../src/model.js'

export function replay({ rows, seed, hours, burn, sensors: { good } }) {
  const wrongs = [.001, .01, good.wrong, .1, .25]
  const runs = rows.map(o => {
    const seq = sequence(o, rng(seed + 1e6 + o.i), hours)
    const score = (wrong, shared = false) => sense(o, seq, { ...good, wrong, shared }, burn)
    const none = score(0)
    const readings = wrongs.map(wrong => ({ wrong, separate: score(wrong), shared: score(wrong, true) }))
    return { i: o.i, none, readings }
  })
  // Use the study's upper middle order statistic for even samples.
  const median = a => +a.sort((x, y) => x - y)[a.length >> 1].toFixed(3)
  const cost = wrongs.map((wrong, j) => {
    const losses = key => runs.map(r => r.none - r.readings[j][key])
    const separate = losses('separate'), shared = losses('shared')
    return { wrong, helpsSeparate: separate.filter(x => x < 0).length, helpsShared: shared.filter(x => x < 0).length,
      medianCostSeparate: median(separate), medianCostShared: median(shared) }
  })
  return { runs, cost }
}

if (process.argv[1]?.endsWith('mistakes.mjs')) {
  const study = JSON.parse(readFileSync('results/study.json'))
  const { runs, cost } = replay(study)
  const matches = runs.filter(({ i, readings }) => {
    const pair = readings.find(x => x.wrong === study.sensors.good.wrong)
    return Math.abs(pair.separate - study.rows[i].good) < 1e-9 && Math.abs(pair.shared - study.rows[i].goodShared) < 1e-9
  }).length
  if (matches !== study.draws) throw Error('Sensor replay mismatch. Regenerate study.json before continuing.')
  const out = { seed: study.seed, sets: runs.length, matches, cost }
  writeFileSync('results/mistakes.json', JSON.stringify(out, null, 1) + '\n')
  console.log('Matched both scores in', matches, 'rows')
  console.table(cost)
}
