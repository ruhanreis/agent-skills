# JavaScript review checklist

Use this checklist selectively after understanding the code's intended behavior and repository conventions.

## Correctness and boundaries

- Confirm inputs, outputs, invariants, and side effects.
- Distinguish missing values from valid falsy values.
- Validate and normalize external data at the boundary.
- Check empty collections, numeric limits, invalid dates, Unicode, and partial data where relevant.
- Keep units, time zones, currency precision, and rounding rules explicit.
- Ensure collection operations return the intended shape and do not mutate unexpectedly.
- Preserve public API behavior and serialization formats.

## Functions and data

- Use arrow functions consistently for declarations, expressions, callbacks, and exports.
- Allow `function` only for generators, constructible functions, or contracts that require dynamic `this` or `arguments`; require the exception to be explicit and justified.
- Give variables and functions names that describe intent and domain meaning.
- Keep functions focused on one level of abstraction.
- Prefer early returns when they reduce nesting without hiding cleanup.
- Prefer `const`; use `let` only for intentional reassignment; never use `var` in new code.
- Prefer non-mutating transformations when mutation is not necessary.
- Avoid boolean flag arguments when separate named operations communicate intent better.
- Avoid premature generic helpers and abstractions with only hypothetical consumers.

## Modules and dependencies

- Match ESM or CommonJS conventions already used by the project.
- Keep dependency direction clear and avoid circular imports.
- Export the smallest useful surface.
- Isolate environment access, I/O, clocks, randomness, and third-party clients behind boundaries.
- Avoid adding a dependency for a small capability supported by the runtime.
- Check package maintenance, security, size, and runtime compatibility before adding one.

## Async code and resources

- Await or return promises whose completion affects behavior.
- Use `Promise.all` only for independent operations and with appropriate concurrency limits.
- Avoid `async` callbacks with `forEach`; use a loop or an explicit promise aggregation.
- Propagate cancellation or timeouts when supported and operationally important.
- Preserve original errors with `cause` or equivalent context.
- Do not catch errors merely to log and silently continue.
- Release streams, files, timers, listeners, sockets, locks, and subscriptions on every path.

## Errors and observability

- Fail at the right abstraction boundary with actionable context.
- Avoid exposing secrets, tokens, personal data, or internal details in errors and logs.
- Use structured, stable log fields when the project supports them.
- Avoid duplicate logging at multiple layers for the same failure.
- Make retry behavior bounded and safe for the operation's idempotency.

## Security

- Treat user, network, file, database, and environment data as untrusted.
- Avoid `eval`, `new Function`, unsafe shell interpolation, and dynamic property access without validation.
- Encode output for its destination and use parameterized queries or commands.
- Prevent prototype pollution when merging untrusted objects.
- Avoid object spread as a substitute for explicit allowlisting at sensitive boundaries.
- Keep secrets out of source, output, fixtures, snapshots, and logs.
- Check authorization separately from authentication when access control is involved.

## Tests

- Test externally visible behavior rather than private implementation details.
- Cover happy paths, boundaries, invalid inputs, and meaningful failure paths.
- Keep tests deterministic by controlling time, randomness, I/O, and global state.
- Prefer small fixtures that reveal intent.
- Assert important outputs and side effects; avoid snapshots that hide behavioral meaning.
- Add a regression test before or with a bug fix when practical.
- Do not mock pure logic; mock slow or nondeterministic boundaries selectively.

## Performance

- Optimize only a plausible or measured bottleneck.
- Check accidental quadratic work, repeated parsing, excessive allocation, and sequential independent I/O.
- Bound concurrency, queues, caches, retries, and in-memory collection growth.
- Prefer streaming for data too large to hold safely in memory.
- Preserve clarity unless evidence justifies a more complex implementation.

## Review output

- Lead with defects and risks, ordered by severity.
- Cite the file and exact line for each finding.
- Explain the triggering condition and user or system impact.
- Propose a focused correction; avoid unrelated redesign.
- Separate confirmed problems from questions and optional improvements.
- State what was inspected and what remains unverified.
