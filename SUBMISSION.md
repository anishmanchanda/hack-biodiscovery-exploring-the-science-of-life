# Submission text

## Project title
Hedge Your Bets

## Short description
A cell that cannot predict the future can still prepare for it. Simulate bacteria facing a drug at random, and see when it pays to gamble, when to sense, and why it matters whether cells make mistakes alone or together.

## Links
- Project link: [[DEMO]]
- Code: [[REPO]]
- Video: [[VIDEO]]

## Project description

**Inspiration.** When an antibiotic hits a bacterial population, a few slow-growing persister cells can survive it, even though they are not resistant mutants [1]. Keeping them costs growth. When is that worth it?

**Scientific background.** A mixed population can outgrow a uniform one when the environment keeps changing [3], and yeast experiments found that fast switchers win when it changes fast and slow switchers win when it changes rarely [4]. Kussell and Leibler [2] already showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Rivoire and Leibler [5] showed that information can be worth more when chance acts on each individual separately than when everyone shares the same signal. We claim no new theory. We put these ideas in one simulation that anyone can try, and test how often each comparison survives different growth rates and timings.

**Method.** The model follows Normal and Persister cells through an environment that flips at random between good times and a drug. Each stretch has an exact solution, so there is no time-step error. Every strategy is scored in long-run doublings per day. We set pass marks before writing code. In 30 random settings the simulation matched a separately computed theoretical value almost exactly.

**Findings.** We scored every strategy on 200 random sets of growth rates and environment timings.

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

**Limits.** The default rates are illustrative, not measured. Nothing evolves, the population is endless, and this is not advice about antibiotics. We reran the study after seeing that our first version assumed all cells err together. Both sets of results are in the repository.

## Project materials
- Interactive simulation: [[DEMO]]
- Code, tests and results: [[REPO]]
- Study rules and history: docs/STUDY.md
- Screenshots: docs/top.jpg, docs/sense.jpg, docs/study.jpg, docs/mobile.jpg

## Sources
1. Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire O, Leibler S (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

## AI disclosure
Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. The page itself uses no AI. Everything was made for this event, starting on 25 December 2026. See DISCLOSURES.md.

## Video script (about 90 seconds)
1. **0:00** Open the page. Say: "These bacteria grow fast in good times. The dark bars are a drug, arriving at random."
2. **0:12** Point at a notch in the green area. Say: "Each time, most normal cells die. The striped cells are persisters. They barely grow, but they survive."
3. **0:25** Scroll to the curve. Say: "How often should a cell switch, if it can't see what's coming? Too rarely and few are ready. Too often and growth is wasted. The best rate is in between."
4. **0:42** Scroll to "Sense it instead?" Say: "Or cells could detect the drug. This sensor is wrong 5% of the time, and it still wins."
5. **0:54** Tick "All cells make the same mistake together" and read out the sensor's new score. Say: "Same sensor, same error rate, but now it scores lower. When cells err separately, the right ones outgrow the wrong ones. When they err together, the whole population pays."
6. **1:10** Scroll to "How sure is this?" Say: "Across 200 random settings, the good sensor beat gambling 98% of the time with separate mistakes, and about 80% with shared ones."
7. **1:24** Say: "It's a simple model, not a real infection. But it shows that being wrong together is worse than being wrong alone."
