// Exploratory, paired comparison on the same synthetic draws. Only sensor error varies within a row.
import { readFileSync, writeFileSync } from 'node:fs'
import { replay } from './mistakes.mjs'

export function flipMap(study) {
  const { runs, cost } = replay(study)
  const errors = cost.map(x => x.wrong)
  const groups = [[5, 20], [20, 30], [30, 40], [40, 50], [50, 60]]
  const bins = groups.map(([from, to]) => {
    const sample = study.rows.filter(({ mean: [h] }) => h >= from && (h < to || (to === 60 && h === to)))
    const counts = errors.map((_, j) => sample.filter(row => {
      const { separate, shared } = runs[row.i].readings[j]
      return separate > row.hedge && shared < row.hedge
    }).length)
    return { from, to, size: sample.length, counts }
  })
  return { seed: study.seed, draws: study.draws, errors, bins,
    totals: errors.map((_, j) => bins.reduce((sum, bin) => sum + bin.counts[j], 0)) }
}
if (process.argv[1]?.endsWith('flips.mjs')) {
  const map = flipMap(JSON.parse(readFileSync('results/study.json')))
  writeFileSync('results/flips.json', JSON.stringify(map, null, 2) + '\n')
  console.log(map.errors, map.totals)
  console.table(map.bins)
}
