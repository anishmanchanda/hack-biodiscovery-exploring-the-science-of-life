# Hedge Your Bets

**What if every cell makes the same mistake?**

An interactive simulation of bacteria facing a drug that arrives at random. A few slow-growing cells called persisters can survive an antibiotic (Balaban et al. 2004), but keeping them costs growth. The page compares three strategies by long-run doublings per day:

- **Never persist.** Every cell stays Normal, grows fast, and dies under the drug.
- **Gamble.** Cells switch at random between Normal and Persister without reading the environment.
- **Sense.** Cells read the environment and switch on purpose. They pay with a delay, mistakes and a running cost.

A slider then changes how often all cells get the same reading, while each cell's error rate stays fixed.

Solo entry by [[NAME]] for BioDiscovery: Exploring the Science of Life. Team name: Hedge Your Bets.

[Demo video](media/demo.mp4) · [Repository]([[REPO]]) · [Slides](deck.html) · [Study notes](docs/STUDY.md) · [Disclosures](DISCLOSURES.md)

## How to run it

You need Python 3 and Node.js 18 or newer. There are no package downloads, API keys or build steps, and both scripts run offline.

```sh
./test.sh   # 18 tests
./run.sh    # then open http://localhost:8000/
```

`PORT=9934 ./run.sh` chooses another port. Use the local server: the browser loads modules, a worker and JSON files. [docs/standalone.html](docs/standalone.html) is a single-file copy you can download and open directly.

### Things to try

1. The page opens on the rare-drug example. Press **Show the winner flip**, then drag the sharing slider back to find the tie near 37.1%.
2. Set **Wrong readings** to zero. Sharing no longer affects the sensor.
3. Choose **Illustrative baseline** and zoom to the longest drug stretch.
4. Choose a square in the study map to see the count behind its percentage.

## How it works

The environment flips at random between good times and a drug. Cells are Normal or Persister. Within each constant stretch, growth and switching have an exact solution, so there is no time-step error. The score is long-run growth in doublings per day.

- **Gambling** is tuned: the page searches hide and wake rates on one random history and scores the best pair on a different one.
- **Sensing** has a fixed delay, error rate and growth cost that you can change. It is not tuned.
- **Sharing.** At each reading, with probability ρ all cells get one common signal; otherwise each reads alone. Each decision resets the population mix, so expected log growth is (1 − ρ) × separate score + ρ × shared score. The shared score is therefore computed as an expected value, not by simulating one sequence of wrong readings.

| File | Contents |
|---|---|
| [src/model.js](src/model.js) | Population model, sensors, rate search |
| [src/worker.js](src/worker.js) | Runs the live simulation off the main thread |
| [src/app.js](src/app.js), [src/draw.js](src/draw.js) | Page controls and charts |
| [bench/](bench/) | Scripts that produce [results/](results/) |
| [test/](test/) | Node's built-in test runner |

## Measured results

All of these come from the simulation. No experimental or external data is used.

Each command is run from the project root and overwrites its file in `results/`. If Node cannot read parent directories on your system, first run `export NODE_OPTIONS="--preserve-symlinks --preserve-symlinks-main"`.

### Main study: `node bench/repeated.mjs`

200 simulated settings. In each, both gambling rates are tuned on one history, and every strategy is scored as its mean over five other histories. A comparison "holds" if it is true in at least 90% of settings. This is a descriptive rule, not a significance test.

| Comparison | Share of settings | Verdict |
|---|---:|---|
| Gambling beats never persisting | 97.5% | holds |
| Good sensor beats gambling, separate mistakes | 98.5% | holds |
| Good sensor beats gambling, shared mistakes | 76.5% | uncertain |
| Gambling beats the poor sensor, either error model | 100% | holds |
| Tuned hide rate within a factor of three of how often good times end | 84.5% | uncertain |

- At 5% error, sensing beat gambling with separate mistakes and lost to it with shared mistakes in 44 of 200 settings. Among those 44, the median crossing was 71.5% shared readings.
- At 0.1%, 1%, 5%, 10% and 25% error, the number of such reversals was 0, 3, 44, 149 and 191.
- Against an error-free sensor with the same delay and cost, the median loss at 5% error was 0.069 doublings per day with separate mistakes and 1.243 with shared ones.

### Model checks: `node bench/check.mjs`

- In 30 repeating environments, the largest gap between the simulated growth rate and a separately computed eigenvalue was 3.49 × 10⁻⁹ doublings per day.
- For two mirror-image environments, best switching rate divided by the environment's rate was 0.40 at 4 hours per environment, 0.58 at 10, 0.84 at 50 and 0.94 at 200. The match is good for slow changes and loose for fast ones.

### Opening example: `./run.sh`

In the single history shown when the page opens, sensing scores 19.03 with separate readings and 18.00 with fully shared ones. Gambling scores 18.65. They tie at about 37.1% shared.

### Earlier runs

We saw the first study's results, realised that assuming all cells misread together was doing much of the work, and reran it with both separate and shared mistakes. Both sets are kept: [first run](results/study-first-run.json) and [second run](results/study.json) (`node bench/study.mjs`). `node bench/mistakes.mjs` and `node bench/flips.mjs` replay the second run at other error rates, so their counts differ from the main study's. [docs/STUDY.md](docs/STUDY.md) explains each design.

## Limits

- **Rates are illustrative, not measured.** Growth, death and switching rates were chosen, not fitted. The link to Balaban et al. is qualitative only.
- **The contrast depends on modelling choices.** There is one reading per environment change, each reading resets the whole population mix, and a wrong shared reading lasts until the next one. We did not test repeated readings or partial switching.
- **Only gambling is tuned.** The sensor's delay, cost and error rate are fixed, so the percentages depend on those values. In 6 settings the tuned hide rate reaches a search bound, and in 7 the wake rate does.
- **Shared mistakes are not animated.** The population plot shows the gamble. The sensors appear as scores and a crossover line.
- **The model is simple.** The population is effectively infinite, so it cannot die out or run out of food. Nothing mutates or evolves, and persisters are not resistant mutants.
- **No learner trial** has been run, and this is not advice about antibiotics or treatment.

## What was reused

No earlier code: everything was written for this event, starting on 25 December 2026. There are no third-party libraries in the page or its tests.

The theory is not new. Kussell & Leibler (2005) showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Thattai & van Oudenaarden (2004) studied why mixed populations can do better in fluctuating environments. Rivoire & Leibler (2011) showed that information can be worth more when chance acts on each individual separately than when everyone shares one signal. Balaban et al. (2004) and Acar et al. (2008) give the biology. We put these ideas in one simulation anyone can try and test how often each comparison survives across settings.

## AI use

This project was built with Claude agents (Anthropic) and OpenAI Codex, directed by the entrant.

- Claude (Anthropic) and OpenAI Codex wrote the code, tests and text.
- Claude also chose the idea, wrote the model and study, and reviewed the page. Codex built the layout, charts and drawing.
- The product itself uses no AI model.

## Sources

1. Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. *Science* 305:1622-1625. doi:10.1126/science.1099390
2. Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. *Science* 309:2075-2078. doi:10.1126/science.1114383
3. Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. *Genetics* 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. *Nature Genetics* 40:471-475. doi:10.1038/ng.110
5. Rivoire O, Leibler S (2011). The value of information for populations in varying environments. *Journal of Statistical Physics* 142:1124-1166. doi:10.1007/s10955-011-0166-2

MIT licence.
