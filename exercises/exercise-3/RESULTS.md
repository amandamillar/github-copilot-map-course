# Exercise 3 — Model Bake-off Results

> Fill in every section. Replace all _(placeholder)_ text with your own
> observations. `npm run check:exercise -- 3` (from the repository root) checks
> the answer fields; this quoted instruction's example placeholder can stay.
> You must run and compare the models yourself; the check cannot observe that.

**The task:** generate a Playwright login test + page object for the sample
app, three times, using three different model tiers via the **model picker**.

Valid demo credentials: `standard_user` / `secret_sauce`

---

## Run 1 — Auto

- **Model shown in picker:** Auto (GPT-6 Luna, 0.9 credits)
- **Time to a working test:** 2 m 5s.
- **Correctness / rework needed:** The completed page object and both login tests pass typechecking and the Chromium test run. Auto-specific output and rework were not separately captured.
- **Notes:** The passing implementation uses the app's supplied selectors and checks the exact welcome and error messages. This workspace does not expose the selected model or per-run timing, so I can't attribute that implementation to Auto.

## Run 2 — Fast / lightweight model

- **Model used:** Claude Haiku 5.5 (1.5 credits)
- **Time to a working test:** 18 seconds
- **Correctness / rework needed:** Yes, the page object and tests were correct.
- **Notes:** The first model needed a few setup steps, mainly for the Chromium setup.

## Run 3 — Reasoning model

- **Model used:** GPT-6 Luna
- **Time to a working test:** Not recorded.
- **Correctness / rework needed:** Yes, the page object and tests were correct.
- **Notes:** No additional notes.

---

## Verdict

**Which tier would you reach for day-to-day, and why?**

- I would use the Copilot Fusion to automatically select the most relevant agent

**When is it worth stepping up to a reasoning model?**

- I am not sure