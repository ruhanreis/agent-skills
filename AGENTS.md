# Repository Guidelines

## Purpose

Maintain a portable APM package containing reusable skills for the development team. Treat `.apm/skills/` as the source of truth for skills and the root `apm.yml` as the manifest of the aggregate package.

## Structure

- Keep each skill in `.apm/skills/<skill-name>/`.
- Require a `SKILL.md` and an `apm.yml` file in every skill.
- Treat every `.apm/skills/<skill-name>/` directory as an installable APM package in its own right, not only as a folder inside the aggregate.
- Use `agents/openai.yaml` for interface metadata.
- Store detailed documentation in `references/`, deterministic automation in `scripts/`, and files used in generated outputs in `assets/`.
- Do not edit or commit artifacts from `build/`, `dist/`, `apm_modules/`, or `node_modules/`.
- Keep the package version, description, license, and identity consistent between the root `apm.yml` and `plugin.json`.
- Add a per-skill `plugin.json` only when that skill is distributed as a plugin of its own.

## Versioning

- Use SemVer for the aggregate package and for each skill independently.
- Declare a skill's own version in its `apm.yml`; the root manifest versions the aggregate only.
- Never add `version` to `SKILL.md` frontmatter.
- Increment a skill's version whenever its behavior, instructions, or distributed resources change.
- Increment the aggregate version when the distributed structure of the full set changes, and create the matching `v<version>` tag when that snapshot is actually published.
- Tag a skill release as `<skill-name>-v<version>`, matching the `name` and `version` declared in that skill's `apm.yml`.
- Reserve `v<version>` tags for releases of the aggregate package.

## Editing Skills

- Use lowercase kebab-case for both the directory name and the `name` field, with a maximum of 64 characters, and keep them identical.
- Limit `SKILL.md` frontmatter to `name` and `description`.
- Write the `description` to explain what the skill does and the concrete contexts in which it should trigger.
- Keep `SKILL.md` concise and procedural; move extensive details to references linked directly from the main file.
- Do not duplicate content between `SKILL.md` and `references/`.
- Update `agents/openai.yaml` when the skill's name, scope, or purpose changes.
- Preserve existing licenses, attribution, and notices when importing or modifying third-party content.
- Do not add a `README.md`, changelog, or installation guide inside an individual skill directory.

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
apm audit --ci
apm pack --dry-run --verbose
```

`scripts/validate-skills.mjs` checks manifest presence, name agreement between directory, manifest, and frontmatter, SemVer validity, frontmatter shape, YAML and JSON validity, referenced paths, and version agreement between the root `apm.yml` and `plugin.json`. It reports every problem in a single run and exits non-zero on any failure. Treat a failure as a delivery blocker.

Additionally:

- Confirm that a skill whose distributed content changed also had its version incremented.
- When the distribution structure changes, generate a bundle with `apm pack --archive` and install it in a temporary consumer project.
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
