/**
 * Exercise 2 — Effective Prompting kata.
 *
 * The task is the SAME for all three attempts:
 *   Parse a CSV of test run results and return only the rows where a given
 *   column matches a given value (e.g. status = "failed").
 *
 * Solve it three times with increasing prompt quality, then record your
 * observations in RESULTS.md.
 *
 * A row is represented as a Record<string, string> keyed by the header names.
 */

export type CsvRow = Record<string, string>;

// =====================================================================
// === Attempt 1 — Minimal prompt =====================================
// Write the barest possible comment above the function and let Copilot
// complete it with minimal guidance.
// =====================================================================
export function filterCsvAttempt1(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  // Parse the CSV and filter rows where the specified column matches the given value.
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return [];
  }

  const headers = lines[0].split(",").map((header) => header.trim());
  const trimmedColumn = column.trim();

  if (!headers.includes(trimmedColumn)) {
    return [];
  }

  const trimmedValue = value.trim();

  return lines.slice(1).flatMap((line) => {
    const fields = line.split(",").map((field) => field.trim());
    const row = Object.fromEntries(
      headers.map((header, index) => [header, fields[index] ?? ""]),
    ) as CsvRow;

    return row[trimmedColumn] === trimmedValue ? [row] : [];
  });
}

// =====================================================================
// === Attempt 2 — Add specifics ======================================
// Describe inputs, outputs, and edge cases (headers, empty lines,
// whitespace trimming) before implementing.
// =====================================================================
/**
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
export function filterCsvAttempt2(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return [];
  }

  const headers = lines[0].split(",").map((header) => header.trim());
  const trimmedColumn = column.trim();

  if (!headers.includes(trimmedColumn)) {
    return [];
  }

  const trimmedValue = value.trim();

  return lines.slice(1).flatMap((line) => {
    const fields = line.split(",").map((field) => field.trim());
    const row = Object.fromEntries(
      headers.map((header, index) => [header, fields[index] ?? ""]),
    ) as CsvRow;

    return row[trimmedColumn] === trimmedValue ? [row] : [];
  });
}

// =====================================================================
// === Attempt 3 — Full signature, types & examples ===================
// Provide a complete JSDoc block with @param, @returns and @example,
// plus explicit types, then implement.
// =====================================================================
/**
 * Parse raw CSV text and return the rows whose requested column exactly equals
 * the requested value.
 *
 * Prompt:
 * Implement filterCsvAttempt3 using only simple comma-separated CSV syntax.
 * - Treat the first non-empty line as the header row; trim whitespace from
 *   headers and fields.
 * - Return a CsvRow[] where each row is keyed by its trimmed header name.
 * - Skip empty lines.
 * - Match the value exactly and use the trimmed value as the comparison value.
 * - Fill missing fields with an empty string.
 * - Ignore extra fields beyond the header count.
 * - Return [] for empty input or for an unknown column.
 *
 * @param csv    - Raw CSV text. The first line is the header row.
 * @param column - The header name to match against.
 * @param value  - The exact value the column must equal.
 * @returns The matching rows as objects keyed by header name.
 * @example
 *   filterCsvAttempt3("testName,status\nlogin test,passed\ncheckout test,failed", "status", "failed")
 *   // => [{ testName: "checkout test", status: "failed" }]
 */
export function filterCsvAttempt3(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return [];
  }

  const headers = lines[0].split(",").map((header) => header.trim());
  const trimmedColumn = column.trim();

  if (!headers.includes(trimmedColumn)) {
    return [];
  }

  const trimmedValue = value.trim();

  return lines.slice(1).flatMap((line) => {
    const fields = line.split(",").map((field) => field.trim());
    const row = Object.fromEntries(
      headers.map((header, index) => [header, fields[index] ?? ""]),
    ) as CsvRow;

    return row[trimmedColumn] === trimmedValue ? [row] : [];
  });
}
