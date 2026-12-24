// Why do shared mistakes cost more than separate ones? Same 200 sets as the study. Writes results/mistakes.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { sense, sequence, rng } from '../src/model.js'
const { rows, seed, hours, burn, sensors: { good } } = JSON.parse(readFileSync('results/study.json'))
const median = a => a.sort((x, y) => x - y)[a.length >> 1]
const wrongs = [.001, .01, .05, .1, .25]
const all = rows.map(o => {
  const seq = sequence(o, rng(seed + 1e6 + o.i), hours), s = x => sense(o, seq, { ...good, ...x }, burn)
  const none = s({ wrong: 0 })
  return wrongs.map(wrong => ({ separate: none - s({ wrong }), shared: none - s({ wrong, shared: true }) }))
})
const out = { sets: rows.length, cost: wrongs.map((wrong, j) => ({
  wrong, helpsSeparate: all.filter(r => r[j].separate < 0).length, helpsShared: all.filter(r => r[j].shared < 0).length,
  medianCostSeparate: +median(all.map(r => r[j].separate)).toFixed(3), medianCostShared: +median(all.map(r => r[j].shared)).toFixed(3) })) }
writeFileSync('results/mistakes.json', JSON.stringify(out, null, 1) + '\n'); console.table(out.cost)
