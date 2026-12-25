# Submission text

## Project title
Hedge Your Bets

## Short description
A cell that cannot predict the future can still prepare for it. Simulate bacteria facing a drug at random, and see when it pays to gamble, when to sense, and why it matters whether cells make mistakes alone or together.

## Local materials
[Download the interactive HTML](docs/standalone.html) · [Source ZIP](docs/source.zip) · [Setup](README.md) · [Captioned video](docs/demo.mp4)

These links are for local review. Public hosting and submission are pending.

## Project description

**Inspiration.** When an antibiotic hits a bacterial population, a few slow-growing persister cells can survive it, even though they are not resistant mutants [1]. Keeping them costs growth. When is that worth it?

**Scientific background.** A mixed population can outgrow a uniform one when the environment keeps changing [3], and yeast experiments found that fast switchers win when it changes fast and slow switchers win when it changes rarely [4]. Kussell and Leibler [2] already showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Rivoire and Leibler [5] showed that information can be worth more when chance acts on each individual separately than when everyone shares the same signal. We claim no new theory. We put these ideas in one simulation that anyone can try, and test how often each comparison survives different growth rates and timings.

**Method.** The model follows Normal and Persister cells through an environment that flips at random between good times and a drug. Each stretch has an exact solution, so there is no time-step error. Every strategy is scored in long-run doublings per day. In 30 repeating environments, the largest gap from a separately calculated eigenvalue was 3.49 × 10⁻⁹ doublings per day. The optimal switching rate tracked changes more closely for slow environments. The ratio was only 0.40 at 4 hours per environment.

**Sharing a mistake.** Each reading is common to all cells with probability set by the slider. Otherwise each cell reads independently. This keeps the individual error rate fixed. In the opening scenario at 5% error, gambling overtakes sensing at about 37.1% shared readings. This example is a single simulated history.

**Findings.** We searched separately over both switching rates on one training history for each of 200 simulated settings. We then averaged each strategy’s score over five new histories per setting. Sensing beat gambling in 98.5% of settings with separate mistakes and 76.5% with shared mistakes. The second comparison fell below our 90% threshold.

The winner between sensing and gambling changed in 44 settings at 5% error. In that subset, the median crossing was 71.5% shared readings. Sharing increased the median loss against error-free sensing from 0.069 to 1.243 doublings per day. The typical range across five histories was 0.72 for separate mistakes and 0.78 for shared mistakes.

**Limits.** These are illustrative rates. We have no measured calibration or evidence of learner outcomes. Nothing evolves, the population is effectively infinite, and the simulation offers no treatment guidance. Only gambling is tuned. The comparison is exploratory. We inspected earlier runs before adding separate errors, independent rate tuning and repeated histories. The archive preserves those earlier results.

## Supporting materials
[Model](src/model.js) · [Tests](test/) · [Results](results/repeated.json) · [Study rules and history](docs/STUDY.md)

## Sources
1. Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire O, Leibler S (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

## AI disclosure
Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. The page itself uses no AI. Everything was made for this event, starting on 25 December 2026. See DISCLOSURES.md.

## Video guide

The [70-second silent walkthrough](docs/demo.mp4) uses the simulator’s own charts and rendered captions. It introduces the three strategies, follows the population through random changes, shows the search curve, compares both error models, then shows the reversal map and median losses. The rates are illustrative. No student outcomes are claimed.
