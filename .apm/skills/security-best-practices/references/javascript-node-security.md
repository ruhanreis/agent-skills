# JavaScript and Node.js security reference

Apply this reference to JavaScript and TypeScript running on Node.js. Select controls according to the application's actual capabilities and threat model.

## Trust boundaries and input

- Treat data from users, files, environment variables, standard input, network peers, databases, queues, subprocesses, plugins, and third-party APIs as untrusted until validated.
- Validate type, structure, allowed values, ranges, lengths, encoding, and collection size at the boundary. Prefer allowlists and explicit schemas.
- Reject ambiguous or malformed data rather than silently coercing strings, booleans, `null`, arrays, or objects.
- Use safe parsing APIs. Never interpret data with `eval`, `Function`, `vm`, dynamic code generation, or attacker-controlled module loading.
- Protect object merges and property assignment from prototype pollution. Avoid trusting `__proto__`, `constructor`, or `prototype` keys.

## Injection and execution

- Keep untrusted data separate from executable syntax in shell commands, queries, templates, regular expressions, and generated code.
- Avoid invoking a shell. When process execution is necessary, use a fixed executable and pass validated arguments separately.
- Do not interpolate untrusted values into SQL, NoSQL expressions, HTML, URLs, headers, or logs. Use the context-appropriate parameterization or encoding API.
- Avoid building regular expressions from input. If unavoidable, escape input and bound expression complexity and input length.

## Filesystem and paths

- Resolve paths against an explicit allowed root and verify the resolved path remains inside it before reading, writing, moving, or deleting.
- Avoid attacker-controlled filenames, extensions, archive entries, symbolic-link traversal, and broad recursive operations.
- Use least-privilege file permissions and avoid predictable temporary paths. Clean up temporary resources safely.
- Do not overwrite or delete data unless the exact target and authorization are established.

## Network and service boundaries

- Validate destinations for outbound requests and prevent access to disallowed schemes, hosts, ports, redirects, and internal address ranges when input influences the destination.
- Set connection, request, response-size, redirect, and retry limits. Bound concurrency and apply backpressure.
- Authenticate and authorize every protected action at the server-side boundary; never rely on client-provided identity or role claims alone.
- Use framework-supported protections for headers, cookies, CORS, CSRF, request parsing, and proxy trust only when those features exist.
- Do not add TLS, cookie, browser, or HTTP controls to applications that do not expose those surfaces.

## Secrets, errors, and observability

- Never hard-code or commit credentials, tokens, private keys, or production secrets. Load them through the deployment environment's secret mechanism.
- Do not expose secrets, raw untrusted payloads, internal stack traces, filesystem paths, or sensitive identifiers in logs or user-facing errors.
- Keep machine-readable output separate from diagnostics. Use structured logs and sanitize attacker-controlled fields to prevent log injection.
- Fail closed for authorization and integrity checks. Propagate errors through the established error path; do not emit plausible success output after failure.

## Resource safety and availability

- Bound input size, collection size, nesting, buffering, concurrency, recursion, retries, timeouts, and work per request or message.
- Preserve stream backpressure and handle stream, callback, promise, and event-emitter errors explicitly.
- Prevent unhandled promise rejections, double callbacks, race conditions, and cleanup leaks.
- Avoid synchronous CPU-heavy or filesystem operations on shared event-loop paths when attacker-controlled workload can trigger them.

## Data and calculation integrity

- Use `Number.isFinite` and `Number.isSafeInteger` where applicable. Define behavior for overflow, precision loss, rounding, negative zero, and numeric boundaries.
- Preserve invariants with explicit validation and deterministic transformations. Avoid mutable global state in business logic.
- Use cryptographically secure randomness from `node:crypto` for secrets, tokens, or unpredictable identifiers; do not use `Math.random` for security decisions.
- Use maintained, standard cryptographic constructions. Do not invent encryption, hashing, signing, password-storage, or key-management schemes.

## Dependencies and configuration

- Prefer Node.js built-ins and existing project utilities before adding a package.
- Minimize dependency count, privileges, install scripts, and exposed surface. Review maintenance, provenance, transitive dependencies, and known vulnerabilities.
- Commit the lockfile and keep dependency, runtime, and CI security checks enabled.
- Use secure production defaults while keeping local development explicit. Validate security-sensitive configuration at startup and reject unsafe or missing required values.

## Security testing

- Test valid, malformed, missing, extra, incorrectly typed, boundary, oversized, and adversarial inputs relevant to the changed behavior.
- Test authorization failures, parser errors, dependency failures, timeouts, cleanup, and partial-output behavior when those paths exist.
- Add a regression test for each fixed vulnerability whenever practical.
- Verify output does not leak secrets, internal details, or raw attacker-controlled content.
- Run the repository's tests, static checks, dependency checks, and linters without weakening or bypassing them.

## Delivery checklist

Before delivery, confirm that untrusted data is validated, privileges and dependencies are minimal, resource use is bounded, errors fail safely, secrets remain protected, and security-relevant behavior is covered by tests. Report critical or high-impact issues in touched code immediately.
