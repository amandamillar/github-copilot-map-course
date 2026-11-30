# Exercise 4 — Copilot in Your Daily Workflow

> **Session:** Copilot in Your Daily Workflow · **Difficulty:** 🟡 Intermediate · **Time:** ~40 min

## Goal
Practise the **red → green → refactor → document** loop with Copilot as your
pair. You'll add one operation to a small Test Case API **test-first**, using
slash commands at each stage.

## What you'll work on
`starter/src/api.ts` is an in-memory `TestRunApi` with `registerTestCase`,
`listTestCases`, and `getTestCase` already implemented and tested. Your job is
to add **`markTestCasePassed(id)`** — mark a test case as passed — the TDD way.

## The workflow (do it in this order)
1. **Red** — in `tests/api.test.ts`, use Copilot Chat **`/tests`** to generate
   separate tests for `markTestCasePassed` (existing id → `passed` becomes
   `true`; unknown id → your chosen behaviour). Keep the existing tests, then
   run the new ones and watch them **fail**.
2. **Green** — implement `markTestCasePassed` in `src/api.ts` with inline
   completions until the tests pass.
3. **Refactor** — select the method and use **`/fix`** to tidy it.
4. **Document** — use **`/doc`** to add a JSDoc block above the method.
5. **Script it** — ask Copilot to write `scripts/run-summary.ts`: a script that
   runs the test suite and prints a plain-English summary (total tests, passed,
   failed, any failures by name). Run it with `npm run summary`.

From `exercises/exercise-4/starter`, run tests with `npm test` and the summary
with `npm run summary`.

## Copilot features practised
- Slash commands **`/tests`**, **`/fix`**, **`/doc`**
- Test-driven development with an AI pair
- Iterating against a real test runner
- **Using Copilot to write automation scripts** — not just application code

## Recommended model
A 🟡 **Balanced** model suits this multi-step, everyday workflow. Reach for a
🔴 reasoning model only if you get stuck on a failing test.

## Tips (not answers)
- Write (or generate) the test **before** the implementation — let it fail
  first so you know it's real.
- Decide the unknown-id behaviour deliberately (throw `TestCaseNotFoundError`?) and
  assert it — don't leave it implicit. The check accepts throwing an error or
  returning no result (`undefined`/`null`) for an unknown id.
- `/doc` is great, but read what it writes; docs that lie are worse than none.
- For the summary script, tell Copilot: *"write a Node.js script using the
  `node:child_process` module that runs `npm test` in this directory, captures
  stdout, parses the `node:test` TAP output, and prints a summary."*
  Give it the exact output format you want.

## Common pitfalls
- Skipping the failing step. If you implement first and then write the test, you
  can't be sure the test is actually testing anything.
- Letting `/doc` write a comment that just restates the method name. Push back
  with: *"add what the caller should do if the id does not exist."*

## Definition of done
- `markTestCasePassed` is implemented and documented (has a `/** ... */` block).
- The `it.todo` placeholder is replaced with real, passing tests.
- Keep the four existing tests and add separate tests for existing and unknown
  ids: at least six tests pass, with no skipped or `todo`/pending tests.
- `scripts/run-summary.ts` exists and `npm run summary` prints a human-readable
  result summary to stdout.

## Check and save your progress

From the repository root, run `npm run check:exercise -- 4`. This checks the
operation independently, its JSDoc, the learner tests, and summary counts.
It also runs the summary against a temporary copy containing an intentional
failing test, to check that failures are counted and named. Your exercise files
are not changed by that probe.
Once it passes, stage your work with `git add exercises/exercise-4`, then follow
[the commit, pull, push, and Actions steps](../../README.md#progress-tracking).
