# The study: rules, history and results

**Question.** The defaults on the page are one guess. If the growth rates and the timing of the environment were different, would the same strategy still win?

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

**Scoring.** Each set gets two random histories of 9000 hours. The switching rate is tuned on the first by trying 121 rates from 0.00001 to 3 per hour. Every strategy is then scored on the second. The first 900 hours are left out, so the starting mix does not count.

**Strategies.**
1. **Gambling** at the tuned rate.
2. **Never persist.**
3. **A good sensor:** reacts after 0.5 hours, wrong 5% of the time, costs 0.02 per hour of growth.
4. **A poor sensor:** reacts after 4 hours, wrong 25% of the time, costs 0.05 per hour.

Each sensor is scored twice: once with every cell making its own mistakes, and once with all cells making the same mistake together.

**Verdicts.** A comparison "holds" at 90% of sets or more, is "against" at 10% or less, and is otherwise uncertain.

## History

The ranges, sensors and verdict rule were set before the first full run, and have not changed. A 4-draw trial was looked at first, to check that the code ran. **We had seen the first run's results before making the changes below.**

1. In the first run all cells misread the environment together. Real cells each do their own sensing, so we made separate mistakes the main case and kept shared mistakes as a second one.
2. In the first run the gambling rate was tuned and scored on the same history, which favoured gambling. It is now scored on a new one.
3. In the first run the 900-hour start-up was left out for only one strategy. It is now left out for all of them.
4. The search for the best rate used to stop at 0.001 per hour. It now goes down to 0.00001. In 12 sets it still ends there, which means hardly switching at all is best.

| First run, shared mistakes only | Share of sets |
|---|---|
| Gambling beats never persisting | 96.5% (holds) |
| The good sensor beats gambling | 70% (uncertain) |
| Gambling beats the poor sensor | 100% (holds) |
| Best rate within three times of how often good times end | 62% (uncertain) |

## Results

| Final run | Share of sets |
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

We first thought separate mistakes helped by leaving a few persisters ready. We tested that afterwards with `node bench/mistakes.mjs`, and it was wrong: a 5% error rate beat a perfect reading in only 1 of 200 sets. Separate mistakes are simply cheap. Their median cost was 0.07 doublings a day, against 1.22 for shared ones.
