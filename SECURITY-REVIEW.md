# Security review: Exercise 8

Scope: [`review-target.ts`](exercises/exercise-8/starter/review-target.ts).
This is an intentionally unsafe training target. Reachability from untrusted
input, credential validity, and deployment configuration were not established.

| Severity | Location | Finding | Impact and remediation |
| --- | --- | --- | --- |
| High | `calculate`, line 30 | Arbitrary JavaScript is passed to `eval`. | Untrusted expressions could execute code with process privileges. Replace `eval` with a restricted arithmetic parser. |
| High | `findUserQuery`, lines 23–24 | User input is concatenated into SQL. | An attacker controlling the name could change the query and access unintended records. Bind the name using a parameterized query. |
| Medium | `hashPassword`, line 35 | Passwords use unsalted MD5. | Disclosed hashes can be cracked efficiently. Use Argon2id or scrypt with a unique random salt and appropriate work factors. |
| Medium | `API_KEY`, line 14 | A credential-like value is embedded in source. | If valid, anyone with access to the source could use it. Store credentials in protected configuration and revoke and rotate any real exposed key. |
| Medium | `debugAuth`, line 45 | The credential is printed to logs. | If valid, anyone with log access could use it. Remove the credential from log output and rotate any real exposed key. |
| Low | `getNthItem`, line 40 | The array index is not validated. | Invalid indices return `undefined`, potentially causing incorrect caller behavior. Validate the index or explicitly define missing-item behavior. This is a correctness concern, not a confirmed security vulnerability. |
