import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("./update-progress.mjs", import.meta.url));

async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), "course-progress-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, ".github", "completion"), { recursive: true });
  await writeFile(path.join(root, "README.md"), "# Course\n<!-- COMPLETION_BADGE_PLACEHOLDER -->\nold badge\n<!-- END_COMPLETION_BADGE -->\n");
  return root;
}

function update(root, statuses) {
  const env = { ...process.env };
  delete env.GITHUB_STEP_SUMMARY;
  statuses.forEach((value, index) => { env[`RESULT_${index + 1}`] = value; });
  return spawnSync(process.execPath, [script], { cwd: root, env, encoding: "utf8" });
}

test("records all passed exercises and removes a marker and badge after a regression", async (t) => {
  const root = await fixture(t);
  assert.equal(update(root, Array(8).fill("success")).status, 0);
  for (let number = 1; number <= 8; number++) {
    assert.ok((await stat(path.join(root, ".github", "completion", `exercise-${number}.complete`))).isFile());
  }
  assert.match(await readFile(path.join(root, "README.md"), "utf8"), /Course-Complete/);

  const statuses = Array(8).fill("success");
  statuses[3] = "failure";
  assert.equal(update(root, statuses).status, 0);
  await assert.rejects(stat(path.join(root, ".github", "completion", "exercise-4.complete")), { code: "ENOENT" });
  assert.ok((await stat(path.join(root, ".github", "completion", "exercise-3.complete"))).isFile());
  assert.match(await readFile(path.join(root, "README.md"), "utf8"), /In%20Progress/);
});

test("rejects cancelled results without changing existing progress", async (t) => {
  const root = await fixture(t);
  await writeFile(path.join(root, ".github", "completion", "exercise-1.complete"), "");
  const statuses = Array(8).fill("success");
  statuses[7] = "cancelled";
  assert.notEqual(update(root, statuses).status, 0);
  assert.ok((await stat(path.join(root, ".github", "completion", "exercise-1.complete"))).isFile());
  assert.match(await readFile(path.join(root, "README.md"), "utf8"), /old badge/);
});
