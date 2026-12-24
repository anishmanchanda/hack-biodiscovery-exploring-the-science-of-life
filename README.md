# Hedge Your Bets

**A cell that cannot predict the future can still prepare for it.**

When an antibiotic hits a bacterial population, a few slow-growing cells called persisters can survive it (Balaban et al. 2004). Keeping them around costs growth. This page simulates a population in an environment that flips at random between good times and a drug, and asks when that cost is worth paying. Every strategy gets the same score: long-run doublings per day.

![The page: a population surviving repeated drug treatments](docs/top.jpg)

Demo: [[DEMO]] · Video: [[VIDEO]]

## Run it

You need Python 3 to serve the page, and Node 18 or newer for the tests. There is nothing to install.

```bash
PORT=8000 sh run.sh   # then open http://127.0.0.1:8000
sh test.sh
```

## The strategies

- **Never persist.** Every cell stays Normal, grows fast, and dies under the drug.
- **Gamble.** Cells switch at random between Normal and Persister, without knowing which environment they are in.
- **Sense.** Cells read the environment and switch on purpose. They pay with a delay, mistakes and a running cost.

## Background, and what we add

Kussell & Leibler (2005) already showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Rivoire & Leibler (2011) showed that information can be worth more when chance acts on each individual separately than when everyone shares the same signal. We claim no new theory. We put these ideas in one simulation that anyone can try, and test how often each comparison survives different growth rates and timings.

## What we found

We scored every strategy on 200 random sets of growth rates and environment timings.

| Comparison | Share of sets | Verdict |
|---|---|---|
| Gambling beats never persisting | 94% | holds |
| A good sensor beats gambling, each cell makes its own mistakes | 98% | holds |
| A good sensor beats gambling, all cells make the same mistake together | 79.5% | uncertain |
| Gambling beats a poor sensor, separate or shared mistakes | 100% | holds |
| The best switching rate is within three times, either way, of how often good times end | 62.5% | uncertain |

- **Mistakes are cheap if cells make them separately, and costly if they share them.** Misreading 5% of the time costs the good sensor a median of 0.07 doublings a day with separate mistakes, and 1.22 with shared ones ([results/mistakes.json](results/mistakes.json)). When cells err separately, the ones that read correctly quickly outgrow the few that don't. A shared mistake puts everyone in the wrong state for a whole stretch.
- **Gambling usually beats never persisting,** by a median of 12.5 doublings a day against 6.3.
- **A slow, unreliable, costly sensor lost every time.** Random switching did better without knowing the current environment, though its rate had been tuned to that kind of environment and the sensor's settings had not.

A comparison "holds" at 90% of sets or more. These are results about a simple model, not measurements of real bacteria. The rules, ranges and history are in [docs/STUDY.md](docs/STUDY.md), and every number is in [results/study.json](results/study.json).

## How it is calculated

`src/model.js` tracks the share of Normal and Persister cells. Within one environment, growth and switching form a pair of linear equations with an exact solution, so there is no time-step error. The score is the long-run average of the logarithm of growth.

## Checks

We set four pass marks before writing any code. `node bench/check.mjs` and `node bench/study.mjs` reproduce them in about a second each.

| Pass mark | Result |
|---|---|
| Growth within 2% of the theoretical rate in at least 20 random settings | Pass. In 30 repeating environments, the largest gap from a separately computed eigenvalue was 3e-09 doublings a day |
| For two mirror-image environments, the best switching rate is close to the environment's own rate | Pass for slow changes, looser for fast ones. The ratio is 0.40 at 4 hours, 0.58 at 10 hours, 0.84 at 50 hours, 0.94 at 200 hours per environment |
| A good sensor beats gambling and a poor one does not | Pass |
| At least one ranking holds in 90% of random sets | Pass. Three do, as shown above |

**What we got wrong first.** An early version created cells from nothing, and its impossible growth figures gave it away. Our first full study also assumed that all cells misread the environment together. We saw its results, realised the assumption was doing much of the work, and reran the study with both versions. The first results are kept in [results/study-first-run.json](results/study-first-run.json).

## What it can't tell you

- **Real rates.** The defaults are illustrative, not measured.
- **How resistance evolves.** Persisters are not resistant mutants, and nothing evolves here.
- **What happens in small or crowded populations.** The model tracks shares of an endless population, so it cannot die out or run out of food.
- **Anything about treatment.** This is not advice about antibiotics.

In the study, persisters wake 1 to 10 times faster than Normal cells hide, and only that pair of rates is tuned together. Tuning each one separately could make gambling score higher.

## Sources

1. Balaban et al. (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell & Leibler (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai & van Oudenaarden (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar, Mettetal & van Oudenaarden (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire & Leibler (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

Claude and OpenAI Codex wrote the code. See [DISCLOSURES.md](DISCLOSURES.md). MIT licence.
