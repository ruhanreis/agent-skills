# Contributing

This repository publishes a catalog of APM skills. `.apm/skills/` is the source
of truth, and every `.apm/skills/<skill-name>/` directory is a complete package
that stands on its own, with its own version, changelog section, and release
tag. There is no aggregate package: nothing here versions the set as a whole.

[`AGENTS.md`](AGENTS.md) holds the normative rules for changing this repository
— structure, naming, versioning, review. This guide describes the workflow
around them and does not restate them. Where the two disagree, `AGENTS.md` wins.

## Setup

Node 20 or newer is required. Install the tooling used by the validators:

```bash
npm install
```

That is the whole toolchain. The skills themselves are Markdown and YAML, with
no build step: what is in `.apm/skills/<skill-name>/` is what the consumer
project receives.

## Workflow

1. Branch off `main`. Name the branch `<type>/<short-description>` in
   kebab-case, matching the commit type: `feat/add-bem-css-skill`,
   `docs/clarify-openspec-reference`. Never commit directly to `main`.
2. Make the change.
3. If a skill's distributed content changed, increment its version and record it
   in the changelog. See [Changing a skill](#changing-a-skill).
4. Run the validators. Treat any failure as a blocker, not as a warning.
5. Commit using [Conventional Commits](https://www.conventionalcommits.org/):
   `feat:`, `fix:`, `docs:`, `ci:`, `chore:`, with a `!` before the colon for a
   breaking change. Write the subject in the imperative mood.
6. Open a pull request whose title follows the same convention. CI runs both
   validators on every pull request.

## Adding a skill

Create `.apm/skills/<skill-name>/` with, at minimum, a `SKILL.md` and an
`apm.yml`. Then:

- Use lowercase kebab-case for the directory name, the `name` in `apm.yml`, and
  the `name` in the `SKILL.md` frontmatter. All three must be identical.
- Keep the `description` identical in `apm.yml` and in the frontmatter. The
  validator compares them.
- Write the `description` to say what the skill does *and* the concrete
  situations that should trigger it. It is the only thing an agent reads when
  deciding whether to load the skill.
- Start the version at `1.0.0`.
- Add a `## <skill-name>` section to [`CHANGELOG.md`](CHANGELOG.md), in
  alphabetical order among the existing sections, with a `### [1.0.0]` entry.
- Add a row to the catalog table in [`README.md`](README.md), and record the
  provenance there if the skill came from another repository.
- Put long-form material in `references/` and link to it from `SKILL.md`
  instead of inlining it. Do not duplicate content between the two.

Optional directories: `agents/` for interface metadata, `scripts/` for
deterministic automation, `assets/` for files used in generated output.

Do not add a `README.md`, a changelog, or an installation guide inside a skill
directory. The directory is the distributed unit, so every file in it lands in
the consumer project.

## Changing a skill

Whenever a skill's behavior, instructions, or distributed resources change, the
same pull request must carry three things together:

1. The change itself.
2. The new `version` in that skill's `apm.yml`, classified as major, minor, or
   patch under SemVer.
3. A `### [<version>] - <YYYY-MM-DD>` entry at the top of that skill's section
   in `CHANGELOG.md`.

The validators enforce all three, from opposite directions: one fails when files
changed since the skill's latest tag without the version being incremented, the
other fails when the newest changelog entry does not match the version in
`apm.yml`. Bumping without recording, and recording without bumping, are both
rejected.

Changes that touch no skill — this guide, the workflow, the validators — need
no version bump and no changelog entry.

## Validating

```bash
npm run validate        # node scripts/validate-skills.mjs
npm run check-versions  # node scripts/check-skill-versions.mjs
```

`validate` covers the static shape of the catalog: manifest presence, name
agreement across directory, manifest, and frontmatter, SemVer validity,
frontmatter keys, YAML validity, paths referenced by a `SKILL.md`, agreement
between each skill's newest changelog entry and its `apm.yml`, and the absence
of aggregate manifests at the root. It reports every problem in one run rather
than stopping at the first.

`check-versions` compares each skill against its most recent `<skill-name>-v*`
tag. It needs full history and tags, so it does nothing useful in a shallow
clone. A skill that has no tag yet is skipped.

Both run in CI through [`.github/workflows/validate.yml`](.github/workflows/validate.yml).

When a skill's distributed content changed, also install that skill's directory
into a scratch consumer project and confirm the deployed files and the version
recorded in `apm.lock.yaml`. The validators check the catalog's consistency;
only an install checks that the package actually resolves. If the APM CLI is
unavailable, say so in the pull request rather than skipping it silently.

`apm audit --ci` and `apm pack` do not apply here. Both operate on a root
manifest, which this repository deliberately does not have.

## Releasing

Releases are cut by a maintainer after merge, by tagging `<skill-name>-v<version>`
against the version already declared in that skill's `apm.yml`. Do not create
tags in a pull request. There are no `v<version>` tags: they would denote a
release of the aggregate package, which does not exist.

## Importing a skill from elsewhere

Read every `SKILL.md` and every referenced file completely before importing.
Record the source repository and commit in `README.md`, and preserve the
original licenses, attribution, and notices — `security-best-practices` ships
its own `LICENSE.txt` for exactly this reason. If you adapt the files, say so in
the pull request and do not present them as identical copies of the source.
