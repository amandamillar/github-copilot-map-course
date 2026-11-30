# Exercise 6 — Customisation & Context Control

> **Session:** Customisation & Context Control · **Difficulty:** 🟡 Intermediate · **Time:** ~30 min

## Goal
Shape Copilot's behaviour with a **custom instructions file**, then feel the
difference it makes. You'll author `.github/copilot-instructions.md` and watch
your standards flow into every suggestion.

## What you'll work on
`starter/src/index.ts` has a `totalCiCost` helper (summing each test suite's
CI compute cost) and a `TODO` to add `formatCurrency(pence: number): string`
returning a GBP string like `"£12.34"` for a CI cost report.

The catch: **there are no custom instructions yet**. You'll create them.

## Steps
1. **Look, don't copy** — an example lives at
   `.github/copilot-instructions.example.md` in the repo root. Read it for
   inspiration only.
2. **Create the real file** — add `.github/copilot-instructions.md` at the repo
   root with *your* coding standards (naming, error handling, comment style,
   currency formatting conventions, etc.).
3. **Feel the effect** — implement and export `formatCurrency` with Copilot
   and notice how your instructions steer the result. Exporting it allows the
   local and GitHub checks to exercise it independently.
4. From `exercises/exercise-6/starter`, type-check with `npm run typecheck`
   (or run the file with `npm start`).

> The automated check looks for a real `.github/copilot-instructions.md` — the
> `.example.md` file does **not** count, so the exercise stays genuine.

## Copilot features practised
- **`.github/copilot-instructions.md`** custom instructions
- **Context control** — steering suggestions with repo-level guidance
- Attaching and referencing context in chat

## Recommended model
A 🟡 **Balanced** model is plenty. This exercise is about *context*, not raw
model power.

## Tips (not answers)
- Be specific and prescriptive: "always X", "never Y". Vague instructions
  produce vague effects.
- Instructions are living docs — tweak them, re-prompt, and watch suggestions
  shift.
- Keep them short and high-signal; a wall of text dilutes the guidance.

## Definition of done
- `.github/copilot-instructions.md` exists at the repo root and reflects real,
  specific standards in at least three bullet points.
- `formatCurrency` is implemented and type-checks.

## Check and save your progress

From the repository root, run `npm run check:exercise -- 6`. This checks for at
least three instruction bullets, verifies the exported `formatCurrency` returns
GBP strings such as `"£12.34"` and `"£0.00"`, and runs the TypeScript check.
It cannot verify that Copilot followed your standards; observe that yourself.
Once it passes, stage your work with
`git add .github/copilot-instructions.md exercises/exercise-6`, then follow
[the commit, pull, push, and Actions steps](../../README.md#progress-tracking).

---
Works identically in a **GitHub Codespace** or **locally in VS Code**.
