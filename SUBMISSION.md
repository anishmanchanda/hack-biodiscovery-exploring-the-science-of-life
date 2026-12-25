# Submission text

## Project title
Hedge Your Bets

## Short description
A cell that cannot predict the future can still prepare for it. Simulate bacteria facing a drug at random, and see when it pays to gamble, when to sense, and why it matters whether cells make mistakes alone or together.

## Local materials
[Interactive demo](http://localhost:8000/) · [Source and setup](README.md) · [Captioned video](docs/demo.mp4)

These links are for local review. Public hosting and submission are pending.

## Project description

**Inspiration.** When an antibiotic hits a bacterial population, a few slow-growing persister cells can survive it, even though they are not resistant mutants [1]. Keeping them costs growth. When is that worth it?

**Scientific background.** A mixed population can outgrow a uniform one when the environment keeps changing [3], and yeast experiments found that fast switchers win when it changes fast and slow switchers win when it changes rarely [4]. Kussell and Leibler [2] already showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Rivoire and Leibler [5] showed that information can be worth more when chance acts on each individual separately than when everyone shares the same signal. We claim no new theory. We put these ideas in one simulation that anyone can try, and test how often each comparison survives different growth rates and timings.

**Method.** The model follows Normal and Persister cells through an environment that flips at random between good times and a drug. Each stretch has an exact solution, so there is no time-step error. Every strategy is scored in long-run doublings per day. In 30 repeating environments, the largest gap from a separately calculated eigenvalue was 3.49 × 10⁻⁹ doublings per day. The optimal switching rate tracked changes more closely for slow environments. The ratio was only 0.40 at 4 hours per environment.

**Findings.** We scored every strategy on 200 random sets of growth rates and environment timings.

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

**Limits.** The default rates are illustrative, not measured. Nothing evolves, the population is endless, and this is not advice about antibiotics. We reran the study after seeing that our first version assumed all cells err together. Both sets of results are in the repository.

## Supporting materials
[Model](src/model.js) · [Tests](test/) · [Results](results/) · [Study rules and history](docs/STUDY.md)

The study reports the upper middle observation as its median. All rates and results are simulated. The observed persistence described by Balaban et al. [1] motivates a qualitative comparison with the shape of the simulated population decline. No measured rates were fitted.

## Sources
1. Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire O, Leibler S (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

## AI disclosure
Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. The page itself uses no AI. Everything was made for this event, starting on 25 December 2026. See DISCLOSURES.md.

## Video guide

The [70-second silent walkthrough](docs/demo.mp4) uses the simulator’s own charts and rendered captions. It introduces the three strategies, follows the population through random changes, shows the search curve, compares both error models, then shows the reversal map and paired median losses. The rates are illustrative. No student outcomes are claimed.
