---
name: write-quality-javascript
description: Write, review, refactor, and debug maintainable JavaScript for Node.js, browsers, libraries, services, and tests. Use when creating or changing .js, .mjs, or .cjs files; assessing code quality; reducing complexity; improving error handling, async behavior, modularity, security, performance, or testability; or defining JavaScript coding standards.
---

# Write Quality JavaScript

Produce clear, correct, secure, and testable JavaScript while preserving the project's behavior and conventions.

## Follow the workflow

1. Inspect the repository before proposing changes.
   - Read local instructions, `package.json`, lint and format configuration, runtime targets, module system, and nearby code.
   - Treat repository rules and public contracts as higher priority than generic preferences.
2. Define the behavioral boundary.
   - Identify inputs, outputs, side effects, failure modes, compatibility constraints, and acceptance criteria.
   - Preserve observable behavior during refactors unless the user requests a behavior change.
3. Make the smallest cohesive improvement.
   - Prefer simple control flow, explicit names, focused functions, immutable updates, and clear module boundaries.
   - Always use arrow functions for declarations, expressions, callbacks, and exported functions when JavaScript semantics allow it.
   - Use `function` only when an arrow cannot preserve required semantics, such as a generator, a constructible function, or an API that requires dynamic `this` or `arguments`; document the reason locally.
   - Separate pure business logic from I/O, state, time, randomness, and external services where practical.
   - Add abstractions only after a real duplication or variation point is evident.
4. Handle JavaScript-specific risks.
   - Validate data at trust boundaries; do not rely on truthiness when `0`, `false`, or an empty string is valid.
   - Use strict equality unless coercion is deliberate and documented.
   - Await or return every relevant promise; preserve errors with useful context; clean up resources reliably.
   - Avoid shared mutable state, implicit globals, prototype mutation, unsafe dynamic evaluation, and unbounded concurrency.
5. Verify proportionally to risk.
   - Add or update focused tests for changed behavior, edge cases, and failures.
   - Run the repository's targeted tests, then its required test, type-check, build, and lint commands.
   - Report commands run and any verification that could not be completed.

## Review in priority order

Prioritize findings as follows:

1. Incorrect behavior, data loss, security flaws, races, leaks, and broken error propagation.
2. Contract, compatibility, and boundary-validation problems.
3. Test gaps around meaningful behavior and failure paths.
4. Readability, coupling, duplication, and maintainability issues.
5. Performance only when complexity, measurements, or workload justify it.

For a detailed review, read [references/review-checklist.md](references/review-checklist.md). Apply only relevant items; do not turn the checklist into mechanical style churn.

## Keep changes disciplined

- Match the existing module system and supported runtime; do not introduce syntax or APIs the target cannot run.
- Prefer platform capabilities and current dependencies before adding packages.
- Avoid changing public APIs, dependency versions, generated files, or unrelated code without explicit need.
- Avoid comments that restate the code; explain constraints, intent, invariants, and non-obvious tradeoffs.
- Reject clever compression when a straightforward expression or named step is easier to verify.
- Do not weaken tests, lint rules, types, validation, or error handling to make checks pass.

## Communicate the result

When implementing, summarize the behavior changed, important design decisions, and verification performed. When reviewing, lead with actionable findings ordered by severity, cite exact locations, explain impact, and suggest the smallest safe correction. State explicitly when no material issue is found.
