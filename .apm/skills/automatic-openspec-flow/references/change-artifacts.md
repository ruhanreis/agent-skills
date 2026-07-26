# OpenSpec Change Artifacts

Structure, templates, and delta rules for the files under `openspec/changes/<change-id>/`.

## Directory layout

```
openspec/
├── specs/                        # Current truth, updated only by archival
│   └── <capability>/spec.md
├── changes/
│   └── <change-id>/
│       ├── proposal.md           # Why and what
│       ├── tasks.md              # Ordered implementation checklist
│       ├── design.md             # Optional technical approach
│       └── specs/
│           └── <capability>/spec.md   # Deltas only
└── archive/
    └── YYYY-MM-DD-<change-id>/
```

A capability is a coherent unit of behavior named in kebab-case, such as `user-auth`, `payment-retry`, or `export-pipeline`. Add a capability directory to the change's `specs/` only when the change actually touches that capability.

## proposal.md

```markdown
## Why

One or two paragraphs on the problem, the evidence, and the cost of leaving it unsolved.

## What Changes

- Bullet the observable changes, one per line.
- Name the affected capabilities.
- State what is explicitly out of scope.

## Impact

Users, data, integrations, migrations, and rollback considerations.
```

Keep `## Why` about the problem and `## What Changes` about behavior. Implementation detail belongs in `design.md` or `tasks.md`.

## tasks.md

```markdown
## 1. Persistence

- [ ] 1.1 Add the session token column and migration
- [ ] 1.2 Backfill existing rows

## 2. API

- [ ] 2.1 Issue a token on successful sign-in
- [ ] 2.2 Reject an expired token with 401

## 3. Verification

- [ ] 3.1 Add scenario coverage for expiry and reuse
- [ ] 3.2 Run the repository's required checks
```

Rules:

- Order tasks so each one is verifiable when it lands.
- Write tasks a reviewer can check without reading the diff.
- Mark `- [x]` immediately after the task lands; `openspec archive` reads these checkboxes.
- Add a task rather than widening an existing one when new work is discovered.

## design.md

Write it only when the approach carries real risk. Cover the chosen approach, the alternatives rejected and why, data and migration impact, failure modes, and open questions. Skip it for changes whose implementation is obvious from the deltas.

## Delta specs

A delta file states only what changes, under operation headers:

```markdown
## ADDED Requirements

### Requirement: Session Expiry
The API SHALL reject any request presenting a session token older than 24 hours.

#### Scenario: Expired token is rejected
- **GIVEN** a session token issued 25 hours ago
- **WHEN** the client calls a protected endpoint
- **THEN** the API responds 401 and does not extend the session

#### Scenario: Valid token is accepted
- **GIVEN** a session token issued 1 hour ago
- **WHEN** the client calls a protected endpoint
- **THEN** the API serves the request

## MODIFIED Requirements

### Requirement: Sign-In Response
The API SHALL return a session token and its absolute expiry timestamp on successful sign-in.

#### Scenario: Successful sign-in returns expiry
- **WHEN** valid credentials are submitted
- **THEN** the response body includes `token` and `expiresAt`

## REMOVED Requirements

### Requirement: Indefinite Session
Replaced by Session Expiry; sessions no longer persist without a bound lifetime.

## RENAMED Requirements

- FROM: `### Requirement: Login Response`
- TO: `### Requirement: Sign-In Response`
```

Rules:

- Restate a `MODIFIED` requirement in full, including its scenarios. Archival replaces the whole requirement, so anything omitted is lost.
- Match `MODIFIED`, `REMOVED`, and `RENAMED` headers to the exact requirement name in the current spec.
- Reference the new name in `MODIFIED` when the same change also renames a requirement; archival applies renames first, then removals, then modifications, then additions.
- Never list the same requirement under two operation headers, and never repeat a requirement header within one section.
- Add `## Purpose` at the top of the delta file when the change introduces a brand-new capability.

## Requirement and scenario style

- One requirement, one statement, one `SHALL` or `MUST`. Use `SHOULD` for a strong recommendation with real exceptions and `MAY` for genuinely optional behavior.
- Describe observable behavior a tester can confirm without reading the implementation.
- Give every requirement at least one scenario, and cover the failure or edge case alongside the happy path.
- Write scenarios as `#### Scenario: <name>` with `**GIVEN**`, `**WHEN**`, and `**THEN**` steps, omitting `GIVEN` when there is no precondition.
- Make the scenario exercise the requirement with concrete conditions instead of restating it.

## Common validation failures

| Failure | Fix |
| --- | --- |
| Requirement without a scenario | Add at least one `#### Scenario:` block |
| Requirement without `SHALL` or `MUST` | Rewrite as a single normative statement |
| `MODIFIED` header not found in the current spec | Correct the name, or move it to `ADDED` |
| Existing behavior duplicated under `ADDED` | Read the current spec and move it to `MODIFIED` |
| Requirement bundling several behaviors | Split into separate requirements |
| Delta file with no operation header | Add `## ADDED Requirements` or the correct operation |
| `## Why` too short to validate | Explain the problem and its evidence |
| Change covering multiple unrelated intents | Split it into separate changes |
