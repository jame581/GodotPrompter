# GodotPrompter — Contributor Guidelines

## Project Overview

This is a **documentation/skills repository**. There is no application build/lint, but `node scripts/validate-skills.mjs` checks SKILL.md frontmatter, cross-references, and structure — `validate.yml` runs it plus `npm test` on every PR and push to `master` (the hook tests also run on Windows), and `release.yml` again on the tag. Otherwise, changes are validated by reading skills, verifying code examples in Godot 4.3+, and running the agent integration tests in `tests/agent-integration/TEST_PLAN.md`.

## Supported Platforms

- Claude Code (primary — tool names are canonical)
- GitHub Copilot CLI
- Antigravity (IDE + `agy` CLI) — succeeds Gemini CLI, which Google retired on 2026-06-18
- Codex
- Cursor
- OpenCode
- Grok Build

## Conventions

- Skills use Claude Code tool names as the canonical reference
- Tool mapping files live in `skills/using-godot-prompter/references/` (Antigravity, Codex, Copilot, Cursor, plus the legacy `gemini-tools.md`); OpenCode's is in `.opencode/`, Grok Build has none
- GDScript follows the [Godot style guide](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_styleguide.html) — snake_case functions/variables, PascalCase classes
- C# follows [Godot C# conventions](https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/c_sharp_style_guide.html) — PascalCase methods matching the Godot API
- Target Godot 4.3+ minimum — no deprecated methods

## Repository Rules

The layout is self-evident from `ls`; these constraints are not:

- **SKILL.md size:** keep under 16 KB. `validate-skills.mjs` errors at ≥ 16 KB (fails CI) and warns at ≥ 15.5 KB. Overflow goes in `references/` as load-on-demand deep dives (Pattern X).
- **Two hook directories:** `hooks/` (root) ships to plugin users — the SessionStart routing card. `scripts/hooks/` is repo development tooling wired via `.claude/settings.json`: `validate-skill-on-edit.mjs` re-validates after an Edit/Write of `skills/*/SKILL.md` or `agents/*.md` only, and surfaces errors, not warnings — after editing a `references/*.md`, run the validator yourself. Never merge them.
- **No dependencies or lockfile in the repo root.** A lockfile beside the root `package.json` makes Claude Code run a package install at plugin install, which Anthropic's plugin directory holds. Tokenizer dependencies live in `scripts/` (`npm ci --prefix scripts`). The plugin scan's two medium missing-lockfile findings are accepted — do not "fix" them.
- **Card regions:** `using-godot-prompter` (`SESSION-CARD`) and `godot-mentor` (`MENTOR-CARD`) contain marker-delimited regions the hook injects verbatim. `validate-skills.mjs` enforces markers, uniqueness, non-emptiness, and a 3 KB cap. Edit the region, never a copy — and never paste the marker strings into a fenced example, which trips `card-marker-duplicate`.
- **The hook does not reach subagents.** `SessionStart` fires on startup/resume/clear/compact only. A `## GodotPrompter` section in the project's agent instructions file is what subagents read. The offer to add one probes every file a supported host loads (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`, the rules directories) and is suppressed for good by `"section_offer": "declined"` in the project's `~/.godot-prompter/state/` file — probing one filename nagged agent-agnostic repos forever (#15). The probe is deliberately host-agnostic: a section in *any* of those files silences the offer on *every* host, trading a subagent that may stay uninstructed on a host that does not read that file against nagging a repo that has already documented the rule.
- **Hook changes require `npm run test:hooks`.** `node --test tests/hooks/` does *not* work on Node 24 or later (still true on 26, which CI uses) — a directory argument is imported as a module.
- **`AGENTS.md` / `GEMINI.md`** are root @-imports that re-export `using-godot-prompter` for Codex and Antigravity — edit the skill, not these.
- **Two files are generated — never hand-edit them.** `.codex/agents/godot-prompter/*.toml` comes from `agents/*.md` (`npm run sync:codex-agents`); `skills/index.json` comes from skill/agent frontmatter and Related-skills lines (`npm run build:skill-index`). `npm test` fails if either is stale.
- **`.github/workflows/release.yml`** is tag-triggered: it validates, creates the GitHub release, publishes the `plugin-bundle` branch, and opens marketplace PRs.
- **Anthropic's plugin directory and both marketplaces (`skillsmith`, `godot-prompter-marketplace`) install from the `plugin-bundle` branch, not `master`.** `release.yml`'s marketplace PRs set `"ref": "plugin-bundle"` on the entry, so Claude Code and Copilot CLI marketplace installs get only released content; Cursor, Codex, OpenCode, Antigravity, Grok and local clones still read `master`. The directory counts every file in the plugin folder and holds a version for review above 512 files (`BINARIES_NOT_INSPECTED`); `master` is over that because of `evals/`, `docs/` and `tests/`. `scripts/build-directory-bundle.mjs` copies only what Claude Code loads plus README/LICENSE/PRIVACY/SECURITY, and `npm test` fails if the bundle breaks the directory's file-count or 256 KiB limits. A new shipped top-level path must be added to its `INCLUDE` list. Never push to `plugin-bundle` by hand.
- **`.github/workflows/plugin-scan.yml`** runs the HOL plugin-scanner (the awesome-ai-plugins listing check) on every push to `master` and every PR, and fails below 80/100 or on any high finding. It flags a full-access sandbox mode, a never-ask approval policy, or a bypass approval mode written literally in any `.md`/`.json`/`.toml`/`.yml`/`.yaml` file, comments and this file included (patterns: `RISKY_APPROVAL_PATTERNS` in hol-guard's `checks/security.py`), so describe them rather than quoting them. The validator's `scanner-risky-approval` error catches the same text before a push. Every `uses:` must be pinned to a full commit SHA — Dependabot keeps the pins current.
- **`.github/workflows/auto-assign-issues.yml`** assigns the repository owner to every newly opened issue, so it produces a notification.
- **`master` is protected by the `Protect master` repository ruleset** (GitHub settings, not a file): changes land through a pull request with `Validate skills and hooks`, `Hook tests (Windows)` and `scan` green, and the branch cannot be deleted or force-pushed. Renaming one of those jobs means updating the ruleset, or every PR waits on a check that never reports. Repository admins can bypass it.
- **`docs/superpowers/notes/`** holds per-release research notes, the C# parity debt list, and the open follow-ups carried between releases (the newest `*-followups.md`).

## File formats and releases

- Writing or editing a `SKILL.md` or an agent definition → **authoring-godot-prompter-skills**
- Cutting a release or bumping the version → **releasing-godot-prompter** (full command sequence in `CONTRIBUTING.md`)

## Testing

Before merging skill changes:
1. Verify code examples compile and run in Godot 4.3+
2. Ensure C# parity for every GDScript example (unless language-specific)
3. Run agent integration tests from `tests/agent-integration/TEST_PLAN.md` for significant changes

`node scripts/validate-skills.mjs` already enforces frontmatter, cross-references, the size budget, and C# parity — run it rather than checking those by hand. For parity exemptions (`csharp-parity: n/a` markers) see **authoring-godot-prompter-skills**.

Run `npm test` (hook, validator, OpenCode plugin and generated-metadata tests; `npm run validate` is separate) after touching `scripts/validate-skills.mjs` — `tests/validator/` covers the parity marker, including the error path that can fail a release tag. CI also runs `node scripts/validate-skills.mjs --include-fixtures` and requires it to *fail*: `scripts/fixtures/` holds deliberately broken skills, so never repair them, and add one when adding a rule.

`evals/` holds `claude plugin eval` suites — mentor cases `0*`, grill cases `grill-*`, domain-skill pilot cases `skill-*`, skill-routing cases `neg-*` (must not load a skill) and `pos-*` (must load one); `--case` selects one and takes no bracket globs. The `*-in-project` cases stage a `project.godot` so the SessionStart card is injected — the only cases that measure the card — and need `--scaffold`; without it they silently run in an empty workspace. A full mentor run is ~50 min and ~$15 (about 13 min at `-j 3`); the judge must stay `--judge-model sonnet` because the agent runs on Opus and must never self-judge.

Routing evals, after changing when skills load (paid; repeat with `pos-*`):

```bash
claude plugin eval . --case "neg-*" --runs 3 --scaffold --ablation with-without --judge-model sonnet --no-publish
```

`evals/results/` is gitignored, so baselines and results live in `evals/FOLLOWUPS.md`, `evals/GRILL.md`, `evals/SKILLS.md` and `evals/TRIGGERS.md` instead. They are append-only: correct a recorded result with an added line, never by editing it.
