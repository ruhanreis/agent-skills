---
name: development-flow
description: Enforce this repository's branch, validation, dependency-audit, commit, and push gates. Use whenever Codex creates, modifies, refactors, fixes, or otherwise delivers repository files, including code, tests, documentation, configuration, and skills, or when Codex is asked to commit or push existing changes.
---

# Development Flow

Follow this workflow for every repository change. Treat each gate as mandatory and do not bypass tests, lint rules, security audits, or Git hooks.

## 1. Start on a dedicated branch

1. Inspect the current branch and working tree before changing files.
2. Preserve unrelated existing changes.
3. If the branch is `main`, create and switch to a short descriptive branch before editing, creating, or formatting files.
4. Never edit, create files, commit, or push directly on `main`, including for urgent, documentation-only, or configuration changes.
5. Follow the branch naming conventions in `AGENTS.md`.

## 2. Implement the requested change

1. Keep the work within the user's requested scope and the repository instructions.
2. Satisfy the acceptance criteria and add proportionate tests when behavior changes.
3. Review the final diff for accidental, unrelated, generated, or sensitive content.

## 3. Run the delivery gates

Immediately before every commit, run all of these commands:

```bash
npm test
npm run lint
npm run audit
```

Require all three commands to finish without errors. If files change after a successful gate, rerun the affected checks and run the complete gate again before committing.

Review lower-severity audit findings when they are relevant to the changed scope. The audit command covers production and development dependencies and blocks delivery for high or critical vulnerabilities.

## 4. Stop for an audit failure

If `npm run audit` fails:

1. Do not commit or push.
2. Report the affected packages, advisories, severities, likely impact, and exact proposed remediation.
3. Request explicit human approval before changing dependencies or audit policy.
4. Without that approval, do not run `npm audit fix`, add dependency overrides, lower the audit level, omit dependency classes, suppress advisories, or bypass a hook.
5. After approval, apply only the authorized remediation and rerun the complete delivery gate.

Treat any failing acceptance criterion, test, lint check, or security audit as a delivery blocker. Fix in-scope failures; report blockers that require user action.

## 5. Commit and push

After the requested work and all delivery gates pass:

1. Commit the validated changes on the dedicated branch using the commit conventions in `AGENTS.md`.
2. Do not skip or disable Git hooks.
3. Push the dedicated branch to the configured remote without requesting additional confirmation.
4. Never push `main` directly.
5. Report the branch, commit, validation results, and push outcome.

The request to implement or fix repository files authorizes the validated branch commit and push. Do not stop merely to offer them as optional next steps.
