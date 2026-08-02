# Agent Skills

Catalog of APM skills for the team's development workflows. Each skill is a
standalone package, with its own version and release cycle.

## Included skills

| Skill | Version | Purpose |
| --- | --- | --- |
| `development-flow` | 1.0.0 | Apply branch, validation, audit, commit and push gates. |
| `security-best-practices` | 1.0.0 | Write and review JavaScript or TypeScript for Node.js with secure practices. |
| `write-quality-javascript` | 1.0.0 | Write, review and refactor clear, safe and testable JavaScript. |
| `write-quality-tests` | 1.0.0 | Write and review behavior-driven tests with Arrange, Act and Assert. |
| `write-bem-css` | 1.0.0 | Write, review and refactor modular CSS following the BEM convention. |
| `write-modern-react` | 1.0.0 | Write, review and refactor modern, accessible and maintainable React interfaces. |
| `automatic-openspec-flow` | 1.0.0 | Drive the OpenSpec cycle from proposal to archival without stopping between steps. |

Each skill has its own SemVer version, declared in the `apm.yml` of its
directory and bumped whenever that skill's behavior, instructions or resources
change. Each release gets a `<skill>-v<version>` tag and an entry in
[`CHANGELOG.md`](CHANGELOG.md), which gathers the history of all seven skills in
one section per skill.

This repository does not distribute an aggregate package. There is no `apm.yml`
nor `plugin.json` at the root, and no version describes the set. Installing the
whole repository still works, because APM discovers the skills without a
manifest, but that is a convenience: what gets versioned and pinned is always a
single skill.

`security-best-practices` is distributed under Apache-2.0, as stated in the
`LICENSE.txt` in its own directory. The others follow the repository's MIT
license.

The four original skills were imported from
[`ruhanreis/stream-processing`](https://github.com/ruhanreis/stream-processing/tree/main/.agents/skills),
at commit `6a6638804d938272905c52c0fc82c23defb4765b`.
The `write-bem-css`, `write-modern-react` and `automatic-openspec-flow` skills
were developed directly in this repository.

## Installation

Install [APM](https://microsoft.github.io/apm/) and, inside the consuming
project, run one of the forms below.

A single skill, by its corresponding subdirectory. This is the recommended form,
and the only one that pins a version:

```bash
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript
```

A single skill, via the `--skill` flag:

```bash
apm install ruhanreis/agent-skills --skill write-quality-javascript
```

All seven at once, for convenience:

```bash
apm install ruhanreis/agent-skills
```

APM records the dependency in `apm.yml`, pins the resolution in `apm.lock.yaml`
and makes the skills available in the location recognized by the agent
configured in the consuming project.

### Choosing the harness

Without `--target`, APM relies on automatic detection and looks for `.claude/` or
`CLAUDE.md`, `.github/copilot-instructions.md` and `.codex/`. In a project
without any of those signals it exits with code 2 without installing anything.
In that case, declare the targets explicitly:

```bash
apm install ruhanreis/agent-skills --target claude,copilot,codex
```

| Target | Install location |
| --- | --- |
| `claude` | `.claude/skills/<skill>/` |
| `copilot` | `.agents/skills/<skill>/` |
| `codex` | `.agents/skills/<skill>/` |

Copilot and Codex share the same converged directory and produce no duplication.

### Pinning a version

Each skill release gets a `<skill>-v<version>` tag. Pin it in the fragment to
lock the resolution:

```bash
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript#write-quality-javascript-v1.0.0
```

The consumer's lockfile then records the declared version:

```yaml
name: write-quality-javascript
version: 1.0.0
package_type: hybrid
```

Without a fragment, APM resolves the default branch and warns that the
dependency is loose. There are no `v<version>` tags in this repository: they
would identify an aggregate package, which is not distributed.

## Development

The sources live in `.apm/skills/<skill-name>/`. Each skill contains a `SKILL.md`
and an `apm.yml`, and may include `agents/`, `references/`, `scripts/` or
`assets/` when needed.

The contribution flow — branch, versioning, changelog, validation and release —
is described in [`CONTRIBUTING.md`](CONTRIBUTING.md).

Before publishing a change:

```bash
npm install
node scripts/validate-skills.mjs
node scripts/check-skill-versions.mjs
```

`node scripts/validate-skills.mjs` checks the manifests, the frontmatter, the
SemVer validity of the versions, the paths referenced by the skills, the
agreement between each skill's most recent `CHANGELOG.md` entry and the version
in its `apm.yml`, and the absence of aggregate manifests at the root. It lists
every problem in a single run and exits with a non-zero code on any failure.

`node scripts/check-skill-versions.mjs` compares each skill against its most
recent tag and fails when a file changed without a bump to `version` in
`apm.yml`. A skill that has no tag yet is skipped.

Both run in CI on every pull request, via `.github/workflows/validate.yml`.

`apm audit --ci` and `apm pack` do not apply here. Both operate on a root
manifest, which does not exist.

To publish a new version of a skill:

1. Change the skill and classify the change as `major`, `minor` or `patch`.
2. Update `version` in that skill's `apm.yml`.
3. Record the change in `CHANGELOG.md`, as a `### [<version>] - <YYYY-MM-DD>`
   entry at the top of the `## <skill>` section.
4. Run `node scripts/validate-skills.mjs`.
5. Install the skill's directory into a temporary consuming project and check the
   deployed files and the version recorded in the lockfile.
6. Commit, merge and create the `<skill>-v<version>` tag.
