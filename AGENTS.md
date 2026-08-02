# Repository Guidelines

## Purpose

Maintain a catalog of independently versioned APM skill packages for the development team. Treat `.apm/skills/` as the source of truth, and every `.apm/skills/<skill-name>/` directory as a complete package that stands on its own.

This repository has no aggregate package. There is no root `apm.yml` and no root `plugin.json`, and neither should be reintroduced: a root manifest brings back a version number for the whole set that has to be justified on every change, plus a second tag convention living alongside the per-skill one. Installing the whole repository still works — APM discovers the skills without a manifest — but it is a convenience, not a versioned artifact.

## Structure

- Keep each skill in `.apm/skills/<skill-name>/`.
- Require a `SKILL.md` and an `apm.yml` file in every skill.
- Use `agents/openai.yaml` for interface metadata.
- Store detailed documentation in `references/`, deterministic automation in `scripts/`, and files used in generated outputs in `assets/`.
- Do not edit or commit artifacts from `build/`, `dist/`, `apm_modules/`, or `node_modules/`.
- Do not add an `apm.yml` or a `plugin.json` at the repository root.
- Add a per-skill `plugin.json` only when that skill is distributed as a plugin of its own.

## Versioning

- Use SemVer for each skill independently.
- Declare a skill's version in its own `apm.yml`, the only place a version belongs.
- Never add `version` to `SKILL.md` frontmatter.
- Increment a skill's version whenever its behavior, instructions, or distributed resources change.
- Record every version in the repository's root `CHANGELOG.md`, under that skill's `## <skill-name>` section, as a `### [<version>] - <YYYY-MM-DD>` entry placed above the previous one. Keep the sections in alphabetical order and the entries in descending version order.
- Add the changelog entry in the same change that increments the version. The newest entry in a skill's section must always match the `version` in its `apm.yml`.
- Tag a skill release as `<skill-name>-v<version>`, matching the `name` and `version` declared in that skill's `apm.yml`.
- Do not create `v<version>` tags; they denoted releases of the aggregate package, which no longer exists.

## Editing Skills

- Use lowercase kebab-case for both the directory name and the `name` field, with a maximum of 64 characters, and keep them identical.
- Limit `SKILL.md` frontmatter to `name` and `description`.
- Write the `description` to explain what the skill does and the concrete contexts in which it should trigger.
- Keep `SKILL.md` concise and procedural; move extensive details to references linked directly from the main file.
- Do not duplicate content between `SKILL.md` and `references/`.
- Update `agents/openai.yaml` when the skill's name, scope, or purpose changes.
- Preserve existing licenses, attribution, and notices when importing or modifying third-party content.
- Do not add a `README.md`, a changelog, or an installation guide inside an individual skill directory. The directory is the distributed unit, so every file in it lands in the consumer project; the history of all skills lives in the root `CHANGELOG.md`.

## Imports and Synchronization

- Read every `SKILL.md` and every required reference completely before importing a skill.
- Record the source repository and commit in `README.md`.
- For a literal synchronization, compare the imported files' hashes with the source.
- If local adaptations are made, document them in the pull request and do not present the files as identical copies of the source.

## Validation

Before delivering changes, run:

```bash
npm install
node scripts/validate-skills.mjs
node scripts/check-skill-versions.mjs
```

`scripts/validate-skills.mjs` checks manifest presence, name agreement between directory, manifest, and frontmatter, SemVer validity, frontmatter shape, YAML validity, referenced paths, the agreement between each skill's newest `CHANGELOG.md` entry and its `apm.yml` version, and the absence of aggregate manifests at the root. It reports every problem in a single run and exits non-zero on any failure. Treat a failure as a delivery blocker.

`scripts/check-skill-versions.mjs` compares each skill against its most recent `<skill-name>-v*` tag and fails when files changed without the `apm.yml` version being incremented. It needs full history and tags, so a shallow clone will not do. A skill with no tag yet is skipped.

Both run in CI on every pull request via `.github/workflows/validate.yml`.

`apm audit --ci` and `apm pack` do not apply to this repository. Both operate on a root manifest, which no longer exists; `apm pack` exits with an error and `apm audit --ci` reports a deleted manifest. Do not reintroduce a root `apm.yml` to make them run.

Additionally:

- Confirm that a skill whose distributed content changed also had its version incremented.
- When a skill's distributed content changes, install that skill's directory into a temporary consumer project and confirm the deployed files and the version recorded in the lockfile.
- If the APM CLI is unavailable, report the pending validation; do not install tools globally unless necessary.

## Review and Delivery

- Inspect the status and diff before and after making changes.
- Preserve existing and unrelated changes.
- Before editing files, create and switch to a short, descriptive work branch when the current branch is `main` or `master`.
- Never commit or push directly to `main` or `master`.
- Do not include secrets, tokens, local files, or generated artifacts.
- Keep changes focused and update `README.md` when the skill catalog, installation process, or provenance changes.
- Run all applicable tests and validation commands before committing. Treat any failure as a delivery blocker.
- After all tests and validations pass, commit the changes and push the work branch without requesting additional confirmation.
- Do not skip or disable Git hooks. Do not create tags or releases without an explicit request.
