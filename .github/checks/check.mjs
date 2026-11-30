import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFile, cp, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import { parse } from "yaml";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const exercise = (number, ...parts) => path.join(root, "exercises", `exercise-${number}`, ...parts);
const read = (file) => readFile(file, "utf8");

function run(command, args, cwd = root, env = process.env) {
  const result = spawnSync(command, args, { cwd, env, encoding: "utf8", shell: process.platform === "win32" && command.endsWith(".cmd") });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${command} ${args.join(" ")} failed`);
  return result.stdout;
}

function npm(...args) {
  return run(process.platform === "win32" ? "npm.cmd" : "npm", args);
}

function learnerTests(starter, minimum) {
  const tap = run(process.execPath, ["--import", "tsx", "--test", "--test-reporter=tap", "tests/api.test.ts"], starter);
  assert.match(tap, /^# todo 0$/m, "Replace pending tests with real tests.");
  assert.match(tap, /^# skipped 0$/m, "Do not skip tests.");
  const counts = Object.fromEntries([...tap.matchAll(/^# (tests|pass|fail) (\d+)$/gm)].map((match) => [match[1], match[2]]));
  assert.ok(counts.tests && counts.pass && counts.fail, "Could not read test counts.");
  assert.ok(Number(counts.tests) >= minimum, "Keep the existing tests and add separate tests for both required scenarios.");
  return counts;
}

function checkSummary(summary, counts) {
  for (const [label, count] of [["total", counts.tests], ["pass", counts.pass], ["fail", counts.fail]]) {
    const pattern = new RegExp(`(?:\\b${count}\\s+(?:tests?\\s+)?${label}\\w*\\b|\\b${label}\\w*(?:\\s+tests?)?\\s*[:=]?\\s*${count}\\b)`, "i");
    assert.match(summary, pattern, `The summary must report ${label} count ${count}.`);
  }
}

async function checkFailureSummary(starter, counts) {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "course-summary-"));
  try {
    await cp(starter, temporary, {
      recursive: true,
      filter: (source) => !source.split(path.sep).includes("node_modules"),
    });
    await symlink(path.join(root, "node_modules"), path.join(temporary, "node_modules"), "junction");
    await appendFile(path.join(temporary, "tests/api.test.ts"), '\nimport { test as courseFailureProbe } from "node:test";\ncourseFailureProbe("course failure probe", () => { throw new Error("intentional failure"); });\n');
    const command = process.platform === "win32" ? "npm.cmd" : "npm";
    const result = spawnSync(command, ["run", "summary"], {
      cwd: temporary,
      encoding: "utf8",
      shell: process.platform === "win32",
      timeout: 60000,
    });
    if (result.error) throw result.error;
    const summary = result.stdout + result.stderr;
    checkSummary(summary, { tests: String(Number(counts.tests) + 1), pass: counts.pass, fail: "1" });
    assert.match(summary, /course failure probe/i, "The summary must name failing tests.");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

async function checkResults(number) {
  const results = await read(exercise(number, "RESULTS.md"));
  const answers = results.split("\n").filter((line) => !line.trimStart().startsWith(">")).join("\n");
  assert.doesNotMatch(answers, /_\(placeholder[^)]*\)_/i, "Complete all RESULTS.md placeholders.");
  const lines = answers.split("\n");
  let questions = 0;
  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(/^(?:-\s*)?\*\*.+?\*\*(.*)$/);
    if (!match) continue;
    questions++;
    let answer = match[1].trim();
    if (!answer) {
      answer = lines.slice(index + 1).find((line) => line.trim())?.trim() ?? "";
      if (/^(?:#{1,6}\s|(?:-\s*)?\*\*|---)/.test(answer)) answer = "";
    }
    assert.ok(answer, `Fill in this RESULTS.md field: ${lines[index]}`);
  }
  assert.ok(questions > 0, "Complete the questions in RESULTS.md.");
}

async function check1() {
  const { toTestCaseTitle, tagFrequencies, clamp, averageTestDurationMs } = await import(
    pathToFileURL(exercise(1, "starter", "utils.ts")).href
  );
  assert.equal(toTestCaseTitle("login_test_invalid_password"), "Login Test Invalid Password");
  const frequencies = tagFrequencies(["smoke", "regression", "smoke"]);
  assert.equal(frequencies.smoke, 2);
  assert.equal(frequencies.regression, 1);
  assert.equal(Object.keys(frequencies).length, 2);
  assert.equal(clamp(12, 0, 3), 3);
  assert.equal(clamp(-1, 0, 3), 0);
  assert.equal(clamp(2, 0, 3), 2);
  assert.equal(averageTestDurationMs([2000, 4000, 6000]), 4000);
  assert.equal(averageTestDurationMs([500]), 500);
  npm("run", "typecheck", "--workspace=exercises/exercise-1/starter");
}

async function check2() {
  const module = await import(pathToFileURL(exercise(2, "starter", "csv-parser.ts")).href);
  const csv = "testName,status\nlogin test,passed\ncheckout test,failed\n";
  for (const name of ["filterCsvAttempt1", "filterCsvAttempt2", "filterCsvAttempt3"]) {
    assert.equal(typeof module[name], "function", `${name} must be implemented.`);
    assert.deepEqual(module[name](csv, "status", "failed"), [{ testName: "checkout test", status: "failed" }], name);
    assert.deepEqual(module[name](csv, "status", "missing"), [], name);
    assert.deepEqual(module[name](" testName , status \n login , passed\n\n checkout , failed \n", "status", "failed"), [{ testName: "checkout", status: "failed" }], `${name} must trim whitespace and ignore blank lines.`);
  }
  await checkResults(2);
}

async function withBrowser(test) {
  const browser = await chromium.launch();
  try {
    await test(browser);
  } finally {
    await browser.close();
  }
}

async function check3() {
  await checkResults(3);
  const temporary = await mkdtemp(path.join(os.tmpdir(), "course-login-"));
  try {
    const report = path.join(temporary, "results.json");
    run(process.platform === "win32" ? "npm.cmd" : "npm",
      ["test", "--workspace=exercises/exercise-3/starter", "--", "--reporter=list,json"], root,
      { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: report });
    const { stats } = JSON.parse(await read(report));
    assert.equal(stats.skipped, 0, "Replace skipped login tests with real tests.");
    assert.ok(stats.expected + stats.flaky >= 2, "Implement both the valid and invalid login tests.");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
  const { LoginPage } = await import(pathToFileURL(exercise(3, "starter", "pages", "LoginPage.ts")).href);
  const html = await read(exercise(3, "starter", "app", "index.html"));
  await withBrowser(async (browser) => {
    const context = await browser.newContext({ baseURL: "http://localhost:4173" });
    const page = await context.newPage();
    await page.route("**/*", (route) => route.fulfill({ contentType: "text/html; charset=utf-8", body: html }));
    const login = new LoginPage(page);
    await login.goto();
    await login.login("standard_user", "secret_sauce");
    await login.welcomeMessage().waitFor({ state: "visible" });
    assert.match(await login.welcomeMessage().innerText(), /standard_user/);
    await login.goto();
    await login.login("invalid", "invalid");
    await login.errorMessage().waitFor({ state: "visible" });
    assert.match(await login.errorMessage().innerText(), /invalid credentials/i);
  });
}

async function check4() {
  const starter = exercise(4, "starter");
  const { TestRunApi } = await import(pathToFileURL(path.join(starter, "src/api.ts")).href);
  const api = new TestRunApi();
  assert.equal(typeof api.markTestCasePassed, "function", "Implement markTestCasePassed.");
  const testCase = api.registerTestCase("example");
  api.markTestCasePassed(testCase.id);
  assert.equal(api.getTestCase(testCase.id).passed, true);
  let missing;
  let threw = false;
  try {
    missing = api.markTestCasePassed(9999);
  } catch (error) {
    assert.ok(error instanceof Error, "Unknown ids must throw an Error or return no result.");
    threw = true;
  }
  assert.ok(threw || missing == null, "Unknown ids must throw an Error or return no result.");
  const source = await read(path.join(starter, "src/api.ts"));
  assert.match(source, /\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*(?:(?:public|async)\s+)*markTestCasePassed\s*\(/, "Add JSDoc immediately above markTestCasePassed.");
  const counts = learnerTests(starter, 6);
  const summary = npm("run", "summary", "--workspace=exercises/exercise-4/starter");
  checkSummary(summary, counts);
  await checkFailureSummary(starter, counts);
}

async function check5() {
  const report = await read(exercise(5, "starter", "DEFECT-REPORT.md"));
  assert.ok(report.trim(), "Write a non-empty defect report.");
  npm("test", "--workspace=exercises/exercise-5/starter");
  await withBrowser(async (browser) => {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(exercise(5, "starter", "app", "index.html")).href);
    const results = await new AxeBuilder({ page }).setLegacyMode().withTags(["wcag2a", "wcag2aa"]).analyze();
    const severe = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    assert.deepEqual(severe.map((v) => v.id), [], "Fix critical and serious accessibility violations.");
    const buttons = page.getByRole("button", { name: /add to cart/i });
    assert.equal(await buttons.count(), 2, "Both Add to cart controls must be accessible buttons.");
    for (let i = 0; i < 2; i++) {
      const button = buttons.nth(i);
      await button.evaluate((element) => element.addEventListener("click", () => element.setAttribute("data-keyboard-check", "clicked"), { once: true }));
      let focused = false;
      for (let tab = 0; tab < 40 && !focused; tab++) {
        await page.keyboard.press("Tab");
        focused = await button.evaluate((element) => element === document.activeElement);
      }
      assert.ok(focused, `Add to cart control ${i + 1} must be reachable by keyboard.`);
      await page.keyboard.press("Enter");
      assert.equal(await button.getAttribute("data-keyboard-check"), "clicked", "Enter must activate Add to cart.");
    }
  });
}

async function check6() {
  const instructions = await read(path.join(root, ".github/copilot-instructions.md"));
  assert.ok((instructions.match(/^\s*[-*]\s+\S.+/gm) ?? []).length >= 3, "Write at least three instruction bullets.");
  const { formatCurrency } = await import(pathToFileURL(exercise(6, "starter", "src/index.ts")).href);
  assert.equal(typeof formatCurrency, "function", "Implement formatCurrency.");
  assert.equal(formatCurrency(1234), "£12.34");
  assert.equal(formatCurrency(0), "£0.00");
  npm("run", "typecheck", "--workspace=exercises/exercise-6/starter");
}

async function check7() {
  const { createApp } = await import(pathToFileURL(exercise(7, "starter", "src/app.ts")).href);
  const server = createApp();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const create = await fetch(`${base}/tests`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "independent check" }) });
    assert.equal(create.status, 201);
    const testCase = await create.json();
    const deleted = await fetch(`${base}/tests/${testCase.id}`, { method: "DELETE" });
    assert.equal(deleted.status, 204, "Deleting an existing test case must return 204.");
    assert.equal(await deleted.text(), "", "A 204 response must have no body.");
    assert.equal((await fetch(`${base}/tests/${testCase.id}`)).status, 404, "The deleted test case must no longer exist.");
    const missing = await fetch(`${base}/tests/${testCase.id}`, { method: "DELETE" });
    assert.equal(missing.status, 404);
    assert.ok((await missing.json()).error, "A missing test case must return a JSON error.");
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
  npm("test", "--workspace=exercises/exercise-7/starter");
  learnerTests(exercise(7, "starter"), 7);
  const openapi = parse(await read(exercise(7, "starter", "openapi.yaml")));
  const operation = openapi?.paths?.["/tests/{id}"]?.delete;
  assert.ok(operation?.responses?.["204"] && operation?.responses?.["404"], "Document DELETE /tests/{id} and its 204 and 404 responses.");
}

async function check8() {
  for (const name of ["code-reviewer", "test-writer", "orchestrator"]) {
    const file = path.join(root, ".github/agents", `${name}.agent.md`);
    const source = await read(file);
    const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
    assert.ok(match, `${name} needs YAML frontmatter and agent instructions.`);
    const header = parse(match[1]);
    assert.ok(typeof header?.name === "string" && header.name.trim(), `${name} needs a name.`);
    assert.ok(typeof header?.description === "string" && header.description.trim(), `${name} needs a description.`);
    assert.doesNotMatch(source, /\bTODO\b/i, `Complete the ${name} agent.`);
    assert.match(match[2], /role/i, `${name} needs a role.`);
    assert.match(match[2], /instruction/i, `${name} needs instructions.`);
  }
  console.log("Agent files validated. Run the orchestrated pipeline manually as described in Exercise 8.");
}

const checks = { 1: check1, 2: check2, 3: check3, 4: check4, 5: check5, 6: check6, 7: check7, 8: check8 };
const number = process.argv[2];
if (!Object.hasOwn(checks, number) || process.argv.length !== 3) {
  console.error("Usage: npm run check:exercise -- <1-8>");
  process.exitCode = 1;
} else {
  try {
    await checks[number]();
    console.log(`Exercise ${number} check passed.`);
  } catch (error) {
    console.error(`Exercise ${number} check failed:`, error);
    process.exitCode = 1;
  }
}
