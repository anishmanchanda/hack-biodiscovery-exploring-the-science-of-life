# Hedge Your Bets

**A cell that cannot predict the future can still prepare for it.**

Some microbes keep a small number of cells in a slow-growing, drug-surviving state at all times. It looks wasteful: those cells barely grow. This page shows when it pays, by simulating a population through an environment that flips at random between good times and a drug, and pricing every strategy in the same unit, **doublings per day**.

![The page, showing a population surviving repeated drug treatments](docs/top.jpg)

Demo: [[DEMO]] · Video: [[VIDEO]]

## Run it

Python 3 serves the page; Node 18 or newer runs the tests. Nothing to install.

```bash
PORT=8000 sh run.sh   # then open http://127.0.0.1:8000
sh test.sh
```

## The question

Three ways to live in an unpredictable world:

- **Commit.** Every cell grows as fast as it can, and the drug kills nearly all of them.
- **Hedge.** Cells flip to a persister state at random, with no information at all. Some are always ready.
- **Sense.** Read the environment and switch deliberately, paying for the sensor in delay, mistakes and running cost.

The page lets you set the environment and the growth rates, finds the switching rate that wins, and compares all three.

## What we found

@@FINDINGS@@

Full numbers: [`results/study.json`](results/study.json). Rules and ranges, fixed before the run: [`docs/STUDY.md`](docs/STUDY.md).

## How it is calculated

The population is two numbers, Normal and Persister, changing by growth and by switching. Within one environment that is a linear system, solved exactly with a matrix exponential, so the simulation steps from one environment change to the next with no time-step error. The score is the long-run average of the log of population size, which is what selection acts on in a fluctuating environment (Kussell & Leibler 2005).

## Checks

Pass marks were written in the project plan before any code.

| Pass mark | Result |
|---|---|
| The simulation matches an independent calculation | Pass. An exact eigenvalue for a repeating environment, and a plain Euler integration with tiny steps, agree with the simulation to four decimal places |
| The best switching rate is close to the environment's own rate | @@TWO@@ |
| A good sensor beats hedging, and a poor one does not | Pass. Both directions appear, on the page and across the study |
| At least one ranking holds in 90% of parameter sets | @@FOUR@@ |

**A bug worth naming.** The first version of the switching matrix subtracted each outflow in the wrong place, so cells were created out of nothing and the population grew faster than its fastest phenotype. It was caught by a check that growth must be impossible above the best single growth rate. The fix is in `build()` in `src/model.js`, and `bench/sweep.mjs` keeps a test that a population with no growth stays exactly the same size.

**Start-up.** A run begins with cells split evenly, which no strategy would really do. The first 900 hours are not scored. Without that, a short run is a few per cent off its true long-run rate.

## What it can't tell you

- The defaults are **not** measured switching rates. Real ones have been measured in *E. coli* (Balaban et al. 2004) and yeast (Acar et al. 2008), and vary by strain and conditions.
- Two phenotypes, not a spectrum. No evolution of the switching rate itself, no resistance, no crowding, no interaction between cells.
- The environment is memoryless: each stretch lasts an exponentially distributed time. Real treatments are not so tidy.
- Nothing here is advice about antibiotics.

## Sources

- Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. Science 305:1622. doi:10.1126/science.1099390
- Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075. doi:10.1126/science.1114383
- Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523. doi:10.1534/genetics.167.1.523
- Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471. doi:10.1038/ng.110

Claude and OpenAI Codex wrote the code; see [DISCLOSURES.md](DISCLOSURES.md). MIT licence.
