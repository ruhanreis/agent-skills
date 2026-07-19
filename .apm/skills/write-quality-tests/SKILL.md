---
name: write-quality-tests
description: Write, review, and refactor clear, reliable, behavior-oriented automated tests using the Arrange, Act, Assert (AAA) pattern. Use when creating or changing unit, integration, or regression tests; organizing confusing scenarios; improving names, isolation, mocks, fixtures, and assertions; eliminating brittle tests; or assessing test suite quality in any language or framework.
---

# Write Quality Tests

Produce tests that explain expected behavior, detect real regressions, and remain easy to maintain.

## Follow the workflow

1. Inspect the context before writing.
   - Read repository instructions, the code under test, nearby tests, and framework configuration.
   - Identify the observable contract: inputs, outputs, side effects, errors, and boundaries.
   - Preserve local conventions when they do not undermine clarity, isolation, or reliability.
2. Select meaningful behaviors.
   - Cover the primary path, significant boundaries, expected failures, and requested regressions.
   - Prioritize domain decisions and risks over implementation lines.
   - Avoid redundant cases that exercise the same decision without increasing confidence.
3. Write one scenario per test using the project's AAA pattern.
   - **Arrange:** build state, inputs, and collaborators in `beforeAll` or `beforeEach`.
   - **Act:** perform one action in the same hook and store the observable result.
   - **Assert:** keep exactly one `expect(...)` statement in each `it` body.
   - Prefer `beforeEach` for isolation. Use `beforeAll` only for immutable data or shared setup that cannot leak state between tests.
4. Check test quality.
   - Make the name describe the condition and expected result, not internal details.
   - Keep the test deterministic and independent of order, clocks, randomness, networks, or shared state.
   - Prefer representative values and small builders over opaque global fixtures.
   - Use the most specific assertion that expresses the contract without coupling the test to implementation.
5. Run and validate.
   - Confirm that the test fails for the expected reason before the fix when safe and practical.
   - Run the focused test first, then the repository's required test, lint, build, and coverage commands.
   - Report the commands run and any verification that remains incomplete.

## Apply AAA consistently

- Declare scenario variables in `describe`, assign them and perform the action in the hook, and only read them from the `expect` inside `it`.
- Keep one primary action in the hook. Await asynchronous actions in `beforeEach` or `beforeAll`.
- Capture errors in the hook for synchronous or asynchronous failure scenarios; do not trigger the action inside `expect`.
- Put expected values in Arrange when that clarifies the contract; calculate expectations with logic independent from production.
- Use exactly one `expect` per `it`. Compare a composite result with one specific assertion when its fields form one contract.
- Create another `it` for each additional observation and reuse the hook's Arrange and Act.
- Use `describe.each` for parameterization so the hook can access case data and the `it` can contain only the `expect`.
- Avoid conditionals, complex iteration, or abstractions that obscure the scenario.

## Test behavior, not implementation

- Prefer outputs, public state, events, and externally observable effects.
- Verify collaborator calls only when the collaboration is part of the contract or represents an important effect.
- Mock slow, nondeterministic, or external boundaries; avoid mocking pure functions and internal details without need.
- Do not duplicate the implementation when calculating the expected result.
- Do not depend on call order, internal formats, or private functions unless the contract requires it.
- In integration tests, cross the real public boundary and use representative fixtures.

## Review in priority order

1. Tests that pass without validating behavior or can produce false positives.
2. Flakiness, leaked state, unawaited callbacks, unclosed resources, and external dependencies.
3. Missing coverage for important rules, boundaries, errors, and regressions.
4. Excessive implementation coupling, brittle mocks, and vague expectations.
5. Names, duplication, and AAA structure that are difficult to understand.

Do not weaken assertions, remove valid cases, increase timeouts arbitrarily, or disable tests to make checks pass.

## Consult the examples

Read [references/aaa-examples.md](references/aaa-examples.md) when working with JavaScript/Jest, asynchronous tests, errors, or parameterized cases. Adapt the syntax to the project's framework without losing the conceptual AAA separation.

## Communicate the result

When implementing, summarize the behaviors covered, relevant risks, and verification performed. When reviewing, lead with issues that affect confidence and correctness, cite exact locations, and suggest the smallest safe correction. State explicitly when no material issue is found.
