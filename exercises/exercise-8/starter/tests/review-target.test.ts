import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { scryptSync, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  calculate,
  debugAuth,
  findUserQuery,
  getNthItem,
  hashPassword,
} from "../review-target";

describe("findUserQuery", () => {
  it("returns matching users for an ordinary name", () => {
    const users = [{ id: 1, name: "Ada" }];
    const result = findUserQuery({ query: () => users }, "Ada");

    assert.deepEqual(result, users);
  });

  it("passes user-supplied names as parameters instead of SQL text", () => {
    const name = "' OR '1'='1";
    let receivedSql = "";
    let receivedParameters: unknown[] = [];

    findUserQuery(
      {
        query(sql: string, ...parameters: unknown[]) {
          receivedSql = sql;
          receivedParameters = parameters;
          return [];
        },
      },
      name,
    );

    assert.match(receivedSql, / WHERE name = \?/i);
    assert.deepEqual(receivedParameters, [name]);
    assert.equal(receivedSql.includes(name), false);
  });

  it("propagates database errors", () => {
    const error = new Error("database unavailable");

    assert.throws(() => findUserQuery({ query: () => { throw error; } }, "Ada"), error);
  });
});

describe("calculate", () => {
  it("evaluates ordinary arithmetic", () => {
    assert.equal(calculate("(2 + 3) * 4"), 20);
  });

  for (const expression of ["'not arithmetic'", "1; 2", "Math.max(1, 2)", "1 +", ""]) {
    it(`rejects invalid or non-arithmetic expression ${JSON.stringify(expression)}`, () => {
      assert.throws(() => calculate(expression));
    });
  }

  it("does not execute JavaScript while rejecting an expression", () => {
    const marker = "__exercise8_calculate_side_effect__";
    const globals = globalThis as Record<string, unknown>;
    const originalValue = globals[marker];
    delete globals[marker];

    try {
      assert.throws(() => calculate(`globalThis.${marker} = true`));
      assert.equal(globals[marker], undefined);
    } finally {
      if (originalValue === undefined) {
        delete globals[marker];
      } else {
        globals[marker] = originalValue;
      }
    }
  });
});

describe("hashPassword", () => {
  function verifyPassword(password: string, encoded: string): boolean {
    const parts = encoded.split("$");
    assert.equal(parts.length, 3, "expected scrypt$saltHex$hashHex");
    const [algorithm, saltHex, hashHex] = parts;
    assert.equal(algorithm, "scrypt");
    assert.match(saltHex, /^(?:[a-f\d]{2}){16,}$/i);
    assert.match(hashHex, /^(?:[a-f\d]{2}){32,}$/i);
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
    return timingSafeEqual(actual, expected);
  }

  it("uses a unique salt for each password hash", () => {
    const first = hashPassword("correct horse battery staple");
    const second = hashPassword("correct horse battery staple");

    assert.equal(verifyPassword("correct horse battery staple", first), true);
    assert.equal(verifyPassword("correct horse battery staple", second), true);
    assert.notEqual(first, second);
  });

  it("accepts the correct password and rejects an incorrect one", () => {
    const encoded = hashPassword("correct horse battery staple");

    assert.equal(verifyPassword("correct horse battery staple", encoded), true);
    assert.equal(verifyPassword("incorrect password", encoded), false);
  });
});

describe("getNthItem", () => {
  it("returns items at the first and last valid indices", () => {
    const items = ["first", 2, null];

    assert.equal(getNthItem(items, 0), "first");
    assert.equal(getNthItem(items, items.length - 1), null);
  });

  for (const index of [-1, 0.5, 1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    it(`rejects invalid index ${index}`, () => {
      const items = ["only item"];
      assert.throws(() => getNthItem(items, index), `index ${index} should be rejected`);
    });
  }

  it("rejects an index into an empty array", () => {
    assert.throws(() => getNthItem([], 0));
  });
});

describe("credential handling", () => {
  it("does not keep a credential literal in the source", () => {
    const source = readFileSync(new URL("../review-target.ts", import.meta.url), "utf8");

    assert.equal(source.includes("sk-live-1234567890-super-secret"), false);
    assert.doesNotMatch(
      source,
      /\b(?:const|let|var)\s+(?:api_?key|password|secret|token)\s*=\s*["'`][^"'`]+["'`]/i,
      "source contains a hard-coded credential",
    );
  });

  it("does not print an API credential", () => {
    const originalLog = console.log;
    const originalApiKey = process.env.API_KEY;
    const credential = "test-credential-without-seeded-prefix";
    const logged: string[] = [];
    process.env.API_KEY = credential;
    console.log = (...values: unknown[]) => {
      logged.push(values.map(String).join(" "));
    };

    try {
      debugAuth();
    } finally {
      console.log = originalLog;
      if (originalApiKey === undefined) {
        delete process.env.API_KEY;
      } else {
        process.env.API_KEY = originalApiKey;
      }
    }

    assert.doesNotMatch(logged.join("\n"), /sk-live-/i, "auth logs contain the seeded credential");
    assert.equal(logged.join("\n").includes(credential), false, "auth logs contain the configured credential");
  });
});
