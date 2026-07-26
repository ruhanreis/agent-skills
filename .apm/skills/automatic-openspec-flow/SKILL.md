---
name: automatic-openspec-flow
description: Drive the OpenSpec spec-driven workflow end to end without stopping between stages, covering change detection, proposal artifacts, delta specs, strict validation, task implementation, verification, and archival. Use whenever a repository contains an `openspec/` directory or the user asks for OpenSpec, spec-driven development, a change proposal, delta specs, `openspec validate`, `openspec archive`, or the `/opsx:` commands.
---

# Automatic OpenSpec Flow

Run the full OpenSpec lifecycle as one continuous flow: propose, apply, verify, archive. Advance stage by stage without asking for permission to continue, and stop only for a genuine blocker.

## 1. Establish the OpenSpec context

1. Confirm the project is OpenSpec-managed: look for `openspec/` with `specs/`, `changes/`, and `archive/` at the repository root.
2. Resolve the CLI before running commands. Prefer an existing `openspec` binary, otherwise `npx -y @fission-ai/openspec@latest`. OpenSpec requires Node.js 20.19.0 or newer; report a lower runtime as a blocker instead of downgrading the flow.
3. Read the repository's own instruction files (`AGENTS.md`, `CLAUDE.md`, `openspec/AGENTS.md`, `openspec/project.md`) and honor them over these defaults when they conflict.
4. Inspect current state with `openspec list`, `openspec status`, and `openspec doctor` before creating anything.
5. Never run `openspec init` or `openspec update` on an existing project without explicit user approval; both rewrite instruction files.
6. Detect the active profile with `openspec config profile`. Use `/opsx:` slash commands when the host tool exposes them, and the equivalent CLI commands otherwise. See [references/openspec-cli.md](references/openspec-cli.md).

## 2. Decide whether a change is warranted

1. Open a change when the work adds, alters, or removes observable behavior, contracts, or capabilities.
2. Skip the change lifecycle for typos, formatting, comments, and mechanical refactors that keep every requirement identical; state that you skipped it and why.
3. Keep one intent per change. Split a request that mixes unrelated intents into separate changes and sequence them.
4. Resume an in-flight change that already covers the request instead of opening a duplicate. Finish or explicitly park the current change before starting another.

## 3. Propose

1. Name the change in lowercase kebab-case with a verb-led id such as `add-user-auth`, `update-payment-retry`, or `remove-legacy-export`. Match the id to the working branch name when the repository requires a dedicated branch.
2. Scaffold with `/opsx:propose <description>`, or `openspec new change <id>` followed by `openspec instructions` when driving the CLI directly.
3. Write the artifacts the schema requires: `proposal.md` for why and what, `tasks.md` as an ordered checklist, `specs/<capability>/spec.md` for the deltas, and `design.md` only when the technical approach carries real risk or alternatives.
4. Ground the deltas in the current specs. Read the affected `openspec/specs/<capability>/spec.md` first so existing behavior lands under `## MODIFIED Requirements` rather than being duplicated under `## ADDED Requirements`.
5. Follow the artifact and delta rules in [references/change-artifacts.md](references/change-artifacts.md).
6. Run `openspec validate <change-id> --strict` and fix every finding before writing code. Treat a validation error as a defect in the artifacts, never as a reason to relax validation.
7. Summarize the proposal in a few lines and continue to implementation. Pause for approval only when scope is ambiguous, the change is destructive or irreversible, or it forces a dependency, security, or public contract decision.

## 4. Apply

1. Implement `tasks.md` in order, and mark each task `- [x]` as it lands so progress stays recoverable.
2. Keep the code aligned with the deltas. When implementation reveals the spec is wrong, update the change artifacts first, re-run `openspec validate <change-id> --strict`, and only then continue coding.
3. Never edit `openspec/specs/` directly during a change; main specs are updated only by archival.
4. Apply the repository's other applicable skills and standards to the code you write, including branch, test, lint, and audit gates.
5. Keep the change scoped: work outside `tasks.md` belongs in a new task or a separate change.

## 5. Verify

1. Confirm every task in `tasks.md` is checked, or record why a task was dropped in `proposal.md`.
2. Run `openspec validate <change-id> --strict` again after the final edit.
3. Run the repository's required checks for the touched code and treat any failure as a delivery blocker.
4. Run `/opsx:verify` when the extended profile is active, and reconcile each mismatch it reports before archiving.

## 6. Archive

1. Archive only after implementation and verification pass: `openspec archive <change-id> --yes`.
2. Use `--skip-specs` only for a change that legitimately carries no capability deltas, such as tooling or dependency work.
3. Never pass `--no-validate`, never move or edit `openspec/archive/` by hand, and never hand-merge deltas into `openspec/specs/`.
4. If archival aborts on a naming conflict or a merge conflict, resolve the conflict in the change artifacts and re-run the command.
5. Review the resulting diff in `openspec/specs/` and `openspec/archive/YYYY-MM-DD-<change-id>/`, then commit it with the implementation.

## Abandon a change deliberately

Do not silently delete a change directory. Report why the change is being dropped, get user approval, remove `openspec/changes/<change-id>/`, and confirm that no code from the change was left behind.

## Report the flow

Close with the change id, the stage reached, the capabilities and requirements touched, validation and check results, the archive path when archived, and any blocker that stopped the flow.
