import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TestRunApi, TestCaseNotFoundError } from "../src/api.ts";

/** Tests registration of test cases and their incrementing IDs. */
describe("registerTestCase", () => {
  /** Registers multiple test cases and verifies their initial state. */
  it("registers a test case with an incrementing id", () => {
    const api = new TestRunApi();
    const first = api.registerTestCase("login with valid credentials");
    const second = api.registerTestCase("login with invalid credentials");
    assert.equal(first.id, 1);
    assert.equal(second.id, 2);
    assert.equal(first.passed, false);
  });
});

describe("listTestCases", () => {
  it("returns all registered test cases", () => {
    const api = new TestRunApi();
    api.registerTestCase("a");
    api.registerTestCase("b");
    assert.equal(api.listTestCases().length, 2);
  });
});

describe("getTestCase", () => {
  it("returns the requested test case", () => {
    const api = new TestRunApi();
    const testCase = api.registerTestCase("find me");
    assert.deepEqual(api.getTestCase(testCase.id), testCase);
  });

  it("throws TestCaseNotFoundError for an unknown id", () => {
    const api = new TestRunApi();
    assert.throws(() => api.getTestCase(999), TestCaseNotFoundError);
  });
});

/** Tests marking registered test cases as passed. */
describe("markTestCasePassed", () => {
  /** Marks an existing test case and verifies that it is persisted. */
  it("marks an existing test case as passed", () => {
    const api = new TestRunApi();
    const testCase = api.registerTestCase("checkout");

    const marked = api.markTestCasePassed(testCase.id);

    assert.equal(marked.passed, true);
    assert.equal(api.getTestCase(testCase.id).passed, true);
  });

  it("throws TestCaseNotFoundError for an unknown id", () => {
    const api = new TestRunApi();

    assert.throws(
      () => api.markTestCasePassed(999),
      TestCaseNotFoundError,
    );
  });
});
