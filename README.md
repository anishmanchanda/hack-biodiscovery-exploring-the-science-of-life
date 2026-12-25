# Hedge Your Bets

**What if every cell makes the same mistake?**

When an antibiotic hits a bacterial population, a few slow-growing cells called persisters can survive it (Balaban et al. 2004). Keeping them around costs growth. This page simulates a population in an environment that flips at random between good times and a drug, and asks when that cost is worth paying. Every strategy gets the same score: long-run doublings per day.

[Standalone demo](docs/standalone.html) · [Source ZIP](docs/source.zip) · [Captioned video](docs/demo.mp4) · [Study](docs/STUDY.md) · [Source](src/) · [Disclosures](DISCLOSURES.md)

Download the standalone HTML and open it directly in a modern browser. It embeds the worker, study, notes and captioned video. The source ZIP contains the runnable project. Public hosting is pending.

## Run locally

From a clean checkout, use Python 3 and Node.js 18 or newer. There are no package downloads, API keys or build steps. Both scripts run offline.

```sh
./test.sh
./run.sh
```

Open <http://localhost:8000/>. To choose a port, run `PORT=9934 ./run.sh` and open <http://localhost:9934/>. Use the local server because the browser loads modules, a worker and JSON files. Stop the server with Ctrl+C.

## Try it

1. The page opens on the rare-drug example. Sensing starts at 19.03 doublings per day. Gambling scores 18.65. Drag the sharing slider past the crossing near 37.1%, or press **Show the winner flip**. With every reading shared, sensing falls to 18.00. Each cell still misreads 5% of signals.
2. Set **Wrong readings** to zero. Sharing stops affecting the sensor. Reset, then choose **Illustrative baseline** and zoom to the longest drug stretch. Total log growth and the persister percentage have separate axes.
3. Change either switching rate to explore your own gamble. The contest always uses the search result. Choose a square in **Study** for the count behind its percentage.
4. **Predict, then check** gives feedback locally. No answers are collected. No learner trial has taken place.

## The strategies

- **Never persist.** Every cell stays Normal, grows fast, and dies under the drug.
- **Gamble.** Cells switch at random between Normal and Persister, without knowing which environment they are in.
- **Sense.** Cells read the environment and switch on purpose. They pay with a delay, mistakes and a running cost.

## Background, and what we add

Kussell & Leibler (2005) already showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Rivoire & Leibler (2011) showed that information can be worth more when chance acts on each individual separately than when everyone shares the same signal. We claim no new theory. We put these ideas in one simulation that anyone can try, and test how often each comparison survives different growth rates and timings.

## What we found

The [exploratory follow-up](results/repeated.json) uses 200 simulated settings. In each, one random history determines both gambling rates independently. The comparison uses mean doublings per day over five other histories shared by all strategies.

| Comparison | Share of settings | Verdict |
|---|---:|---|
| Gambling beats never persisting | 97.5% | holds |
| Good sensor beats gambling with separate mistakes | 98.5% | holds |
| Good sensor beats gambling with shared mistakes | 76.5% | uncertain |
| Gambling beats the poor sensor, either error model | 100% | holds |
| Hide rate within a factor of three of how often good times end | 84.5% | uncertain |

At 5% error, sensing went from beating gambling to losing against it in **44 of 200** settings. Among those reversals the median crossing was **71.5% shared readings**. At 10% error the winner switched in 149 settings. These comparisons exclude Always Normal. The opening example has longer good times than the study range and demonstrates the effect in one history.

Relative to error-free sensing at the same delay and cost, the median loss at 5% error was 0.069 doublings per day for separate mistakes and 1.243 for shared ones. A comparison “holds” at 90% or more. This descriptive rule has no statistical significance interpretation. See [study notes](docs/STUDY.md) for spreads, earlier analyses and limitations.

## How it is calculated

The page tracks total log growth and cell fractions. Each constant environment has a closed-form solution. The plot samples that solution for display. Scores convert log growth per hour into doublings per day. Each time cells read the environment, a random choice determines whether everybody shares one reading or cells read independently. This gives a simple way to vary correlation without changing the error probability.

## Checks

These are numerical checks and exploratory comparisons. We make no preregistration claim. To regenerate the checked-in results from the project root, run these commands in order.

```sh
node bench/check.mjs
node bench/study.mjs
node bench/mistakes.mjs
node bench/flips.mjs
node bench/repeated.mjs
python3 -B bench/package.py
./test.sh
```

On systems that restrict access to parent directories, first run `export NODE_OPTIONS="--preserve-symlinks --preserve-symlinks-main"`. The test script sets these options automatically. The archived first run remains unchanged. The packaging command regenerates both portable downloads. Generated downloads are excluded from the source ZIP to avoid recursion.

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

Balaban et al. [1] motivate the qualitative check on the shape of the decline. No verified measurements are bundled for calibrating growth, decline or switching. The model cannot establish that these rankings hold at measured rates. Only gambling is tuned, and the search can hit its bounds.

## Sources

1. Balaban et al. (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell & Leibler (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai & van Oudenaarden (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar, Mettetal & van Oudenaarden (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire & Leibler (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

Claude and OpenAI Codex wrote the code. See [DISCLOSURES.md](DISCLOSURES.md). MIT licence.
