// ---------------------------------------------------------------------------
// Exercise 4 — Step 5: Script it
//
// Ask Copilot to complete this file. A good prompt to start with:
//
//   "Write a Node.js script using node:child_process that:
//    1. runs `npm test` in this directory
//    2. captures stdout
//    3. parses the TAP output to count total, passed, and failed tests
//    4. prints a plain-English summary like:
//       Tests: 6 total, 6 passed, 0 failed
//       Status: ALL PASSED
//    Include the names of any failing tests in the output."
//
// Then run: npm run summary
// ---------------------------------------------------------------------------

// @ts-ignore Node.js type definitions are not included in this exercise.
import { spawnSync } from "node:child_process";
// @ts-ignore Node.js type definitions are not included in this exercise.
import { fileURLToPath } from "node:url";
// @ts-ignore Node.js type definitions are not included in this exercise.
import { dirname, resolve } from "node:path";

declare const process: {
    platform: string;
    exitCode: number;
};

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, "..");

const result = spawnSync(
    process.platform === "win32" ? "npm.cmd" : "npm",
    ["test"],
    {
        cwd: projectDir,
        encoding: "utf8",
    },
);

const stdout = result.stdout ?? "";
const stderr = result.stderr ?? "";
const output = `${stdout}\n${stderr}`;

const testsMatch = output.match(/^# tests\s+(\d+)\s*$/m);
const passedMatch = output.match(/^# pass\s+(\d+)\s*$/m);
const failedMatch = output.match(/^# fail\s+(\d+)\s*$/m);
const planMatches = [...output.matchAll(/^1\.\.([0-9]+)\s*$/gm)];

let total = testsMatch ? Number(testsMatch[1]) : 0;
let passed = passedMatch ? Number(passedMatch[1]) : 0;
let failed = failedMatch ? Number(failedMatch[1]) : 0;

if (!total && planMatches.length > 0) {
    total = Number(planMatches.at(-1)?.[1] ?? 0);
}

const failingTests = new Set<string>();
for (const match of output.matchAll(/^\s*not ok\s+\d+(?:\s+-\s+)?(.+)\s*$/gm)) {
    const name = match[1].trim();
    if (name) failingTests.add(name);
}

// Some Node/test runner versions report failures only with a plain ✖ line.
for (const match of output.matchAll(/^\s*[✖×]\s+(.+)$/gm)) {
    const name = match[1].trim();
    if (name) failingTests.add(name);
}

if (!failedMatch) failed = failingTests.size;
if (!total) total = passed + failed;
if (!passedMatch) passed = Math.max(0, total - failed);

console.log(`Tests: ${total} total, ${passed} passed, ${failed} failed`);
console.log(`Status: ${result.status === 0 && failed === 0 ? "ALL PASSED" : "FAILED"}`);

if (failingTests.size > 0) {
    console.log("Failing tests:");
    for (const name of failingTests) console.log(`- ${name}`);
}

if (result.error) {
    console.error(result.error.message);
}
if (result.status !== 0 && stderr) {
    console.error(stderr.trimEnd());
}

process.exitCode = result.status === 0 && failed === 0 ? 0 : 1;
