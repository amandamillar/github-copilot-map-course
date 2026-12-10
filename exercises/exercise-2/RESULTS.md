# Exercise 2 — Prompting Results

> Fill in every section below. Replace all _(placeholder)_ text with your own
> observations. `npm run check:exercise -- 2` (from the repository root) checks
> the answer fields; this quoted instruction's example placeholder can stay.

## Attempt 1 — Minimal prompt

**The prompt/comment I used:**

Parse the CSV and filter rows where the specified column matches the given value = "failed"

**What Copilot produced (summary):**

Copilot produced a basic implementation that split the CSV into lines, trimmed
the lines and fields, built rows from the headers, and filtered on the
requested value. It worked for the ordinary example but did not initially
handle every edge case specified in the exercise.

**Problems / gaps:**

The minimal prompt did not clearly require unknown-column handling or trimming
of the `column` and `value` arguments, so the first implementation needed
those details added before it fully matched the shared requirements.

---

## Attempt 2 — Added specifics

**The prompt/comment I used:**

* Parse raw CSV text using simple comma-separated syntax and return rows that
 * match an exact column value.
 *
 * - Use the first non-empty line as the header row.
 * - Trim whitespace from headers and fields.
 * - Skip empty lines.
 * - Match the trimmed column name to the trimmed comparison value exactly.
 * - Fill missing fields with an empty string and ignore extra fields.
 * - Return an empty array for empty input or an unknown column.
 */

**What changed compared to Attempt 1:**

The prompt explicitly described the header, whitespace, blank-line, missing-
field, extra-field, unknown-column, and exact-match behavior. This produced a
more complete implementation and made the known edge cases visible in the
function.

---

## Attempt 3 — Full signature, types & examples

**The prompt/JSDoc I used:**

Implement filterCsvAttempt3 using only simple comma-separated CSV syntax.
 * - Treat the first non-empty line as the header row; trim whitespace from
 *   headers and fields.
 * - Return a CsvRow[] where each row is keyed by its trimmed header name.
 * - Skip empty lines.
 * - Match the value exactly and use the trimmed value as the comparison value.
 * - Fill missing fields with an empty string.
 * - Ignore extra fields beyond the header count.
 * - Return [] for empty input or for an unknown column.

**What changed compared to Attempt 2:**

The third attempt added a complete JSDoc contract with parameter and return
types plus a concrete example. It clarified the output shape and expected
unknown-column behavior, making the implementation easier to understand and
confirm.

---

## Reflection

**Which attempt produced the best code, and why?**

Attempt 3 produced the best code because its full JSDoc and concrete example
made the input, output, and edge cases explicit. Its behavior matched the
requirements while remaining easy to review.

**One thing I'll do differently when prompting Copilot from now on:**

I will include concrete inputs and outputs, named edge cases, and the exact
required return shape instead of relying on a short description alone.
