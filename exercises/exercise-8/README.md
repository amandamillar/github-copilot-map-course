# Exercise 8 — Subagents & Custom Agents

> **Session:** Subagents & Custom Agents · **Difficulty:** 🔴 Advanced · **Time:** ~45 min

## Goal
Build **custom agents** that encapsulate a role, wire them together with an
**orchestrator**, and watch the full pipeline run from a single prompt.

You'll work through four progressive parts — each one has a clear deliverable
so you always know when you're done with that step.

## What you'll work on
- `.github/agents/code-reviewer.agent.md` — security-review agent
- `.github/agents/test-writer.agent.md` — test-generation agent
- `.github/agents/orchestrator.agent.md` — orchestrator that chains both
- `starter/review-target.ts` — seeded with **OWASP-flavoured** issues (hard-coded
  secret, SQL injection, `eval`, weak hashing, missing validation, secret-leaking
  logs). **Don't fix it by hand** — your agents do the work.

The agent definitions live at the **repository root**, not inside `starter/`,
so VS Code can discover them while the whole course repository is open.
They are deliberately unfinished: defining their behaviour is your exercise.

## What you run versus what the check runs

You **do run real Copilot agents** in this exercise, using VS Code Chat:

1. Run the code reviewer to produce findings.
2. Run the test writer to produce tests for the intended safe behaviour.
3. Run the orchestrator and observe it delegate those two tasks in sequence.

This is a review-and-test-generation pipeline, not a supplied application or
an automatic repair script. Tests for safe behaviour may fail against the
deliberately unsafe target; review that output rather than assuming a test
failure means the agents never ran.

By contrast, `npm run check:exercise -- 8` and the GitHub Actions job only read
the three agent files. They validate frontmatter with non-empty names and
descriptions, role/instruction text, and the absence of TODOs. **They do not
start Copilot, invoke an agent, run generated tests, or observe delegation.**
A green check is therefore only the automated half of completion.

Keep the course repository root open in VS Code. Use **Chat: Open
Customizations → Agents** to confirm the definitions are discovered, and
select the relevant agent in the Chat dropdown when you run it. If an agent
is missing, check its `.agent.md` filename, repository-root location, and any
frontmatter errors before continuing.

---

## Part 1 — Define & run the code reviewer (~10 min)

1. Open `.github/agents/code-reviewer.agent.md` at the repository root and replace all TODOs:
   - Give it a clear **role** (security review, OWASP Top 10 focus)
   - Specify **severity ratings** (Critical / High / Medium / Low)
   - Define an **output format** (e.g. a ranked findings list)
2. Select `code-reviewer` from the VS Code Chat agent dropdown and run it
   against `exercises/exercise-8/starter/review-target.ts`.
3. Read the output — does it catch all six issues? If not, tighten the prompt.

✅ **Done when:** the agent produces a ranked findings list with no TODO markers left in the file.

---

## Part 2 — Define & run the test writer (~10 min)

1. Open `.github/agents/test-writer.agent.md` and replace all TODOs:
   - Define the **role** (write thorough unit tests)
   - Specify the **test framework** (Node `node:test` + `assert`)
   - Set **coverage expectations** (happy path, error path, edge cases)
2. Select `test-writer` in the Chat agent dropdown and attach
   `exercises/exercise-8/starter/review-target.ts` and the reviewer's findings.
   Ask for tests for the *safe* versions of the functions, including the exact
   command and working directory needed to run them.
3. Review and run the generated tests — are the edge cases covered? Distinguish
   failures exposing the seeded unsafe behaviour from test setup errors.

✅ **Done when:** the agent produces runnable tests and no TODO markers remain.

---

## Part 3 — Build the orchestrator (~15 min)

1. Open `.github/agents/orchestrator.agent.md` and replace all TODOs:
   - Role: coordinate `code-reviewer` then `test-writer` in sequence
   - Instructions: review first → pass findings to the test-writer → summarise both outputs
2. Think about what context the orchestrator needs to pass between agents.
3. Select `orchestrator` in the Chat agent dropdown and attach
   `exercises/exercise-8/starter/review-target.ts`. For example:

   > Use the code-reviewer subagent to review the attached file. Pass its
   > findings to the test-writer subagent to generate tests for the intended
   > safe behaviour. Run the two subagents in that order and summarise both
   > outputs. Actually delegate the work; do not just describe a pipeline.

4. Inspect the Chat tool activity: confirm the reviewer was invoked first and
   the test writer received its findings. A response merely claiming to have
   delegated is not enough.

✅ **Done when:** a single orchestrator prompt triggers both agents in sequence.

---

## Part 4 — Run the full pipeline & reflect (~10 min)

1. Start a fresh chat with `orchestrator` selected and the target attached.
   Keep your completed agent definitions; do not reset your Git changes.
   Send one prompt, with no manual steering between the two delegated tasks.
2. Observe: how does it plan, delegate, and summarise?
3. Reflect: what did the multi-agent pipeline give you that a single chat prompt
   wouldn't?

✅ **Done when:** the pipeline completes end-to-end and you can answer the reflection question.

---

## Copilot features practised
- **Custom agents** (`.github/agents/*.agent.md`)
- **Subagents** — delegating scoped work to a specialist role
- **Orchestration** — chaining agents and passing context between them

## Recommended model
A 🔴 **Reasoning / Advanced** model for all three agents — orchestration and
security review both benefit from deeper reasoning.

## Tips (not answers)
- A custom agent is only as good as its brief — be explicit about role,
  constraints, and output format.
- Ask the reviewer to **rank by severity**; a flat list is harder to act on.
- The orchestrator needs to know what to pass from one agent to the next — think
  about that handoff when writing its instructions.
- Don't hand-fix `review-target.ts` — let the agents surface the issues.

## Definition of done
- All three `*.agent.md` files have real `name`/`description` and no `TODO` markers.
- You've observed the full orchestrated pipeline end-to-end at least once:
  actual reviewer delegation, its findings passed to the test writer, and a
  final summary of both outputs.
- You've reviewed and run the generated tests and can explain the reflection.

## Check and save your progress

From the repository root, run `npm run check:exercise -- 8`. This checks the
agent definitions only. The completion marker and badge use that automated
result; they are not proof that the agents ran. Complete the manual pipeline
steps above before marking the exercise done. Once both are done, stage your work with
`git add .github/agents exercises/exercise-8`, then follow
[the commit, pull, push, and Actions steps](../../README.md#progress-tracking).

---
Works identically in a **GitHub Codespace** or **locally in VS Code**.
