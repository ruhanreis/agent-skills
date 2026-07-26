# OpenSpec CLI and Commands

Command surface used by the flow. Every command accepts `--help`; verify flags against the installed version before relying on them.

## Running the CLI

| Situation | Command |
| --- | --- |
| CLI already installed | `openspec <command>` |
| No global install | `npx -y @fission-ai/openspec@latest <command>` |
| Global install requested by the user | `npm install -g @fission-ai/openspec@latest` |

OpenSpec requires Node.js 20.19.0 or newer.

## Setup

| Command | Use |
| --- | --- |
| `openspec init [path] [--tools <list>] [--profile <profile>] [--force]` | Initialize OpenSpec in a project. Approval required; it writes agent instruction files. |
| `openspec update [path] [--force]` | Refresh instruction files after upgrading the CLI. Approval required. |
| `openspec config profile [preset]` | Show or set the workflow profile (standard or extended). |

## Inspection

| Command | Use |
| --- | --- |
| `openspec list [--specs\|--changes] [--sort <recent\|name>] [--json]` | See in-flight changes and existing specs. |
| `openspec status [--change <id>] [--json]` | Report artifact completion for a change. |
| `openspec show [item] [--type <change\|spec>] [--deltas-only] [--requirements] [--json] [--no-interactive]` | Read a change or spec. |
| `openspec doctor [--json]` | Check project and reference health. |
| `openspec view` | Interactive dashboard; avoid in non-interactive runs. |

Pass `--json` and `--no-interactive` when parsing output or running unattended, so no command blocks on a prompt.

## Authoring

| Command | Use |
| --- | --- |
| `openspec new change <id> [--description <text>] [--goal <text>] [--schema <name>] [--json]` | Scaffold a change directory. |
| `openspec instructions [artifact] [--change <id>] [--json]` | Get the schema's instructions for the next artifact. |
| `openspec templates [--schema <name>] [--json]` | Resolve template paths for the active schema. |
| `openspec schemas [--json]` | List available workflow schemas. |

## Validation

```bash
openspec validate <change-id> --strict
openspec validate --changes --strict --no-interactive
openspec validate --all --strict --json
```

Run `--strict` at the end of proposal authoring and again before archiving. Fix the artifacts; do not drop `--strict` to make a run pass.

## Archival

```bash
openspec archive <change-id> --yes
```

| Flag | Use |
| --- | --- |
| `-y, --yes` | Skip confirmation prompts, including the prompt for unchecked tasks. Only pass it once tasks are genuinely complete. |
| `--skip-specs` | Archive without merging deltas. Tooling-only changes with no capability deltas. |
| `--no-validate` | Do not use. |

Archival validates the proposal, validates the deltas, applies renames, removals, modifications, and additions to `openspec/specs/`, re-validates the rebuilt spec, and moves the change to `openspec/archive/YYYY-MM-DD-<change-id>/`. It aborts rather than overwriting an existing archive directory.

## Slash commands

Available when the host tool integrates OpenSpec. Standard profile:

| Command | Stage |
| --- | --- |
| `/opsx:propose <description>` | Create the change and its planning artifacts |
| `/opsx:apply` | Implement the tasks |
| `/opsx:sync` | Sync delta specs to main specs before archiving |
| `/opsx:archive` | Finalize and archive |

Extended profile adds `/opsx:explore` for investigation before committing, `/opsx:new` to scaffold without artifacts, `/opsx:continue` to build one artifact at a time, `/opsx:ff` to build all artifacts at once, `/opsx:verify` to check the implementation against the artifacts, `/opsx:bulk-archive` for several completed changes, and `/opsx:onboard` for a guided walkthrough.

Typical sequences:

- Fast: `/opsx:propose` → `/opsx:apply` → `/opsx:archive`
- Exploratory: `/opsx:explore` → `/opsx:propose` → `/opsx:apply` → `/opsx:archive`
- Granular: `/opsx:new` → `/opsx:continue` (repeated) → `/opsx:apply` → `/opsx:verify` → `/opsx:archive`

## Troubleshooting

| Symptom | Action |
| --- | --- |
| `openspec` not found | Use `npx -y @fission-ai/openspec@latest`; ask before installing globally. |
| Command hangs waiting for input | Add `--no-interactive`, `--json`, or the explicit item name. |
| Validation fails on a `MODIFIED` requirement | Compare the header against `openspec show <capability> --type spec`. |
| Archive refuses on incomplete tasks | Finish the tasks or record why they were dropped; do not force with `--yes` to hide unfinished work. |
| Archive aborts on a directory conflict | An archive for that id and date exists; resolve it with the user instead of deleting either directory. |
| Unexpected flags or missing commands | The installed version differs; check `openspec --version` and `openspec <command> --help`. |
