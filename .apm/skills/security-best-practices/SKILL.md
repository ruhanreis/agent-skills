---
name: security-best-practices
description: Write, review, and refactor JavaScript or TypeScript for Node.js with secure defaults. Use for security guidance, threat-focused reviews, vulnerability reports, security fixes, or whenever repository instructions require secure coding during ordinary implementation. Apply to Node.js CLIs, libraries, workers, stream processors, and services; adapt controls to the capabilities actually present.
---

# Security Best Practices

## Workflow

1. Inspect the repository to identify the runtime, application type, trust boundaries, data flows, dependencies, and security-sensitive capabilities.
2. Read `references/javascript-node-security.md` completely before creating, changing, or reviewing JavaScript or TypeScript for Node.js.
3. Select only controls relevant to the project. Do not introduce web, database, filesystem, process, network, authentication, or cryptographic controls when the project does not use those capabilities.
4. Implement secure defaults as part of the requested change. Validate untrusted data at its boundary, minimize privileges and dependencies, fail safely, and preserve existing behavior unless a security requirement demands a documented change.
5. Passively review all touched code for critical or high-impact vulnerabilities and security regressions. Fix regressions within scope before delivery.
6. Add proportionate tests for affected trust boundaries, abuse cases, failure paths, and limits. Run the repository's required test, type-check, lint, and security checks without bypasses.
7. Report unrelated pre-existing findings separately. Do not expand the task to fix them without user authorization.

## Security decisions

- Base recommendations on concrete data flow and attacker capability, not generic checklists alone.
- Prefer standard platform APIs and established libraries over custom security mechanisms.
- Use layered controls when failure has meaningful confidentiality, integrity, or availability impact.
- Document any intentional exception with its reason, risk, scope, and compensating control.
- Avoid security comments that merely restate code. Explain only non-obvious threat assumptions or constraints.

## Reviews and reports

When the user requests a security review or report:

- Prioritize findings by severity and exploitability.
- Give each finding a stable identifier, affected file and line, evidence, impact, and concise remediation.
- Distinguish confirmed vulnerabilities from defense-in-depth improvements and uncertain risks.
- Include a one-sentence impact statement for critical findings.
- Write the report to the user-requested location, or `security_best_practices_report.md` when a repository report is explicitly requested without a path.
- Summarize the most urgent findings to the user after writing the report.

## Fixes

- Fix one cohesive finding at a time unless findings share the same root cause.
- Check compatibility and second-order effects before changing insecure behavior that callers may rely on.
- Add a regression test that demonstrates the protected behavior whenever practical.
- Follow repository-specific change, validation, commit, and delivery rules.

## Overrides

Repository instructions and explicit user requirements may override a general recommendation. Apply the override without argument, but document material security tradeoffs when they affect future maintenance.
