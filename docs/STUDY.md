# The uncertainty study: rules and history

The pass marks in the project plan were fixed before anything was built. The ranges and claims below were fixed in `bench/study.mjs` before the full run, and the only run of the full study is the one reported.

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

Each set is run through one random environment sequence of 9000 hours, drawn from its own seed. The first 900 hours are not scored, so the starting mix of cell types does not count.

**Strategies.** (1) **Hedging**: the best constant switching rate, found by searching 30 rates from 0.001 to 3 per hour. (2) **Commit**: every cell stays Normal. (3) **A good sensor**: reacts in 0.5 h, misreads 5% of changes, costs 0.02 per hour of growth at all times. (4) **A poor sensor**: reacts in 4 h, misreads 25%, costs 0.05 per hour.

**Claims, each counted over the sets that stayed alive.**
- **A.** Hedging beats committing to Normal.
- **B.** The good sensor beats hedging.
- **C.** The poor sensor loses to hedging.
- **D.** The best switching rate is within a factor of three of the rate at which good times end.

A claim "holds" at 90% or more, is "against" at 10% or less, and anything between is reported as uncertain.
