# Disclosures

**AI assistance.** Claude (Anthropic) and OpenAI Codex wrote the code, tests and text in this repository. Claude chose the idea, wrote the model, tests, study and text, and reviewed and tested the page. Codex built the page's layout, charts and drawing from Claude's written specification.

**AI in the product.** None. The page is a population simulation. It uses no trained model and no outside service.

**Earlier work.** None. Everything here was written for BioDiscovery 2026, starting on 25 December 2026.

**Libraries.** None. The page has no third-party packages; the tests use Node's built-in test runner.

**The model.** Written from scratch in JavaScript from textbook population dynamics. The approach and the expected link between switching and environment rates come from Kussell & Leibler (2005) and Thattai & van Oudenaarden (2004), both cited on the page. No code was taken from any source.

**Numbers.** The default growth and switching rates are illustrative, chosen so the trade-off is visible on one screen. They are **not** measured values from any experiment, and the page says so.

**Data.** None. No organism, patient, participant or dataset was involved. Every number in `results/` comes from this simulation.

**Licence.** MIT, see `LICENSE`.

## Fix round

Codex corrected study serialization, replayed the scores, added paired reversal counts, updated the worker and page, and prepared a captioned video using simulated results. The map is a post hoc analysis. The literature comparison is qualitative. There was no student trial.

The app and automated suite remain dependency-free. Local production and preview tools included jsdom, @napi-rs/canvas, FFmpeg and ImageMagick. Playwright and Chrome were attempted for preview. No browser automation library ships in the page.

## Repeated-history follow-up

OpenAI Codex revised the population chart, added a common-reading probability and independent searches for the two switching rates, ran the repeated-history study, refreshed the video, and prepared portable copies. These changes followed review of earlier results. The original studies remain in the archive. No external measurements were available for calibration and no learner trial was conducted. Headless Chrome could not launch in this workspace. Local interaction checks used jsdom, a canvas implementation and a Node worker.
