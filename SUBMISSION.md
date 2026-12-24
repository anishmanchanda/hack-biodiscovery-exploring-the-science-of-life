# Submission text

## Project title
Hedge Your Bets

## Short description
Some microbes keep a few cells permanently in a slow, drug-surviving state. It looks wasteful. This simulation shows when that gamble beats growing flat out, and when it beats sensing the environment instead.

## Links
- Project link: [[DEMO]]
- Code: [[REPO]]
- Video: [[VIDEO]]

## Project description

**Inspiration.** A bacterial population treated with antibiotics can be almost wiped out and still come back, because a small fraction of cells were in a dormant, drug-tolerant state before the drug arrived (Balaban et al. 2004). Those cells pay for it: they barely grow. Why would evolution keep them? The answer is that a population's long-run success is the average of the *logarithm* of its growth, so the rare disaster matters more than the typical good day.

**Scientific background.** In a fluctuating environment, a population that spreads itself across phenotypes can out-grow one that commits, even though the hedging cells are never the fastest at any moment (Kussell & Leibler 2005; Thattai & van Oudenaarden 2004). The theory also predicts that the best random switching rate should track the rate at which the environment itself changes. Measured switching has been seen in *E. coli* (Balaban et al. 2004) and engineered yeast (Acar et al. 2008).

**Methodology.** We simulate a population of two phenotypes, Normal and Persister, through an environment that flips at random between good times and a drug. Within each environment the population follows a linear system that we solve exactly with a matrix exponential, so there is no time-step error; the simulation steps from one environment change to the next. Every strategy is scored in one unit, long-run doublings per day. The page finds the best switching rate by search, and compares it against committing and against a sensor with an adjustable delay, error rate and running cost.

We set pass marks before writing the model, including that the simulation must agree with an independent calculation. It agrees with an exact eigenvalue and a plain Euler integration to four decimal places. We then repeated the whole comparison over 200 random parameter sets, with the ranges and questions fixed before the run.

**Findings.**

@@FINDINGS@@

**Honesty about limits.** The default numbers are illustrative, not measured. There are only two phenotypes, no evolution of the switching rate, no crowding and no resistance. This is a model of an idea, not of a treatment.

## Project materials
- The interactive simulation: [[DEMO]]
- Code, tests and saved results: [[REPO]]
- Study rules and ranges, fixed before the run: `docs/STUDY.md`
- Screenshots: `docs/top.jpg`, `docs/rate.jpg`, `docs/sense.jpg`, `docs/mobile.jpg`

## Sources
1. Balaban NQ, Merrin J, Chait R, Kowalik L, Leibler S (2004). Bacterial persistence as a phenotypic switch. Science 305:1622-1625. doi:10.1126/science.1099390
2. Kussell E, Leibler S (2005). Phenotypic diversity, population growth, and information in fluctuating environments. Science 309:2075-2078. doi:10.1126/science.1114383
3. Thattai M, van Oudenaarden A (2004). Stochastic gene expression in fluctuating environments. Genetics 167:523-530. doi:10.1534/genetics.167.1.523
4. Acar M, Mettetal JT, van Oudenaarden A (2008). Stochastic switching as a survival strategy in fluctuating environments. Nature Genetics 40:471-475. doi:10.1038/ng.110

## AI disclosure
Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. Claude chose the idea, wrote the model, the tests, the study and the prose; Codex built the page from Claude's specification. The page itself contains no AI. Work began on 25 December 2026. Full detail in DISCLOSURES.md.

## Video script (about 90 seconds)
1. **0:00** On the page at the default settings. "This is a population of microbes. The green band is good times; the dark marks are a drug arriving, at random."
2. **0:15** Point at the deep notches in the population curve. "Every time the drug hits, almost everyone dies. The population survives on the few cells that were already dormant."
3. **0:30** Drag the switching rate to zero. "No gamblers: the population crashes." Drag it high. "Everyone hiding: it never grows."
4. **0:45** Scroll to the best rate. "In between there is a peak, and it sits close to how often the environment changes, which is what the theory predicts."
5. **1:00** Scroll to the sensor. Set delay to 0.5 h. "A quick, cheap sensor beats blind gambling." Drag delay to 4 h. "A slow one loses to it."
6. **1:15** Scroll to the uncertainty section. "@@SAY@@"
7. **1:30** "The numbers here are illustrative, not measured. What is real is the shape of the trade-off."
