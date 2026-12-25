# Submission answers

## Project Title

Hedge Your Bets

## Project Description

**Inspiration.** When an antibiotic hits a bacterial population, a few slow-growing cells called persisters can survive it, even though they are not resistant mutants [1]. Keeping them around costs growth. When is that cost worth paying, and does it matter if cells that try to sense the danger all get it wrong together?

**Scientific background.** A mixed population can do better than a uniform one when the environment keeps changing [3], and yeast built to switch at different speeds did better when their speed suited the pace of change [4]. The theory here is not new. Kussell and Leibler [2] showed that random switching can beat sensing when the environment changes rarely, and that the best switching rates then mimic the environment. Rivoire and Leibler [5] showed that information can be worth more when chance acts on each individual separately than when everyone shares one signal. We put these ideas in one interactive simulation and test how often each comparison survives across settings.

**Methodology.** The model follows Normal and Persister cells through an environment that flips at random between good times and a drug. Each stretch has an exact solution. Strategies are scored in long-run doublings per day: never persist, gamble (switch at random), or sense (switch on a reading, with a delay, errors and a cost). A slider sets how often all cells get one common reading while each cell's error rate stays fixed. For the study we drew 200 simulated settings, tuned the gamble's two switching rates on one history, and averaged every strategy over five other histories.

**Findings.**
- With separate mistakes, a good sensor beat gambling in 98.5% of settings. With shared mistakes it did so in 76.5%, below our 90% mark for saying a result holds.
- At 5% error, the winner between sensing and gambling reversed in 44 of 200 settings. Among those, the median tipping point was 71.5% shared readings.
- The median loss against an error-free sensor rose from 0.069 doublings per day with separate mistakes to 1.243 with shared ones.
- In the example the page opens on (one history), sensing scores 19.03 with separate readings and 18.00 with shared ones, against 18.65 for gambling. They tie at about 37.1% shared.
- In 30 repeating environments, the simulation matched a separately computed growth rate to within 3.49 × 10⁻⁹ doublings per day.
- The best switching rate matches the environment's rate well for slow changes (ratio 0.94 at 200 hours per environment) but only loosely for fast ones (0.40 at 4 hours).

**Limits.** Default rates are illustrative, not measured, and all results come from the simulation with no external dataset. Gambling's rate was tuned while the sensor's settings were not. The model assumes one reading per environment change and a full population reset at each reading, and we did not test repeated readings or partial switching. The population is effectively infinite, nothing evolves, no learner trial was run, and this is not treatment advice.

**Study history.** The study was rerun after its first results were seen, to add separate as well as shared mistakes. Both sets of results are kept.

**Disclosures.**
- AI assistance: Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. Claude also chose the idea, wrote the model and study, and reviewed the page; Codex built the layout, charts and drawing.
- The product itself uses no AI model.
- No earlier code: everything was written for this event, starting on 25 December 2026.
- The narration in the demo video is a synthetic voice.

Solo entry by Anish Manchanda. Team name: Hedge Your Bets.

## Project Materials

- Demo video: https://www.youtube.com/watch?v=FH8srrQbnsw
- Slides: `deck.html` in the repository
- Prototype: the interactive simulation; run `./run.sh`, or download `docs/standalone.html` and open it
- Study method and results: `docs/STUDY.md` and `results/` in the repository
- Model and tests: `src/model.js` and `test/`

## Sources

1. Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110
5. Rivoire O, Leibler S (2011). The value of information for populations in varying environments. Journal of Statistical Physics 142:1124-1166. doi:10.1007/s10955-011-0166-2

No external datasets or third-party libraries were used.

## Project Link

https://github.com/anishmanchanda/hack-biodiscovery-exploring-the-science-of-life
