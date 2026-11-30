# Exercise 7 — Agent Mode & Skills

> **Session:** Agent Mode & Skills · **Difficulty:** 🔴 Advanced · **Time:** ~40 min

## Goal
Use **Agent Mode** to carry out a **multi-file change from a single prompt** —
scaffolding an endpoint, testing it, and documenting it — while you supervise
the plan and the diffs.

## What you'll work on
`starter/` is a tiny dependency-free REST API (`src/app.ts`) for managing test
cases:

- `GET /tests` · `POST /tests` · `GET /tests/:id`

Your task (see **`starter/TASK.md`**): add **`DELETE /tests/:id`** to retire a
test case, end-to-end.

## Steps
1. Open `starter/` and read `TASK.md` — it's the single source of truth for the
   agent prompt.
2. In **Agent Mode**, give one prompt that asks the agent to:
   - add the `DELETE /tests/:id` handler in `src/app.ts` (`204` on success,
     `404` when missing);
   - keep the existing tests and add separate tests for both delete scenarios
     in `tests/api.test.ts`;
   - document the operation in `openapi.yaml` (the `delete:` block);
   - run `npm test` and iterate until green.
3. **Review every step** — approve the plan, read each diff, don't rubber-stamp.
4. From `exercises/exercise-7/starter`, confirm `npm test` passes and the
   OpenAPI file documents the new route.

## Copilot features practised
- **Agent Mode** — autonomous, multi-step, multi-file edits
- Supervising an agent: plans, diffs, tool calls
- **Skills**/tools the agent uses to run tests and edit files

## Recommended model
A 🔴 **Reasoning / Advanced** model is the right call — the agent must plan
across several files and keep them consistent.

## Tips (not answers)
- Put the acceptance criteria in the prompt (status codes, files to touch,
  "run the tests"). Agents deliver what you *specify*.
- Let the agent run the tests itself and self-correct — that's the point of
  agent mode.
- Still your code: read the diff before accepting. You own what you merge.

## Definition of done
- `src/app.ts` handles `DELETE /tests/:id` (204 / 404).
- Keep the five existing tests and add separate delete-existing and
  delete-unknown tests: at least seven tests pass, with none skipped or pending.
- `openapi.yaml` documents the `delete:` operation under `/tests/{id}`.

## Check and save your progress

From the repository root, run `npm run check:exercise -- 7`. This independently
verifies that deletion returns 204 with no body, actually removes the case, and
returns a JSON error with 404 when missing. It also runs your tests, rejects
skipped/pending tests, and checks the OpenAPI delete operation has 204 and 404
responses. You still need to supervise the agent and review its changes.
Once it passes, stage your work with `git add exercises/exercise-7`, then follow
[the commit, pull, push, and Actions steps](../../README.md#progress-tracking).

---
Works identically in a **GitHub Codespace** or **locally in VS Code**.
