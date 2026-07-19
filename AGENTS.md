# Repository Guidelines

## Purpose

Maintain a portable APM package containing reusable skills for the development team. Treat `.apm/skills/` as the source of truth for skills and `apm.yml` as the package's primary manifest.

## Structure

- Keep each skill in `.apm/skills/<skill-name>/`.
- Require a `SKILL.md` file in every skill.
- Use `agents/openai.yaml` for interface metadata.
- Store detailed documentation in `references/`, deterministic automation in `scripts/`, and files used in generated outputs in `assets/`.
- Do not edit or commit artifacts from `build/`, `dist/`, or `apm_modules/`.
- Keep the package version, description, license, and identity consistent between `apm.yml` and `plugin.json`.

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
apm audit --ci
apm pack --dry-run --verbose
```

Additionally:

- Validate the YAML in `apm.yml`, skill frontmatter, and `agents/openai.yaml`.
- Validate the JSON in `plugin.json`.
- Confirm that every path referenced by a `SKILL.md` file exists.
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
