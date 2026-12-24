# Disclosures

**AI assistance.** Claude (Anthropic) and OpenAI Codex wrote the code, tests and text in this repository. Claude chose the idea, wrote the population model (`src/model.js`), its tests, the uncertainty study and all the prose, and reviewed and tested the page. Codex built the page from Claude's written specification (`SPEC.md`, kept outside this repository).

**AI in the product.** None. The page is a population simulation. It uses no trained model and no outside service.

**Earlier work.** None. Everything here was written for BioDiscovery 2026, starting on 25 December 2026.

**Libraries.** None. The page has no third-party packages; the tests use Node's built-in test runner.

**The model.** Written from scratch in JavaScript from textbook population dynamics. The framing, the long-run growth-rate measure and the expectation that the best switching rate tracks the environment's own rate come from Kussell & Leibler (2005) and Thattai & van Oudenaarden (2004), both cited on the page. No code was taken from any source.

**Numbers.** The default growth and switching rates are illustrative, chosen so the trade-off is visible on one screen. They are **not** measured values from any experiment, and the page says so.

**Data.** None. No organism, patient, participant or dataset was involved. Every number in `results/` comes from this simulation.

**Licence.** MIT, see `LICENSE`.
