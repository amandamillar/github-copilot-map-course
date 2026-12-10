# Coding Standards

- Use strict TypeScript with explicit, precise types; never use `any`. Name
  variables and functions in `camelCase`, types in `PascalCase`, and choose
  descriptive names that communicate intent.
- Handle errors explicitly. Validate untrusted input at boundaries, use
  meaningful error messages, and do not swallow exceptions; catch errors only
  when you can recover, add useful context, or rethrow them.
- Write comments to explain why or clarify non-obvious behavior, not to
  narrate the code. Add concise JSDoc to exported functions when their
  parameters, return values, or failure behavior need explanation.
- Represent monetary amounts internally as integer pence. Format GBP values
  with `Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })`,
  displaying two decimal places (for example, `£12.34`); do not build currency
  strings by concatenating symbols and numbers.
