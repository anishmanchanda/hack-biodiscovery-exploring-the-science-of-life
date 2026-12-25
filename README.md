# Hedge Your Bets

**A cell that cannot predict the future can still prepare for it.**

When an antibiotic hits a bacterial population, a few slow-growing cells called persisters can survive it (Balaban et al. 2004). Keeping them around costs growth. This page simulates a population in an environment that flips at random between good times and a drug, and asks when that cost is worth paying. Every strategy gets the same score: long-run doublings per day.

[Local demo](http://localhost:8000/) · [Captioned video](docs/demo.mp4) · [Study](docs/STUDY.md) · [Source](src/) · [Disclosures](DISCLOSURES.md)

## Run locally

From a clean checkout, use Python 3 and Node.js 18 or newer. There are no package downloads, API keys or build steps. Both scripts run offline.

```sh
./test.sh
./run.sh
```

Open <http://localhost:8000/>. To choose a port, run `PORT=9934 ./run.sh` and open <http://localhost:9934/>. Use the local server because the browser loads modules, a worker and JSON files. Stop the server with Ctrl+C.

## Try it

1. Follow the striped persister share in **Population over time**. The top score uses the slider setting. It can differ from the tuned gamble.
2. Select **Compare**, predict which sensor wins, then choose **Try a winner flip**. With rare drug stretches, the separate sensor scores 19.03, gambling 18.53 and the shared sensor 18.00 doublings per day. Tick the shared-error box to change the ranking.
3. Set wrong readings to zero. The two sensor scores coincide. Select a square in **Study** to inspect the counts in the fixed sample.
4. For a classroom trial, invite learners to predict each outcome privately before checking it, then explain why sharing an error can change the winner. No answers are stored or transmitted. This build has not been tested with students.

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

- **Mistakes are cheap if cells make them separately, and costly if they share them.** Misreading 5% of the time costs the good sensor a median of 0.068 doublings per day with separate mistakes and 1.266 with shared ones ([results/mistakes.json](results/mistakes.json)). When cells err separately, the ones that read correctly quickly outgrow the few that don't. With a shared error, everyone follows the same bad reading until the next decision.
- **The winner changes.** At 5% error the separate sensor beat gambling and the shared sensor lost to it in 37 of 200 paired settings. At 10% error this happened in 144. The [exploratory map](results/flips.json) counts these reversals directly. It compares sensing with gambling only.
- **Gambling usually beats never persisting.** Their median scores were 12.5 and 6.3 doublings per day, respectively.
- **The poor sensor lost to gambling in every draw.** Random switching did better without knowing the current environment, though its rate had been tuned to that kind of environment and the sensor's settings had not.

A comparison "holds" at 90% of sets or more. These are results about a simple model, not measurements of real bacteria. The rules, ranges and history are in [docs/STUDY.md](docs/STUDY.md), and the simulated settings are in [results/study.json](results/study.json).

## How it is calculated

`src/model.js` tracks the share of Normal and Persister cells. Within one environment, growth and switching form a pair of linear equations with an exact solution, so there is no time-step error. Scores convert total log growth divided by scored hours into doublings per day. The live curve uses a separate random history for tuning. The page and study both use a 0.02 per hour default sensor cost, 0.5 hour delay and 5% error. The page fixes the wake-to-hide ratio at five, while the study varies it.

## Checks

These are numerical checks and exploratory comparisons. We make no preregistration claim. To regenerate the checked-in results from the project root, run these commands in order.

```sh
node bench/check.mjs
node bench/study.mjs
node bench/mistakes.mjs
node bench/flips.mjs
./test.sh
```

On systems that restrict access to parent directories, first run `export NODE_OPTIONS="--preserve-symlinks --preserve-symlinks-main"`. The test script sets these options automatically. The archived first run remains unchanged.

| Pass mark | Result |
|---|---|
| Growth within 2% of the theoretical rate in at least 20 random settings | Pass. In 30 repeating environments, the largest gap from a separately computed eigenvalue was 3.49e-09 doublings a day |
| For two mirror-image environments, the best switching rate is close to the environment's own rate | Close for slow changes, looser for fast ones. The ratio is 0.40 at 4 hours, 0.58 at 10 hours, 0.84 at 50 hours, 0.94 at 200 hours per environment |
| A good sensor beats gambling and a poor one does not | Holds for separate mistakes. With shared mistakes the good sensor comparison is uncertain. |
| At least one ranking holds in 90% of random sets | Pass. See the table above |

**Study corrections.** An earlier export rounded the seed. The corrected replay matches both good-sensor scores in every row. Our first full study assumed that all cells misread the environment together. We saw its results, realised the assumption was doing much of the work, and reran the study with both versions. The first results are kept in [results/study-first-run.json](results/study-first-run.json).

## What it can't tell you

- **Real rates.** The defaults are illustrative, not measured.
- **How resistance evolves.** Persisters are not resistant mutants, and nothing evolves here.
- **What happens in small or crowded populations.** The model tracks shares of an endless population, so it cannot die out or run out of food.
- **Anything about treatment.** This is not advice about antibiotics.

In the study, persisters wake 1 to 10 times faster than Normal cells hide, and only that pair of rates is tuned together. Tuning each one separately could make gambling score higher.

The study reports the upper middle observation as its median. All rates and results are simulated. The observed persistence described by Balaban et al. [1] motivates a qualitative comparison with the shape of the simulated population decline. No measured rates were fitted.

## Sources

1. Balaban et al. (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell & Leibler (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai & van Oudenaarden (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar, Mettetal & van Oudenaarden (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire & Leibler (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

Claude and OpenAI Codex wrote the code. See [DISCLOSURES.md](DISCLOSURES.md). MIT licence.
