# Exercise 3 — Choosing the Right Model

> **Session:** Choosing the Right Model · **Difficulty:** 🟢 Beginner · **Time:** ~30 min

## Goal
Run the **same task** through **different Copilot model tiers** and see the
trade-offs for yourself: speed vs. depth vs. cost. You'll do a small
**Playwright "bake-off"** and record which model you'd choose and why.

This is the heart of the **MAP** idea — **M**odel · **A**pproach · **P**rompt —
picking the right model is a skill, not a default.

## The task (same for every model)
Complete a Playwright page object and two end-to-end tests for the sign-in
page of **Kainos Shop** — a small fictional shop app used across this course
(you'll audit its product page for accessibility in Exercise 5).

> **Kainos Shop is not one shared codebase.** Each exercise ships its own
> self-contained copy of the app, so this exercise and Exercise 5 run
> completely independently — see "Running this exercise" below for the exact
> commands for *this* copy.

- `starter/pages/LoginPage.ts` — fill in `goto`, `login`, `welcomeMessage`,
  `errorMessage`.
- `starter/tests/login.spec.ts` — implement the "valid login" and "invalid
  login" tests.

The app under test is served locally (`starter/server.mjs`) — valid credentials
are `standard_user` / `secret_sauce`.

## Model tiers to compare
Run the task **three times**, once per run, resetting the files each time —
matching the deck's bake-off:

| Run | Tier | When it shines |
|-----|------|----------------|
| 1 | **Auto** | Let Copilot choose; everyday flow and routine scaffolding |
| 2 | 🟢 **Fast / lightweight** | Low latency, high volume: boilerplate, page-object methods |
| 3 | 🔴 **Reasoning / deep** | Test strategy, hard root-causes, tricky debugging |

> There's also a 🟡 **Balanced** workhorse tier (Sonnet / GPT-4-class) you'll
> often land on day-to-day. Model names change over time — match the *tier*,
> not a specific name. Your Copilot model picker groups them by
> speed/capability.

## Steps
1. Open `starter/` and read `RESULTS.md`.
2. **Run 1 — Auto.** Complete the page object + tests. Note time, quality, and
   how much you had to correct it.
3. Reset the files. **Run 2 — a Fast/lightweight model.**
4. Reset the files. **Run 3 — a Reasoning model.**
5. Fill in `RESULTS.md` with each run and a final **verdict** (which tier you'd
   reach for day-to-day, and when it's worth stepping up).

## Running this exercise
This exercise's copy of Kainos Shop is entirely self-contained under
`exercises/exercise-3/starter/`. To run it locally:
```
npm install --workspace=exercises/exercise-3/starter
npm run test:install --workspace=exercises/exercise-3/starter
npm test --workspace=exercises/exercise-3/starter
```
Playwright starts `server.mjs` for you automatically (via the `webServer`
config) — you don't need to run it separately.

## Copilot features practised
- The **model picker** and understanding tiers
- Judging **cost/speed/quality** trade-offs
- Driving a real test framework (Playwright) with Copilot

## Tips (not answers)
- Time each run. The fast model is often "good enough" — the point is to feel
  *when* it isn't.
- Give every model the **same prompt** so the comparison is fair.
- More capable ≠ always better: note when a reasoning model was overkill.

## Definition of done
- `LoginPage.ts` and `login.spec.ts` are implemented and the tests pass.
- Both login tests run; neither is skipped or left pending.
- `RESULTS.md` records all three runs and a final verdict — **no
  unanswered placeholders left**.

## Check and save your progress

After installing Chromium as above, run `npm run check:exercise -- 3` from the
repository root. This runs both login tests, rejects skipped tests, checks the
page object independently, and checks that the comparison fields are filled
in. The example placeholder in the quoted `RESULTS.md` instructions can stay.
The check does not verify which models you used or judge the comparison:
complete the three runs and reflection yourself.
Once it passes, stage your work with
`git add exercises/exercise-3`, then follow
[the commit, pull, push, and Actions steps](../../README.md#progress-tracking).

---
Both entry paths work; GitHub Actions runs the same exercise check.
