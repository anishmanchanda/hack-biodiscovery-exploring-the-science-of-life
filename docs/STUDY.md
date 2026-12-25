# The study: rules, history and results

**Question.** The defaults on the page are one guess. If the growth rates and the timing of the environment were different, would the same strategy still win?

## Current exploratory follow-up

The [current scores](../results/repeated.json) reuse the 200 simulated environments and growth settings described below. We inspected earlier results before adding this analysis. The live page starts with a separate rare-drug demonstration outside the sampled timing range. Its slider changes the live comparison only.

**Training.** We drop the earlier constraint tying the two rates together. Both coordinates vary independently from 0.00001 to 3 per hour on a 17 by 17 log grid. Three local refinements try a 7 by 7 grid with a third of the previous spacing. A final slice checks 121 hide rates at the selected wake rate, keeping the best result seen. The search is approximate. In 6 settings the hide rate reaches a bound. In 7 the wake rate reaches a bound. We tune only gambling.

**Testing.** For setting index i starting at zero the training seed is 20261225 + i. The test seeds add j × 1000000, with j from 1 to 5. All strategies see the same test histories. The first reuses the previous evaluation history. Each history lasts 9000 simulated hours, skipping stretches that start before hour 900. We average each strategy’s scores over the five tests before comparing. Each setting contributes one vote. Quantiles interpolate linearly at zero-based rank (n − 1) × f. Spread is the median across settings of each setting’s maximum minus minimum test score.

| Strategy | Median doublings/day | Middle 90% across settings | Spread across histories |
|---|---:|---:|---:|
| Good sensor, separate | 14.59 | 5.32 to 26.94 | 0.72 |
| Good sensor, shared | 13.59 | 3.64 to 25.73 | 0.78 |
| Gambling | 12.57 | 3.91 to 25.65 | 0.87 |
| Poor sensor, separate | 9.34 | 0.50 to 23.34 | 1.01 |
| Poor sensor, shared | 5.94 | −8.67 to 17.99 | 1.25 |
| Always Normal | 6.36 | −21.49 to 24.87 | 2.27 |

Gambling beats Always Normal in 97.5% of settings and beats either poor sensor in all settings. Good sensing wins against gambling in 98.5% with separate errors and 76.5% with shared errors. The hide rate lies within a factor of three of the rate at which good times end in 84.5%. The 90% decision rule describes this synthetic sample. The ranges are descriptive, not confidence intervals.

**What correlation means.** At each reading, probability ρ selects a common reading. Otherwise cells read independently. With marginal error probability p, the chance two cells both err is ρp + (1 − ρ)p². For 0 < p < 1 the error correlation is ρ. When p is zero or one, the slider still sets how often readings are common, but correlation is undefined.

Each reading resets the entire population mix. Its log growth contribution runs through any delay up to the next decision. Whole stretches shorter than the delay carry forward the last state. Expected log growth therefore equals (1 − ρ)S + ρC, where S and C are the fully separate and common scores. Solving for equality with gambling G gives ρ = (S − G)/(S − C). We count strict interior crossings only. Always Normal does not enter this comparison.

At 5% error, 44 settings reversed, with a median crossing of 71.5% among those 44. The corresponding median losses relative to the same sensor with zero errors were 0.069 and 1.243 doublings per day across all settings. At error rates of 0.1%, 1%, 5%, 10% and 25%, the counts were 0, 3, 44, 149 and 191. The [follow-up script](../bench/repeated.mjs) exports every test score, spread and crossing. The older analyses below use different designs.

## Earlier design

**Draws.** 200 parameter sets, seed 20261225, each value drawn evenly from its range:

| Quantity | Range |
|---|---|
| Average length of good times | 5 to 60 h |
| Average length of the drug | 0.5 to 12 h |
| Normal growth, good times | 0.3 to 1.0 per hour |
| Normal growth, under the drug | -4 to -0.5 per hour |
| Persister growth, good times | 0 to 0.3 per hour |
| Persister growth, under the drug | -0.2 to 0 per hour |
| How much faster persisters wake than normals hide | 1 to 10 times |

**Scoring.** Each set gets two random histories of 9000 hours. The switching rate is tuned on the first by trying 121 rates from 0.00001 to 3 per hour. Every strategy is then scored on the second. Stretches starting before hour 900 are excluded in full to reduce the initial mix’s influence. For a sorted sample of size n the reported quantile at fraction f uses zero-based index floor(n × f), including the upper middle value for the median.

**Strategies.**
1. **Gambling** at the tuned rate.
2. **Never persist.**
3. **A good sensor:** reacts after 0.5 hours, wrong 5% of the time, costs 0.02 per hour of growth.
4. **A poor sensor:** reacts after 4 hours, wrong 25% of the time, costs 0.05 per hour.

Each sensor is scored twice: once with every cell making its own mistakes, and once with all cells making the same mistake together.

**Verdicts.** A comparison "holds" at 90% of sets or more, is "against" at 10% or less, and is otherwise uncertain.

## History

These comparisons are exploratory. The [first run](../results/study-first-run.json) was seen before the changes below.

1. In the first run all cells misread the environment together. We kept shared mistakes and added separate mistakes as the main case. These are idealized extremes.
2. In the first run the gambling rate was tuned and scored on the same history, which favoured gambling. It is now scored on a new one.
3. In the first run the 900-hour start-up was left out for only one strategy. It is now left out for all of them.
4. The search for the best rate used to stop at 0.001 per hour. It now goes down to 0.00001. In 12 sets it still ends there, so the search cannot resolve an interior optimum in those sets.

| First run, shared mistakes only | Share of sets |
|---|---|
| Gambling beats never persisting | 96.5% (holds) |
| The good sensor beats gambling | 70% (uncertain) |
| Gambling beats the poor sensor | 100% (holds) |
| Best rate within three times of how often good times end | 62% (uncertain) |

## Earlier single-history results

| Second run | Share of sets |
|---|---|
| Gambling beats never persisting | 94% (holds) |
| The good sensor beats gambling, separate mistakes | 98% (holds) |
| The good sensor beats gambling, shared mistakes | 79.5% (uncertain) |
| Gambling beats the poor sensor, separate mistakes | 100% (holds) |
| Gambling beats the poor sensor, shared mistakes | 100% (holds) |
| Best rate within three times of how often good times end | 62.5% (uncertain) |

| Doublings per day | Median | Middle 90% of sets |
|---|---|---|
| Good sensor, separate mistakes | 14.7 | 5.5 to 27.0 |
| Good sensor, shared mistakes | 13.7 | 3.5 to 25.9 |
| Gambling | 12.5 | 3.2 to 25.3 |
| Poor sensor, separate mistakes | 10.0 | 0.3 to 23.3 |
| Never persist | 6.3 | -23.8 to 25.0 |
| Poor sensor, shared mistakes | 6.1 | -8.6 to 18.2 |

With shared mistakes, the good sensor won in 83.7% of the 49 sets where good times lasted under 20 hours on average, and 67.1% of the 76 where they lasted 40 hours or more. That fits Kussell and Leibler's result that random switching gains on sensing when the environment changes rarely. We looked at this split after the run.

## Do mistakes ever help?

In the [paired replay](../results/mistakes.json), a 5% error rate beat perfect reading in just 1 of 200 sets for separate errors and in none for shared errors. The median cost was **0.068 doublings per day for separate mistakes and 1.266 for shared mistakes**. Each loss subtracts that row’s score from the same sensor’s zero-error score. Delay and running cost stay fixed.

The original export applied five-significant-digit rounding to the entire JSON document, changing the stored seed and thus the replay histories. We now save full precision. The study and replay both use the test seed 20261225 + 1000000 + row index. The replay checks both good-sensor scores against all 200 rows before writing results. A regression test separately pins the seed, verifies each pair and checks the summary. The study’s win shares were computed before serialization and did not change.

## Where sharing mistakes changes the winner

After reviewing the study we grouped its settings by mean duration of good times and reused the replay at each error level. For each setting we counted a flip only when the separate sensor scored strictly above the held-out gamble and the shared sensor scored strictly below it. Always Normal is outside this comparison. No new tuning takes place. The map groups settings into left-inclusive, right-exclusive intervals, including the maximum in the last interval.

| Error | 0.1% | 1% | 5% | 10% | 25% |
|---|---:|---:|---:|---:|---:|
| Flips out of 200 | 0 | 4 | 37 | 144 | 189 |

At 5% error we saw 5 flips in 49 settings below 20 hours and 17 in 38 settings from 50 through 60 hours. The groups also vary in other inputs. This descriptive split does not establish a timing effect. The same simulated histories recur across columns, so the columns are paired. See [counts and group sizes](../results/flips.json).

## Connection to observation

Balaban et al. (2004, [doi:10.1126/science.1099390](https://doi.org/10.1126/science.1099390)) describe a persistent minority surviving as the bulk population declines. For a qualitative check we inspect the longest drug band in the baseline plot. The log population falls more steeply at the beginning than at the end, and the persister share rises. This consistency is expected from the model assumptions. It does not validate the illustrative rates or the hypothetical error mechanism against measurements.
