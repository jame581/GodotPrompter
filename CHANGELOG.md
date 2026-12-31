# Changelog

All notable changes to GodotPrompter will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.19.1] - 2026-12-31

A fix release: four community corrections (@rhardouin, #57–#60), each checked against the engine source, and
jump and attack examples that no longer repeat on triggers and sticks.

### Fixed

- **Jump and attack examples** in `input-handling`, `state-machine`, `animation-system` and `godot-code-review` fired on
  every motion event of a held trigger or stick. They now also check `Input.is_action_just_pressed()`, which works
  from Godot 4.3. Run in 4.3, 4.7.2 and 4.8, and the C# versions in 4.8.
- **`input-handling`** (#59) warns that `event.is_action_pressed()` repeats on analog axes, and names
  `Input.is_action_just_pressed_by_event()` for Godot 4.5+.
- **`localization`** (#60): the language menu selects the right entry when the OS locale carries a region (`de_AT`).
- **`gdscript-advanced`** (#57): `!= null` on an object is an object-database lookup, not a pointer compare.
- **`gdscript-patterns`** and **`godot-optimization`** (#59): `filter()` keeps the array type, and typed arrays still
  validate the values they receive.
- **`godot-project-setup`** (#58): on macOS with Godot 4.5+ a headless script check exits with 0 even when the script
  does not parse; search the output for `SCRIPT ERROR` or run the check on Linux.

### Changed

- **Plugin scanner action** in CI updated to v1.2.821 (#46).

## [1.19.0] - 2026-12-26

Adds a skill for the Terrain3D addon, moves the addon skills to their latest releases, and lands five community
fixes.

### Added

- **`terrain3d`** skill for the Terrain3D v1.1.0 addon: setup, height and texture queries, dynamic collision,
  generated terrain, and pitfalls, with `references/` for runtime edits, saving, foliage and navigation. GDScript
  and C#, run in Godot 4.8 with the real addon. Skill count is now 60.
- **`skill-21-terrain3d`** eval case.

### Changed

- **`using-godot-prompter` implementation phase** now says to load a domain skill for plan tasks that
  build a new system, matching the skill's own "When Not to Load a Skill" rules.
- **`limboai`** now covers LimboAI v1.9.0, the first release for Godot 4.8 (4.6–4.7 stay on v1.8.1), with its two
  HSM behaviour changes.
- **`dialogue-manager`** now covers Dialogue Manager v4.3.0: the renamed actionable properties, auto-start options,
  C# line serialization, `\` line joins, and a new `references/skippable-mutations.md`.
- **`phantom-camera`, `popochiu`, `beehave`** re-checked on 2026-12-26: no newer release.
- **Engine notes from the community** (@rhardouin, #49–#53): 2D vertex snapping and occluder visibility, hidden bodies
  that still collide, shader hitches on Compatibility, 2D light limits, touch emulation limits, Android Back, seeds
  across engine versions, 2D shadow masks, Compatibility glow, and physics queries off the main thread.

### Fixed

- **Object pool** in `godot-optimization` (#52): new idle instances are parked before they enter the tree, so they no
  longer collide at the origin.
- **`--check-only`** in the `godot-project-setup` checklist (#51) now comes with `--script`, without which it is
  ignored, and says that scripts using an autoload fail this check.
- **OpenCode pin example** in `.opencode/INSTALL.md` pointed at v1.16.0, which does not load on OpenCode
  2.x (#38); it now names v1.19.0.
- **Addon versions** in `README.md` match the skills again: Popochiu v2.2.2, Phantom Camera v0.12.1.1.

## [1.18.1] - 2026-12-11

Re-checks the Godot 4.8 content against 4.8-stable and refreshes the addon skills.

### Changed

- **4.8-stable re-check.** The rc1 → stable diff changes no fact a skill cites; recorded in
  `docs/superpowers/notes/2026-11-11-godot-4.8-deltas.md`. `godot-mentor` references now say 4.8 was
  re-checked at stable.
- **Phantom Camera v0.12.1.1.** #694 is closed; the skill lists the v0.12 breaking changes (`Vector2`
  dead zones, `ShapeCast3D` third person, `append_look_at_targets()`) and 3D lookahead.
- **Popochiu v2.2.2**, with the new `double_click_delay` setting. LimboAI notes the merged, unreleased
  4.8 support; Beehave and Dialogue Manager status dates refreshed.
- **Confirmed from the final 4.8 migration guide:** Visual Studio 2026 for .NET 10 (`csharp-godot`),
  and the C# break of `DisplayServer.orientation_changed` (`mobile-development`).
- **`rendering-pipeline`:** the trade-off of Static light baking (no specular, no dynamic-object
  shadows onto static geometry).

## [1.18.0] - 2026-11-29

Stops agents writing Godot 3 multiplayer code, from user feedback: the multiplayer skills map the old
RPC keywords and networking calls to Godot 4 and the validator rejects them in examples. Also checks
the web host's COOP/COEP headers, fixes the skill index's related-skill lists, and re-checks the 4.8
content against 4.8-rc1. The 4.8-stable re-check moves to v1.18.1.

### Added

- **Godot 3 → 4 multiplayer translation.** `multiplayer-basics` has a table of the Godot 3 RPC
  keywords and networking calls (`remote`, `master`, `puppet`, `*sync`, `rset`, `rpc_unreliable`,
  `is_network_master`, `NetworkedMultiplayerENet`, the C# attributes) with their Godot 4
  replacements, the full `@rpc` argument order and the C# `[Rpc]` form. Its description names the old
  keywords so porting requests load it.
- **`multiplayer-sync` authority and pitfalls.** The `_enter_tree()` authority pattern and a pitfalls
  table for `MultiplayerSynchronizer` (late authority, spawning outside a spawner, non-authority
  writes, syncing node references).
- **`web-export` checks the host's headers.** The agent runs `curl` against the page and its script
  (or reads `self.crossOriginIsolated`) and ships the no-threads export when COOP/COEP are missing.
- **Validator:** the nonexistent-API denylist errors on Godot 3 RPC keywords and networking calls
  in GDScript examples; a new `related-skills-line-format` error catches a Related line that is not
  a blockquote.
- **Eval `skill-20-multiplayer-godot4-rpc`:** a port of Godot 3 networking code plus a
  server-validated heal. First run: with 1.00, without 0.71, but the skill fired 0/3 (no card
  outside a project), so the delta is not the skill's (`evals/SKILLS.md`).
- **Eval `pos-02-godot3-port-in-project`:** the same port in a scaffolded project. The multiplayer
  skill fires 3/3 with the unchanged card; a proposed "Porting Godot 3 code" card row added nothing
  and was dropped (`evals/TRIGGERS.md`).

### Fixed

- `skills/index.json` dropped related skills whose names start with a digit (`2d-essentials`,
  `3d-essentials`) and gave `multiplayer-basics` and `dedicated-server` no related skills at all;
  the validator's cross-reference check had the same blind spot.
- The `multiplayer-basics` spawn example no longer loads a scene path sent by a client, and spawns
  under a `MultiplayerSpawner`.
- `multiplayer-sync`: the replication editor columns are Spawn and Replicate (Never / Always / On
  Change); `references/client-prediction.md` drops input RPCs that reach a non-server peer.
- Godot 4.8 rows re-checked against 4.8-rc1 (`7c97c297`): all still hold.
- README: validator rule table, `multiplayer-*` and `web-export` rows, hook test count (55).

### Not verified

- The GDScript changed in this release was not parsed in a Godot build; the changed C# compiles
  against `Godot.NET.Sdk` 4.3.0.
- `skill-18-web-export` re-run: with 0.83, without 1.00 (one run did not name COOP/COEP).

## [1.17.0] - 2026-11-12

Refreshes the Dialogue Manager addon skill to 4.x and adds Godot 4.8 coverage, checked against
4.8-beta3 and to be re-verified at 4.8-stable in v1.17.1. Skills now load only when a new system is being
built, not when an existing one is extended (#18), and `godot-grill` asks its questions interactively
where the host has a question tool.

### Added

- **`godot-grill` asks its questions interactively where the host has a question tool.**
  Rounds go through Claude Code `AskUserQuestion`, OpenCode `question`, Copilot `ask_user`, Codex
  `request_user_input`, Cursor or Grok when the tool is in the tool list. Each round asks at most 4
  questions with the recommended answer first, and prints a "Decided so far" table afterwards
  (recommended, alternative or custom). Elsewhere, in subagents and in non-interactive runs, it
  falls back to numbered text rounds. Claude Code's limits (docs and a non-interactive run) and
  OpenCode's schema (from its binary) are checked; the interactive path has not been run live; other
  hosts' facts are third-party.
- **Godot 4.8 callouts, checked against 4.8-beta3** (re-verified at 4.8-stable in v1.17.1).
  - Editor and addons: `EditorContextMenuPlugin._get_menu_options()` replaces `_popup_menu()`, main
    screens become docks, **Project Settings → Addons → Plugins**, and **Setup Android Build...**,
    each with a 4.3–4.7 path kept.
  - .NET 10 is the minimum target framework for 4.8 projects; `csharp-godot`, `godot-project-setup`
    and `mobile-development` list the TFM per Godot version.
  - Behaviour warnings in `input-handling`, `godot-ui`, `mobile-development` and `gdscript-patterns`
    (joypad input while unfocused, focus and fullscreen defaults, `SensorOrientation`,
    `ONREADY_WITH_CAST`).
  - New APIs, each labelled `(Godot 4.8+)`: allocation-free space queries and
    `get_velocity_at_position()`, Makima interpolation, contact shadows, multi-bounce AO, `Trail3D`,
    `VisualShaderGroup`, theme sounds, `resize_font_to_fit`, touch long-press, preferred locales,
    debug-symbol export, new texture import options and resumable HTTP downloads.
  - `godot-mentor`'s editor references now span Godot 4.3 to 4.8.
- **Question-tool rows** in every tool-mapping file (`AskUserQuestion` → each host's tool, unverified
  hosts marked) and in OpenCode's INSTALL.md.
- **README "Using fewer skills"**: a per-host table of ways to turn off or not install one skill.
- **Evals:** `neg-01`..`neg-05` (over-triggering inside an existing project), `pos-01` (a new system
  with the design given routes to the domain skill), `skill-19-godot-48-changes`, and
  `evals/TRIGGERS.md` for their results.

### Changed

- **Skills load for new systems, not for work inside existing ones** ([discussion #18](https://github.com/jame581/GodotPrompter/discussions/18)).
  The session card and the bootstrap now say when *not* to load a skill: to change or extend a
  system the project already has, follow the project's code; a bug fix starts there too; docs,
  generic CI and repo tooling with no Godot content need no skill. The SessionStart hook also names
  the skill index by its absolute path.

  **If you added a `## GodotPrompter` section to your agent instructions file earlier**, its line
  still carries the old blanket rule. Replace it with:

  ```
  Invoke the matching `godot-prompter:*` skill before building a new Godot system; to change or extend an existing one, follow the project's code.
  ```

  The hook's offer to add that section, and `godot-brainstorming`'s template for it, use the new
  wording.
- **Addons refreshed:** Dialogue Manager 3.x → **4.2.0** (a rewrite of the skill, with a migration
  reference for 3.x projects), Popochiu **2.2.1**, Phantom Camera **0.11.0.4**, LimboAI **1.8.1** and
  Beehave **2.9.3**. Each addon skill states its Godot 4.8 status; none of the five confirms 4.8 yet,
  and LimboAI 1.8 is reported broken on 4.8.
- **Slimmer bootstrap for Codex and Antigravity.** Host install notes and the skill index move from
  `using-godot-prompter` to its `references/`, and `AGENTS.md` no longer imports `copilot-tools.md`.
  Always-loaded bytes: Codex 15,272 → 9,083 B (−40.5%), Antigravity 19,064 → 10,690 B (−43.9%).
- **Descriptions and agents narrowed to new systems.** Gameplay, architecture, brainstorming and
  grill descriptions and the agent definitions now point at building or replacing a system, not
  extending one. Overlong descriptions were trimmed, but the total is 8,862 characters, up from 8,660
  in v1.16.1, because `web-services` and others gained concrete trigger words.
- **`web-services` description** names its triggers (HTTPRequest, downloads, REST/JSON, WebSocketPeer
  clients) and points game networking and browser export at their own skills.
- **Pattern X moves:** `export-pipeline` (Windows resource editing), `physics-system` (query detail)
  and `assets-pipeline` (animation import) move a section each to `references/`.
- **OpenCode bootstrap** names the `using-godot-prompter` directory, so its `references/` resolve.

### Fixed

- **Correctness:** `multiplayer-sync` client prediction guards input by the controlling peer, does not
  store host inputs, and no longer claims stored `delta` makes replay frame-rate independent;
  `save-load` C# JSON saves the same fields as GDScript; `dependency-injection`'s `StubAudio` type
  error; `addon-development` dock API version-guarded; a duplicate `dedicated-server` checklist.
- **Click-paths:** animation retargeting, plugin testing (Build button, Execute Script).
- **Deferred minors** from the v1.16.0 follow-ups across particles, 3D, rendering, shaders, web,
  scripting, camera, HUD, XR and testing skills.
- **Dialogue Manager C#:** connecting the GDScript responses menu now wraps the `RefCounted` argument
  in `DialogueResponse` instead of casting it, which threw at runtime.

## [1.16.1] - 2026-11-09

### Fixed

- **The OpenCode plugin loads on OpenCode 2.x** ([#38](https://github.com/jame581/GodotPrompter/issues/38)).
  OpenCode 2 replaced the plugin API and rejected ours with "Plugin must export a default definition
  with an id and an effect or setup function". `.opencode/plugins/godot-prompter.js` now
  default-exports a 2.x definition (`id` + `setup`) that adds the skills through a skill transform
  and the bootstrap through the session `context` hook. It keeps the 1.x hooks as `server` and as
  the named export. Checked on OpenCode 2.1.4, 1.18.29 and 1.18.20, and `npm test` now covers both
  entrypoints.

### Changed

- **CI actions bumped** (#40): `hashgraph-online/ai-plugin-scanner-action` 1.2.718 → 1.2.811 and
  `actions/setup-node` to v7.1.0, both still pinned to full commit SHAs.

## [1.16.0] - 2026-10-22

Three new skills (59 in all), a C# method-body check of every code block, and a first prose audit of
the 56 existing skills. 61 C# errors and 349 wrong prose claims were fixed.

### Added

- **A plugin-only branch for Anthropic's plugin directory.** The directory held every version for
  a reviewer (`BINARIES_NOT_INSPECTED`) because the repository root, which is the plugin folder,
  tracks more than 600 files and the limit is 512. The release workflow now commits a bundle of only what
  Claude Code loads (skills, agents, the SessionStart hook, the manifest and icon, README, LICENSE,
  PRIVACY, SECURITY: 295 files) to the `plugin-bundle` branch, and the directory submission follows
  that branch. README links to files left out of the bundle point at the release tag on GitHub.
  `npm test` checks the bundle against the directory's file-count and file-size limits.
- **Marketplace installs follow the release bundle.** The marketplace PRs that `release.yml` opens
  now set `"ref": "plugin-bundle"` on the `godot-prompter` entry in `skillsmith` and the legacy
  `godot-prompter-marketplace`, and wait for the bundle job. Claude Code and Copilot CLI installs
  from either marketplace get the released tree instead of whatever is on `master` between
  releases. Both hosts were checked installing from the branch. Cursor, Codex, OpenCode,
  Antigravity, Grok and local clones still install from `master`.
- **`web-services`** — calling HTTP and WebSocket backends: one `HTTPRequest` per request with
  `await`, a reusable JSON API client autoload, transport result vs HTTP status, JSON numbers
  parsing as floats, downloads with progress, image loading, form and multipart uploads, TLS and
  keeping privileged keys off the client, retries with backoff, cancellation, token refresh, and a
  `WebSocketPeer` client. References: `rest-client-patterns.md`, `downloads-and-uploads.md`.
- **`rendering-pipeline`** — project-level rendering decisions that 3d-essentials did not cover:
  renderer per platform, a lighting strategy table and light budgets per renderer, anti-aliasing
  and 3D resolution scaling with the renderer each mode actually supports (checked against the
  4.7.2 renderer source: FSR 1 and 2 are Forward+ only), SubViewport update modes, shader stutter,
  rendering stats and debug draw. Reference: `graphics-settings.md` (preset menu with persistence).
- **`web-export`** — the browser target, promoted from a row in export-pipeline: preset options and
  defaults, threads vs no threads and the COOP/COEP headers, itch.io / GitHub Pages / own-server
  hosting, the PWA header workaround, `JavaScriptBridge`, `user://` persistence in IndexedDB,
  autoplay and sample playback, input gestures, and load size. GDScript only, because C# projects
  cannot export to Web in Godot 4. References: `hosting.md`, `javascript-bridge.md`.

- **export-pipeline** gained `references/steam-release-planning.md` (#32, closes #30): the release
  side of shipping on Steam, which the upload-focused distribution reference left out. The 21-day
  app-fee wait, the two-week Coming Soon minimum, store page and build review lead times, a
  backwards timeline from a launch date, store and library asset sizes, demo and Next Fest rules,
  discount cooldowns and wishlist emails, and when a Godot game needs the Steamworks API at all.
  Each section names the Steamworks page its values come from.
- **Issue auto-assignment.** `.github/workflows/auto-assign-issues.yml` assigns the repository owner
  to every newly opened issue, so a new issue produces a notification instead of arriving unassigned.
- **Marketplace README count sync.** The skillsmith and godot-prompter-marketplace READMEs had
  drifted to 41 and 44 skills because a release only bumped `marketplace.json`.
  `scripts/sync-marketplace-readme.mjs` rewrites the skill and agent counts between comment markers;
  `release.yml` runs it in both marketplace PR steps and `bump-version.mjs` runs it for local sibling clones.

### Fixed

- **export-pipeline** told readers to disable web threads with `rendering/threads/thread_model=0`.
  Threads are an export preset option (`variant/thread_support`, off by default since 4.3).
- **3d-essentials** said LightmapGI requires Forward+. It plays on all three renderers and only
  bakes in a Forward+ or Mobile editor; the renderer comparison now shows SSAO in Compatibility from 4.6.
- **C# method-body check.** 513 of 517 C# blocks were compiled to method bodies against
  `Godot.NET.Sdk` 4.7.2 (the other 4 are pseudo-code or deliberately wrong) and every "name does not
  exist" error was triaged. **61 real errors were fixed in 13 skills**; the worst were
  `godot-testing` and `event-bus` calling gdUnit4 APIs that do not exist (a `GdUnit4.GdUnitTestSuite`
  base class, a mocking API, `.WithArgs` on `IsEmitted`), `limboai` using `LimboHSM` / `Anystate` for
  the generated `LimboHsm` / `ANYSTATE`, and a `Basis.IsOrthonormal()` call GodotSharp does not have.
  `gdUnit4.api` is pinned to 4.3.1 for Godot 4.3 (5.x needs 4.4+). Method and counts:
  `docs/superpowers/notes/2026-10-21-csharp-body-check.md`.
- **Prose audit.** 2,338 claims in the 56 existing skills were checked against the engine source and
  class reference, in seven batches: **349 were wrong and fixed, 16 softened** where they could not
  be verified. The worst: `scene-organization` put `Sprite2D` and `CollisionShape2D` under plain
  `Node` containers, which breaks transform inheritance and leaves a body with no shape; the
  hand-rolled `DialogueManager` autoload had a `class_name` clashing with its own autoload name; the
  inventory registry scanned for `.tres` files that an exported build lists as `.tres.remap`;
  `godot-optimization` recommended `CanvasGroup` for batching, which breaks batching;
  `multiplayer-basics` set authority on the server only, so clients never agreed; `godot-testing`
  documented gdUnit4 and GUT command lines that do not exist. Claims and sources per batch:
  `docs/superpowers/notes/2026-10-21-prose-audit.md`.

### Changed

- **Pattern X moves** to keep the tightest skills clear of the 16 KB budget (bytes, validator count):
  `web-services` 15,800 → 13,259 (WebSocket client to `references/websocket-client.md`),
  `rendering-pipeline` 15,633 → 14,088 (SubViewports to `references/subviewports.md`),
  `shader-basics` 15,344 → 13,507 (Visual Shaders to `references/visual-shaders.md`), `input-handling`
  15,268 → 13,419 (the VirtualJoystick recipe merged into `references/touch.md`). Earlier in the
  cycle `animation-system`, `xr-development` and `3d-essentials` were moved the same way.

### Tests

- Three new `claude plugin eval` cases in `evals/SKILLS.md`, each fact checked against the engine
  source first: `skill-17-rendering-pipeline` 0.92 with the skill vs 0.50 without (Δ +0.42,
  discriminating: the bare model recommends FSR 1 on the Mobile renderer);
  `skill-16-web-services` 1.00 / 1.00 (ceiling; the skill fired in 1 of 3 runs, a routing gap
  carried to the follow-ups); `skill-18-web-export` 1.00 / 1.00 (ceiling).

## [1.15.1] - 2026-10-12

A correction release. Every code example and every statement tied to a Godot version was checked
against the engine: GDScript parsed with Godot 4.7.2, C# compiled against `Godot.NET.Sdk` 4.7.2,
version claims compared across the 4.3 to 4.7 release tags. About 75 claims and 35 examples were
wrong and are fixed. Nothing was run inside a game, and prose not tied to a version was not
audited. The record is `docs/superpowers/notes/2026-10-11-godot-4.7-callout-audit.md`.

### Changed

- **A report no longer ends on its own questions.** The session card's "report before you build"
  rule now ends: "A design decision needs the developer's answer or go-ahead first? Invoke
  `godot-grill`." On a plain feature request in a Godot project the grill now starts in about 4 of
  5 runs (0 of 3 before) and asks numbered questions with a recommendation each, instead of a
  design proposal followed by loose questions. It does not start for a bug report or after "skip
  the questions".
- **Mentor mode keeps click-paths to beginner level.** At `intermediate` it names what to set up
  and gives a click-path only where the step differs between Godot versions or the user asks
  where something is.
- **`godot-grill` puts every question in the numbered list**, each with a recommendation; nothing
  is asked after it.
- **`state-machine` and `save-load` name the approach they rejected** and the factor that decided
  it.
- **`godot-code-review` and `csharp-signals` are picked more reliably.** Their descriptions list
  trigger phrases; each started in 1 of 3 eval runs before and 3 of 3 after.

### Fixed

Features that were described with an API that does not exist:

- **`animation-system`** — bone constraints and IK solvers are configured per setting index
  (`setting_count`, `set_apply_bone_name(i, …)`, `set_root_bone_name(i, …)`), not through flat
  properties. `LookAtModifier3D.symmetry_limitation` is a bool; `SpringBoneSimulator3D` has no
  damping property; there are five IK solvers, and the comparison table now follows the engine's
  class reference.
- **`xr-development`** — there is no `XRSpatialAnchor` class: anchors use
  `OpenXRSpatialAnchorCapability`, `OpenXRAnchorTracker` and `XRAnchor3D`. Foveation and render
  models are core Project Settings, not OpenXR Vendors plugin options. visionOS has its own
  export preset, supports windowed apps only, and has no OpenXR.
- **`godot-ui`** — stacked label effects live on `LabelSettings`, set per index.
- **`shader-basics`** — stencil uses the `stencil_mode` statement in spatial shaders; the example
  shaders did not compile.
- **`localization`** — CSV plurals use a `?plural` column with continuation rows and work for any
  number of plural forms; the editor preview is under **View → Preview Translation**.
- **`audio-system`** — runtime WAV loading is `AudioStreamWAV.load_from_file()`.
- **`csharp-signals`** — `SignalAwaiter` has no `AsTask()`; a `[Signal]` delegate without the
  `EventHandler` suffix is compile error GD0201; Godot disconnects connections when an object is
  freed, except custom signals and capturing lambdas.
- **`export-pipeline`, `shader-basics`** — the Shader Baker shortens first-launch load but does
  not remove pipeline stutter, enlarges the PCK, does nothing on the Compatibility renderer, and
  cannot bake D3D12 or Metal from a Linux machine.

Wrong versions:

- Volumetric fog blending changed in 4.6; 4.7 added the setting that restores the old look.
- `roughness_layers` was 7 only in 4.6.0 and 4.6.1; `LookAtModifier3D.relative` was `true` only in
  4.6.0.
- Jolt became the default for new projects in 4.6, not 4.4.
- `TileMapLayer` and `Parallax2D` are 4.3; static variables are 4.1; threaded navigation baking is
  the default and predates 4.3.

Also corrected: specular occlusion, the 4.6 glow and screen-space reflection changes, SMAA, the
renderer support table, abstract-class rules, the 2D navigation server split, custom text servers
as GDExtensions, the Android OBB replacement, font hinting on upgrade, and about 25 C# and 10
GDScript examples with wrong constant, enum, method or type names. The full tables are in the
audit note.

### Added

- **Eval cases that measure the session card.** `grill-05` to `grill-07` scaffold a
  `project.godot` so the SessionStart hook injects the card; they need `--scaffold`.
- **Eval cases for domain skills.** `skill-01` to `skill-15` (no 03), tagged `discriminating` or
  `ceiling`. The plugin's measurable gain is on Godot 4.7 changes: five cases score 1.00 with the
  plugin and 0.00 to 0.86 without. Results are in `evals/SKILLS.md`.
- **Manual tests 5.2b, 6.5 and 6.6** for the three behaviour changes. Not yet run.

### Known limits

- The new manual tests and the rest of `tests/agent-integration/TEST_PLAN.md` were not run.
- 93 of 495 C# blocks could not be checked down to method bodies.
- `animation-system`, `xr-development` and `3d-essentials` are within 240 bytes of the 15,872-byte
  size warning; their next content change needs a section moved to `references/` first.
- Open items are in `docs/superpowers/notes/2026-10-05-v1.15.0-followups.md` §7.

## [1.15.0] - 2026-10-06

"Editor Beat". Mentor mode can now tell a learner where to click, from references checked
against the Godot docs for every version from 4.3 to 4.7 and, where the docs lag the editor,
against the engine source. Not verified in a running editor, in Cursor, or on a device.

### Added

- **`godot-mentor` editor references.** `references/editor-recipes.md` (20 numbered
  workflows) and `references/editor-navigation.md` (docks, main screens, bottom panels, Project
  Settings tabs). Steps that differ between Godot versions list each version range. Checked
  against the docs and the engine source, not a running editor. The research digest is
  `docs/superpowers/notes/2026-10-05-godot-editor-research.md`.
- **C# for Android v2 plugins and `JavaClassWrapper`** in `mobile-development`. Written from
  the documented API and labelled as not device-tested.
- **Hook tests on Windows in CI.** `validate.yml` runs `npm run test:hooks` on
  `windows-latest`.

### Changed

- **Mentor mode's Editor beat gives click-paths, but only from the references.** For anything
  the references do not cover it names the panel only if `editor-navigation.md` lists it, says
  the rest is not covered, and stops. The "no menu paths" rule
  from v1.13.0 is replaced.
- **Five skills moved a section to `references/`** to regain byte headroom: `phantom-camera`
  (follow modes), `ai-navigation` (NavigationAgent3D), `export-pipeline` (versioning),
  `gdscript-patterns` (lambdas; sections renumbered so the checklist is last), `csharp-godot`
  (GDScript interop). No content was removed.
- **The `no-menu-paths` mentor eval grader** is now an `llm` grader that fails invented paths
  instead of every path. Earlier figures for it are not comparable. The mentor eval was not re-run in this release.
- **The Cursor hook command's shape is pinned by a test.** The hook itself is unchanged and was
  not run in Cursor; Cursor's docs do not say whether `CURSOR_PLUGIN_ROOT` is exported to plugin
  hooks, and if it is not the card may be dropped under Cursor.
- **Autoload paths name the Globals tab.** `event-bus`, `godot-project-setup`, `dependency-injection` and `dialogue-system` said Project Settings → Autoload; the Autoload list is a sub-tab of Globals on every supported version.

## [1.14.1] - 2026-10-05

A maintenance release for the Claude plugin directory listing. No skill or agent content changed.

### Added

- **Marketplace description.** `.claude-plugin/marketplace.json` had none, which
  `claude plugin validate` reported as a warning.
- **Plugin icon.** `.claude-plugin/icon.png`, a 1024 px square PNG, for the Claude plugin
  directory listing.
- **Directory listing fields in `.claude-plugin/plugin.json`.** `displayName`, `icon`,
  `documentationUrl`, `supportUrl`, `privacyPolicyUrl`, and `author.url`. Anthropic's directory
  reads them for the listing; Claude Code ignores all but `displayName` at load time.

### Changed

- **Installing the plugin no longer runs a package install.** `package.json` sat beside
  `package-lock.json` in the plugin root, so Claude Code ran `npm ci` on every install — for two
  tokenizer packages only `count-tokens.mjs --tokenizer` uses. They now live in
  `scripts/package.json` with their own lockfile (same pinned versions), installed by maintainers
  with `npm ci --prefix scripts`. The root `package.json` has no dependencies, and
  `bump-version.mjs` no longer touches a lockfile.

### Fixed

- **Token counts no longer depend on the checkout's line endings.** `count-tokens.mjs` normalized
  CRLF before measuring bytes but tokenized the raw text, so a table generated on a Windows
  checkout over-reported the Claude and GPT columns by about 2%. `docs/token-budget.md` is
  regenerated from LF text; the byte columns are unchanged.

## [1.14.0] - 2026-09-20

### Security

- **Workflow actions are pinned to commit SHAs.** `release.yml` referenced `actions/checkout@v4`
  and `actions/setup-node@v4`. A tag can be moved, and the marketplace job runs with
  `MARKETPLACE_TOKEN`, which pushes to two other repositories. Every action is now pinned to a full
  commit SHA, and Dependabot proposes updates once a month.
- **Only the release job can write to the repository.** `contents: write` applied to every job in
  `release.yml`, including `verify`, which runs the validator and the test suites. The default is
  now read-only, and only the `release` job, which runs `gh release create`, gets write access.
  Checkouts no longer leave the token in `.git/config`; no job pushes to this repository with
  git.
- **`SECURITY.md`.** It lists the supported versions and the parts that run on a user's machine
  (the SessionStart hook and the OpenCode plugin), and asks for reports through GitHub private
  vulnerability reporting, which is now enabled.
- **Plugin security scan in CI.** `plugin-scan.yml` runs the HOL plugin-scanner, the check used by
  the [awesome-ai-plugins](https://github.com/hashgraph-online/awesome-ai-plugins) listing, on
  every push to `master` and every pull request. It fails below 80/100 or on any high finding.
  The repository scored 70 before these changes and scores 100 after them.

### Added

- **`godot-grill` skill.** Settles a feature's open design decisions before anyone designs or
  codes: it asks every decision whose prerequisites are settled in one numbered round, each with a
  recommended answer, scope first, and writes the answers to the decisions record — the project's
  own convention takes precedence, the same order `using-godot-prompter` already uses for plans.
  Later grills read the record, so settled decisions are never re-asked. Node types and APIs are
  facts the skill looks up, never questions. The SessionStart card now routes new-or-unclear work
  here, and `godot-brainstorming` Step 1 delegates to it.
- **`scanner-risky-approval` validator rule.** An error, so it fails CI. The plugin scanner flags
  a full-access sandbox mode, a never-ask approval policy, or a bypass approval mode written out in
  any `.md`, `.json`, `.toml`, `.yml` or `.yaml` file, comments and prose included. That scan runs
  only after a push, and `release.yml` does not wait for it, so a release could ship while it
  failed. The rule finds the same matches before a push, with the file and line. It checks the
  files the scanner would see: in a git work tree that means tracked files plus untracked files
  that are not ignored, so local agent notes don't count. Its patterns and file selection were
  checked against the scanner on the same sample files.

### Changed

- **The SessionStart card gates on uncertainty, not topic.** A two-row table now sits ahead of the
  routing table: a new system, or one whose requirements are unclear, starts with
  `godot-brainstorming` (design first, then build), while a known change, an explicit ask, or a
  bug fix still routes straight to the domain skill below. The card also adds a report-back
  contract — name the pattern you picked, the alternative you rejected, and why, since the choice
  is the developer's — and rewrites one red-flag row ("the user wants a quick fix") and adds two
  more ("the skill shows one pattern", "I'll explain it once it works") so invoking a skill
  includes reporting that choice, not just building with it.
- **The release workflow runs on Node 26 instead of Node 20.** Node 20 reached end of life on
  2026-04-30, and GitHub was already forcing the v4 actions onto Node 24 with a deprecation
  warning. `release.yml` now uses `actions/checkout` v7.0.1 and `actions/setup-node` v7.0.0, which
  run on Node 24, and installs Node 26 for the validator and tests. Every verify step passes on
  Node 26. Automatic npm caching is turned off, as setup-node recommends for workflows that hold
  secrets; the workflow never installs packages.
- **`package-lock.json` is committed.** It was gitignored, which the scanner reports as unlocked
  dependencies. It covers only the two optional tokenizer packages used by
  `count-tokens.mjs --tokenizer`. `bump-version.mjs` now updates both of its version fields, and
  `CONTRIBUTING.md` installs them with `npm ci`.
- **Codex agent TOMLs no longer list the full-access sandbox mode.** A commented-out template line
  listed the sandbox modes, and the scanner flags the full-access mode name even inside a comment.
  No agent set it; the line is only shortened.
- **`godot-mentor` delivers exactly what was asked.** Domain-recipe extras — tweens, extra
  methods and signals a recipe includes but the user didn't ask for — are now stripped, and no
  part of the request is deferred to a later teaching beat. When it cannot write its state file
  it says so in one line at the end instead of spending a preamble on it. `level` is now treated
  as the user's Godot baseline, not a ceiling: a concept they name as confusing gets beginner
  depth even when their stated level is higher.
- **`inventory-system` and `godot-brainstorming` moved recall content into `references/`.** Code
  listings and lookup tables the model already knows how to reproduce no longer pay full
  per-invocation token cost; the always-loaded part of each `SKILL.md` now carries the decisions,
  and the code and tables load on demand.

### Fixed

- **The `player-controller` dash recipe could be chained forever.** It had no cooldown and no
  per-airtime limit, and its GDScript and C# versions disagreed with each other — 600/0.2 vs.
  800/0.15, different no-input fallbacks, and gravity handled in neither. Both versions now share
  values and behavior: a cooldown that starts when the dash ends, one dash per airtime refilled on
  landing, and gravity resuming after the dash.

## [1.13.3] - 2026-09-15

Patch release: two reported issues, plus the same class of error found in three more skills. A
GDScript example that has never parsed is fixed, and async and lambda claims that came from an
unexecuted plan are corrected. Every replacement snippet was run on Godot 4.7.2. Skills also stop
telling agents where to save plans. No skill was added or removed; there are still 55.

### Fixed

- **`gdscript-advanced` recommended an API that does not exist**
  ([#17](https://github.com/jame581/GodotPrompter/issues/17)). The "Async pitfalls" fix for a
  signal that may never fire was `await Signal.any([...])`. No released Godot has `Signal.any()`
  or any other built-in way to await several signals at once; godot-proposals#13597 proposes
  global `any()`/`all()` functions but is not implemented. The example has failed to load with a
  parse error since v1.7.0. It is replaced by a race that sends both signals to one the node
  owns. That race was run on 4.7.2 for four cases: the signal fires first, the signal never
  fires, a stale timer is left from an earlier wait, and the watched node is freed mid-wait. The
  two other traps in the section came from the same unexecuted plan and were wrong too. Trap 1
  blamed `await` in `_ready` for child ready order, but children are always ready first; the
  real problem is that the first `await` emits `ready` before setup finishes. Trap 3 said a freed
  awaiter crashes and pointed to `ToSignal()`, which exists only in C#. In fact the coroutine is
  dropped silently, and the actual hazard is a reference freed during the wait. Both traps are
  rewritten to match what 4.7.2 does. The skill's "Common pitfalls" section also had lambda
  capture backwards: it said loop lambdas all print the final value, when they print `0..4`.
  Locals are captured by value, and the real trap is that reassigning one inside a lambda never
  reaches the outer variable.
- **Skills told agents to save plans to `docs/godot-prompter/plans/`**
  ([#19](https://github.com/jame581/GodotPrompter/issues/19)). `using-godot-prompter` stated it
  as fact, and Codex and Antigravity import that skill in full, so it competed with a project's
  own `AGENTS.md` rule and often won. `godot-brainstorming` repeated it. GodotPrompter no longer
  chooses a location. Plans go where the user's instructions or agent instructions file say,
  then the planning skill's convention, then an existing plans directory. If none applies, the
  agent asks and suggests `docs/plans/`, or uses `docs/plans/` when it cannot ask (a subagent or
  non-interactive run). Per-scene designs stay next to the scene, as `godot-brainstorming`
  describes.
- **Three more skills taught the same async and lambda mistakes.** Every replacement below was
  run on 4.7.2.
  - `gdscript-patterns`: its closure example claimed a counter returns 1 then 2. A captured
    `int` returns 1 on every call, so the counter now keeps its state in a `Dictionary`. Its
    "Coroutine Safety" example, pitfalls table and checklist recommended `is_instance_valid(self)`
    after `await`. That check never fires, because a freed node's coroutine never resumes, so the
    guard now protects the other node the coroutine uses. The table also said loop variables are
    captured by reference.
  - `godot-code-review`: said a timer "fires on a freed node, causing errors". Nothing fires; the
    code after the `await` silently never runs.
  - `godot-debugging` (`references/signal-tracing.md`): guarded a lambda with
    `is_instance_valid(self)`. A lambda's connection is removed when its creator is freed, so the
    guard never fails. It now connects the target's own method, a connection that is removed with
    the target. Guarding a captured node inside a lambda instead still logs "Lambda capture at
    index 0 was freed" on every emit. The C# counterparts were not changed; their delegate
    lifetime rules differ and were not verified.

### Added

- **`gdscript-nonexistent-api` validator rule.** An error, so it fails CI, for APIs caught being
  invented in ```` ```gdscript ```` examples: `Signal.any()`, `Signal.all()`, and the C#-only
  `ToSignal()`. It scans `SKILL.md` and `references/*.md` line by line and reports the offending
  line. Code comments inside the block count; prose is not scanned, because saying an API does
  not exist is exactly the guidance that keeps an agent away from it. The rule only catches APIs
  already on the list; it cannot prove that an API exists.

## [1.13.2] - 2026-08-12

Patch release: one reported defect, four fixes. The SessionStart hook asked repositories that
had already documented GodotPrompter to document it again, at every single session start. No
skill was added or removed — still 55.

### Fixed

- **The hook nagged agent-agnostic repositories at every session start**
  ([#15](https://github.com/jame581/GodotPrompter/issues/15)). The offer to add a
  `## GodotPrompter` section — the mechanism that reaches subagents, which the SessionStart card
  does not — probed `CLAUDE.md` and nothing else. A project that keeps its agent instructions in
  `AGENTS.md` (Codex, Copilot CLI, Cursor, OpenCode) or `GEMINI.md` (Antigravity) was therefore
  invisible to the check: the user had already written the section, and was asked to write it
  again on every start, resume, `/clear` and compaction, into a file they deliberately do not
  keep. The probe now reads every file a supported host loads — `CLAUDE.md`, `CLAUDE.local.md`,
  `.claude/CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md` — plus the
  `.claude/rules/` and `.cursor/rules/` directories, at both the project root and the session
  root. The same widening landed in `godot-brainstorming`, whose Step 4 injection had the
  identical single-filename check, and in the `godot-project-setup` checklist.
- **The offer named a file the repository does not maintain.** When there is genuinely no section
  anywhere, the offer now names whichever instructions file the repo already keeps —
  `.claude/CLAUDE.md`, `AGENTS.md`, `GEMINI.md` or `.github/copilot-instructions.md` when there is
  no root `CLAUDE.md` — instead of asking every project to start a second one. `CLAUDE.local.md`
  is detected but never offered as the target: it is personal and gitignored, so a team-shared
  routing rule does not belong in it. On Claude Code, which loads `CLAUDE.md` only, the agent may point out that a one-line
  `CLAUDE.md` containing `@AGENTS.md` would load it here too; that is a suggestion, never an
  assumption, and the remark is omitted on hosts where it is irrelevant.
- **"Offer once" was unenforceable.** `SessionStart` fires again on every start, resume, `/clear`
  and compaction, and nothing recorded a refusal, so a user who declined was asked again forever.
  A decline is now written as `"section_offer": "declined"` in the project's
  `~/.godot-prompter/state/` file — the same per-project state mentor mode uses, merged rather
  than clobbered — and the hook suppresses the offer from the next session on. Nothing is written
  into the game repository.
- **Paths were named in spellings agents cannot write to.** Under Git Bash `$HOME` is
  `/c/Users/you`, so the mentor off-ramp and the new decline instruction both handed the agent a
  path that every non-bash tool fails on; the instructions file was named the same way, or worse
  as the mixed `D:\game/CLAUDE.md` when the host supplied a native session root. Both are now
  canonicalized (`C:/Users/you/…`), matching the form already required of the project path the
  state key is hashed from.

## [1.13.1] - 2026-07-31

Patch release: two reported v1.13.0 hook defects, plus the C# parity triage those releases left
open. No skill was added or removed — still 55.

### Fixed

- **SessionStart hook failed on every GitHub Copilot CLI session (Windows).** `hooks/hooks.json`
  offered only a `command` key, and Copilot executes that key through **PowerShell** on Windows.
  There, a leading quoted path is parsed as a string expression rather than a command, so
  `"…/run-hook.cmd" session-start` died at parse time:
  `ParserError: Unexpected token 'session-start' in expression or statement.` The hook exited 1
  at every session start and no routing card was ever injected. Copilot's hook schema takes
  per-shell `bash` and `powershell` keys and prefers them over `command`, so the entry now
  carries all three — `powershell` with the required call operator (`& "…"`), `bash` and
  `command` unchanged for Claude Code and every other host. Copilot CLI hook delivery is now
  **verified end-to-end**, closing the v1.13.0 follow-up that shipped it unconfirmed.
- **The hook missed Godot projects kept in a subdirectory.** Project detection only walked
  *upward* from the working directory, so a repo with docs and tooling at the root and the
  engine project in `source/` (or `game/`, `godot/`, `client/`) was silently skipped whenever the
  session opened at the repo root — the single most common monorepo layout. Detection now also
  descends up to three levels, pruning `addons/`, dot-directories, `node_modules/` and build
  output so a vendored plugin's demo project is never mistaken for yours. The upward walk still
  runs first and still wins, so a session opened inside a project resolves exactly as before and
  no mentor state key changes. Costs ~60 ms on a real repo.
- **The `CLAUDE.md` offer nagged repos with a nested project**, because it probed only the
  detected project directory. It now also consults the session root — where the `CLAUDE.md` the
  agent actually loads lives — and names the file it means. It names the *project* CLAUDE.md when
  the session was opened inside the project instead, so the offer is never aimed at a
  subdirectory the host loads nothing from.
- **A project in a directory named `build/`, `target/`, `bin/` or any dot-directory was invisible.**
  `find` evaluates the prune list against its own starting directory, so opening a session at such
  a root pruned it before descending. Fixed with `-mindepth 1` plus an explicit check of the root
  itself.
- **`localization` documented a deprecated enum.** The `rtl-support` property table listed
  `LAYOUT_DIRECTION_LOCALE`, deprecated in favour of `LAYOUT_DIRECTION_APPLICATION_LOCALE`
  (with `LAYOUT_DIRECTION_SYSTEM_LOCALE` for the OS-derived variant). Verified against the
  `Control` class reference. Pre-existing, and against the repo's own "no deprecated methods"
  rule — found while closing C# parity.

### Added

- **C# examples for 8 previously GDScript-only reference sections** — the attack-combo recipe,
  all three `event-bus` anti-patterns, the Dictionary signal payload, `preload vs load`,
  collision layers/masks, and enabling RTL. The `preload vs load` gap was the most consequential:
  **C# has no `preload`**, and nothing in the skill said so; it now documents `[Export]` and
  `static readonly` as the two ways to move that cost off the hot path.
- **Section-level C#-parity exemption** — `<!-- csharp-parity: n/a — reason -->` marks a single
  section as having no C# counterpart, with a **mandatory** reason (omitting it is an error).
  `GDSCRIPT_ONLY_BY_DESIGN` remains skill-level and was too coarse: `godot-optimization` holds
  one untranslatable section ("Static Typing Benefits" — C# is statically typed by definition)
  two headings above a real gap.

### Changed

- **Four reference sections restructured rather than given new C#.** `addon-development`'s C#
  plugin-reload example already existed but sat under *"Debugging with print"*; it now lives
  under *"Reloading a plugin in the editor"*. Two ```gdscript fences in `godot-optimization`
  contained only comments — prose in a code fence — and are now written as prose.
- Reference C# parity: **16 gaps → 2**, both in `mobile-development/plugins.md` (Android v2
  plugins, JavaClassWrapper). Left open deliberately: the docs confirm C# *is* supported there,
  so exempting them would be wrong, but the examples cannot be verified without a Gradle build
  and a device. Validator baseline **0 errors / 53 warnings** (was 65).
- Hook test suite grows to 37 cases, covering descending detection, its depth bound, the
  `addons/`-and-dotdir prunes, pruned-name session roots, ancestor-beats-descendant precedence,
  which `CLAUDE.md` the offer names, and the PowerShell-safe hook command. `runHook` now scrubs
  `CLAUDE_PROJECT_DIR` / `COPILOT_PROJECT_DIR` so the suite stays hermetic when it runs under
  Claude Code or Copilot itself.
- **New `tests/validator/` suite** (8 cases) drives the real validator over fixture skills to
  cover the parity-exemption marker — including its error path, which exits non-zero and can fail
  a release tag. `npm test` now runs hooks and validator together; `npm run test:validator` runs
  it alone. The validator previously had no automated coverage at all.

## [1.13.0] - 2026-07-28

### Added

- **SessionStart hook (`hooks/`)** — GodotPrompter now injects its skill-routing card into
  context automatically when it detects a Godot project (`project.godot` within four
  directories of the working directory), and does nothing at all in any other repository.
  This closes the gap that made the v1.4.1 coexistence fix underperform: routing guidance that
  must be opened to be read loses to guidance already in context. Verified on Claude Code;
  Cursor and Copilot CLI registrations ship but are not yet confirmed end-to-end. Codex and
  Antigravity continue to inherit the bootstrap via `AGENTS.md` / `GEMINI.md`.
- **`godot-mentor` skill** (54 → 55 skills) — teaching mode. Wraps the domain skills in a
  five-beat contract: concept and why that node, editor setup, annotated GDScript and C#, what
  to verify when you run it, one next step. Your preference is remembered per project in
  `~/.godot-prompter/state/` — **nothing is written into your game repository**. Survives
  `/clear` and compaction.
- **Godot version, renderer, and C# detection** — the hook parses `config/features` from
  `project.godot`, so advice targets the version and renderer actually in use. A `C#` feature
  tag now makes C# the leading example.
- **Subagent reach** — when a Godot project's `CLAUDE.md` has no `## GodotPrompter` section, the
  agent offers once (never silently) to add one. The SessionStart hook does **not** fire on
  subagent dispatch; CLAUDE.md is what subagents read.
- **Hook test suite** (`tests/hooks/`, 22 cases) now runs in CI alongside the validator, and
  `package.json` gains a `scripts` block (`npm run test:hooks`, `npm run validate`). Coverage
  includes the polyglot wrapper, a sanitized environment with no `HOME`, and the
  `.gitattributes` LF pin — the last of which is the assertion that actually holds on a Linux
  runner, where the working tree is LF regardless.
- The hook fires on **resume** as well as startup, clear, and compact, so `claude --resume`
  restores the card and mentor mode rather than starting cold.

### Changed

- **Bootstrap routing table** replaced 20 partial rows with 16 category rows covering all 55
  skills including the five addon skills, plus a Red Flags anti-rationalization table. Category
  rows rather than one row per skill: a full enumeration measured 2,963 bytes against the
  3,072-byte cap, leaving 109 bytes — one new skill from breaching CI.
- **Pattern X restructure of 8 skills.** All eight sat within 145 bytes of the 15.5 KB advisory
  band; the v1.12.0 notes named only four. No teaching content removed — sections moved to
  `references/`.

  | Skill | Before | After | Headroom |
  |---|---:|---:|---:|
  | `event-bus` | 15727 | 11638 | 145 → 4234 |
  | `particles-vfx` | 15837 | 12134 | 35 → 3738 |
  | `multiplayer-basics` | 15791 | 12352 | 81 → 3520 |
  | `godot-ui` | 15826 | 12853 | 46 → 3019 |
  | `localization` | 15864 | 12947 | 8 → 2925 |
  | `addon-development` | 15843 | 13212 | 29 → 2660 |
  | `physics-system` | 15853 | 14682 | 19 → 1190 |
  | `3d-essentials` | 15813 | 15066 | 59 → 806 |

  `physics-system` and `3d-essentials` end higher than the rest: both were already heavily
  restructured in v1.7.0 (12 and 9 reference files now), so every remaining section but the
  checklist already links one. Their numbers are close to the floor achievable without removing
  teaching content.
- **`.gitattributes`** pins `hooks/session-start` and `*.cmd` to LF, and both hook files are
  tracked with the exec bit. With `core.autocrlf=true` they would otherwise check out CRLF and
  bash would fail on a carriage return at every session start on Windows.
- **New validator rules:** `card-marker-missing`, `card-marker-malformed`,
  `card-marker-duplicate`, `card-empty`, `card-oversized`, `card-skill-missing`. Three new
  fixtures extend the v1.12.0 validator self-test.

### Fixed

- **Five skills were missing from the bootstrap's category index** — `ability-system`,
  `gdextension`, `gdscript-advanced`, `mobile-development`, `multithreading`.

> **Release notes:** 55 skills. Validator baseline: **0 errors, 16 warnings** (unchanged — all
> `csharp-parity-accepted` by design). Hook tests: 22/22. Repo-wide minimum stays Godot 4.3+.
>
> **First release shipping executable code.** The hook reads only `project.godot` and its own
> state file under your home directory, makes no network requests, and writes nothing. Its
> Windows wrapper and JSON escaper are adapted from
> [Superpowers](https://github.com/obra/superpowers) (MIT, Jesse Vincent).
>
> **Deferred to v1.14.0:** researched editor references (`editor-navigation.md`,
> `editor-recipes.md`). Until they land, mentor mode's Editor beat is constrained to node-tree
> and Inspector-level guidance — no menu paths.
>
> **Heads-up for contributors:** four more skills now sit closest to the advisory band —
> `phantom-camera` (159 bytes), `ai-navigation` (164), `export-pipeline` (181), `csharp-godot`
> (223). They are the next Pattern X candidates.

## [1.12.0] - 2026-07-14

### Added

- **Three new third-party addon skills** (51 → 54 skills; the Third-Party Addons category grows from 2 to 5). Every API fact in each skill was verified against the addon's **pinned tag**, not its docs site — each ships a research digest under `docs/superpowers/notes/`:
  - **`popochiu`** — Popochiu v2.1.1 (Godot 4.6, GDScript-only): point-and-click adventure framework. One-letter autoloads (`E`/`C`/`R`/`D`/`I`/`G`/`A`/`T`), the Room → Props / Hotspots / Regions / Walkable Areas / Markers model, `E.queue()` cutscene scripting, clickable lifecycle callbacks. Four Pattern X references: dialogs, inventory, GUI templates, pipeline (Aseprite / audio / save-load / transitions).
  - **`dialogue-manager`** — Dialogue Manager v3.10.4 (Godot 4.6, **full C# parity**): `.dialogue` syntax (titles, responses, conditions, mutations, jumps), runtime balloons, signals and typed access, translations.
  - **`phantom-camera`** — Phantom Camera v0.11.0.2 (Godot 4.4+, **full C# parity**, pre-1.0): `PhantomCameraHost` + PCam model, priority-based switching, follow modes, look-at modes (3D), tweened transitions.
- **`using-godot-prompter` gained a Third-Party Addons index section.** LimboAI and Beehave had never been listed in the bootstrap skill's catalog — all five addon skills are now discoverable there.
- **Validator self-test in CI** (`release.yml`): asserts the validator still *rejects* the deliberately-broken fixtures, so a future refactor cannot silently disable the rules while CI stays green.
- **CONTRIBUTING.md**: documents the enforced token budget and the third-party addon skill conventions (pin the version; research the tag, not the docs site; decide C# parity by what the addon actually ships; the four places to wire a new addon in).

### Changed

- **The 16 KB token budget is now enforced.** `token-budget-exceeded` was promoted from a warning to a **CI-failing error** (≥ 16,384 bytes), and a new advisory `token-budget-approaching` **warning** fires from 15.5 KB (15,872 bytes) so authors get a signal before the wall. Two fixtures (`scripts/fixtures/token-budget-{over,near}/`) cover both thresholds.
- **Byte measurement is LF-normalized** in `validate-skills.mjs` and `count-tokens.mjs`, and `.gitattributes` pins `eol=lf`. On CRLF (Windows) checkouts raw byte counts over-reported by ~1 byte per line, which had produced a **false "9 skills over budget" reading** — on real LF bytes none of them ever exceeded the limit. Local numbers now match CI, and `docs/token-budget.md` can finally be regenerated on Windows.
- **Headroom trim across 10 skills** to clear the new advisory band — `localization`, `gdscript-patterns`, `godot-ui`, `assets-pipeline`, `shader-basics`, `3d-essentials`, `multiplayer-basics`, `event-bus`, `input-handling`, `physics-system`. No teaching content removed: the bulk was markdown table-alignment whitespace plus prose tightening.
- **Migrated from Gemini CLI to Antigravity CLI** (PR [#13](https://github.com/jame581/GodotPrompter/pull/13), thanks @hubacekjakub). Google [retired Gemini CLI on 2026-06-18](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/); Antigravity CLI (`agy`) is the official successor. `gemini-extension.json` → root `plugin.json` (Antigravity schema), with `bump-version.mjs`, the release version-drift gate, `GEMINI.md`, README, and CONTRIBUTING retargeted.
- README, CLAUDE.md, `docs/token-budget.md`, and both agent routing lines updated for the new skills, counts, and validator rules.

### Fixed

- `dialogue-manager`: `MutationBehaviour` / `TranslationSource` live on **`DMConstants`** (GDScript) and are namespace-level in `DialogueManagerRuntime` (C#) — not on the `DialogueManager` autoload, as first written.
- `dialogue-manager`: end of dialogue returns **`null`**, not an empty dictionary — the addon's own `API.md` is wrong at this tag. Also documents that the C# events wire lazily on first `DialogueManager.Instance` access.
- `popochiu`: a `"..."` string is a **1 s** pause, not 0.5 s (`0.25 × 2^(dots−1)`).
- `dialogue-system/references/dialogue-manager.md` now states up front that it documents a *hand-rolled* autoload, not the identically-named addon.

> **Release notes:** 54 skills. Validator baseline: **0 errors, 16 warnings** (13 pre-existing `csharp-parity-accepted` + 3 for the intentionally GDScript-only `popochiu`). Repo-wide minimum stays Godot 4.3+; addon skills carry their own higher minimums. Agent integration tests for the three new skills: 3/3 pass.
>
> **Heads-up for contributors:** four skills now sit within ~35 bytes of the 15.5 KB advisory band (`localization` has just 8 bytes of headroom), so the next small edit to `localization`, `physics-system`, `addon-development`, or `particles-vfx` will trip the new warning. Use Pattern X rather than trimming teaching content.

## [1.11.1] - 2026-07-12

### Changed

- **`limboai` skill: pinned version bumped v1.7.1 → v1.8.0.** Upstream v1.8.0 is a Godot 4.7 compatibility release (18 commits, all internal — header/GDExtension compile fixes and CI updates) with no user-facing API changes, so no pattern or example updates were needed. Version-support facts refreshed: GDExtension still supports Godot 4.6+, but the module build — required for C# — now targets Godot 4.7 (was 4.6); noted in the addon header line and the install section.
- README third-party addon blurb updated to LimboAI v1.8.0.

> **Release notes:** Maintenance release — no new skills (51 total). Repo-wide minimum stays at Godot 4.3+.

## [1.11.0] - 2026-07-06

### Changed

- **Godot 4.7 alignment pass** across the skill library, replaying the v1.5.0 method: verified per-skill delta inventory (`docs/superpowers/notes/2026-07-05-godot-4.7-deltas.md`) applied as annotated additive sections and behavior-change warnings — 90 applied rows across 26 skills. Per-skill highlights:
  - `physics-system` — one-way collision direction (`CollisionShape2D.one_way_collision_direction`, `PhysicsServer2D` param); Jolt behavior-change warnings (SoftBody3D mass/stiffness reinterpretation, WorldBoundaryShape3D plane sign flip, Area3D↔SoftBody3D overlaps)
  - `animation-system` — BlendSpace `sync_mode` enum migration warning, named blend points, ping-pong sprite playback (`SpriteFrames.LoopMode`), `LookAtModifier3D.relative` default-flip warning
  - `tween-animation` — `Tween.has_tweeners()` guard for lazily built tweens
  - `input-handling` — `VirtualJoystick` node, joypad motion sensors (accelerometer/gyroscope + calibration), vibration capability checks, `DEVICE_ID_MOUSE`/`DEVICE_ID_KEYBOARD` warning, `ignore_joypad_on_unfocused_application` setting, `JOY_BUTTON_MISC2–6`
  - `audio-system` — `area_mask` default change warning (Area bus overrides), `AudioStreamInteractive.TRANSITION_TO_TIME_PREVIOUS_POSITION`
  - `gdscript-advanced` / `gdscript-patterns` — packed-array per-element setter and typed-return inheritance warnings, new `CONFUSABLE_TEMPORARY_MODIFICATION` warning, `type_exists()` deprecation
  - `particles-vfx` — inherit-emitter-scale flag, per-axis 3D scale/rotation, orientation rework (`TRANSFORM_ALIGN_LOCAL_BILLBOARD`, rotation velocity over lifetime), sub-frame particle seeking, subemitter velocity-inheritance fix warning
  - `xr-development` — user presence signal (`XR_EXT_user_presence`), composition layer eye visibility, spatial anchor `next` param, foveation default changes
  - `mobile-development` — Java interface proxies from GDScript (`JavaClassWrapper.create_proxy`/`create_sam_callback`), Android picture-in-picture, `orientation_changed` signal, VirtualJoystick cross-ref, native file picker on all devices, Gradle build no longer experimental, OBB expansion-file removal warning
  - `godot-ui` — `AccessibilityServer` split warning (C#-breaking), `custom_maximum_size`, Control offset transform (layout-safe UI juice), `_get_cursor_shape()` virtual, PopupMenu search bar, conic gradients, AtlasTexture tiling, RichTextLabel image-sizing rework warning, `all_tabs_in_front` deprecation
  - `responsive-ui` / `godot-project-setup` — new-project stretch defaults now `canvas_items`/`expand`
  - `3d-essentials` — AreaLight3D, GridMap octant queries, CSG autosmooth, HDR output setting, volumetric fog blending and `roughness_layers` default warnings; Vulkan raytracing noted as experimental
  - `2d-essentials` — antialiased-line feather removal warning; DrawableTexture2D noted as experimental
  - `shader-basics` — `in_shadow_pass`/`specular_amount` visual shader inputs, `LinearToSRGB` HDR clamp warning, `textureQueryLod()` fragment-only compile error warning
  - `addon-development` — unsaved-state and script-editor control APIs, `EditorInspector.create_default_inspector()`, inspector-property context-menu slot, `_can_commit_handle_on_click()` gizmo virtual
  - `csharp-godot` — 4.7 C# binary/source compatibility-break table warning, `EnableGodotDotNetPreview` opt-in for the Godot.NET preview bindings
  - `gdextension` — `Object.is_class(StringName)` signature warning, refcount-aware init entry points, `object_cast_to` deprecation, godot-headers relocation, TextServer-as-GDExtension removal
  - `localization` — `_customize_strings()` POT virtual, `OptimizedTranslation.generate()` bool return, `Control.translation_context`, accessibility-string POT extraction
  - `assets-pipeline` — Mesh/MeshLibrary scene import types, `GLTFDocument.ImportFlags`, `EditorSceneFormatImporter` constants-moved warning, font-hinting import default warning, DDS R8/R8G8
  - `export-pipeline` — Android patch PCKs, SparsePCK index encryption, `PCKPacker.add_file_from_buffer()`, stale `runnable=` preset text fixed
  - `math-essentials` — `Basis.is_orthonormal()`
  - `multithreading` — threaded resource loading reliability fixes; pre-4.7 deadlock caveats dropped
  - `ai-navigation` — `map_get_closest_point_normal()` now-normalized warning
  - `save-load` — `JSON.stringify()` empty-dictionary compaction warning
- Pattern X relocations to keep every SKILL.md within the 16 KB budget created **16 new reference files** this release (physics-system ×4, animation-system ×3, input-handling ×2, plus 3d-essentials, ai-navigation, assets-pipeline, localization, particles-vfx, shader-basics, xr-development).
- Stale pre-4.7 notes corrected: "Godot 4.6 is in beta" caveats removed from `physics-system` §8 (Jolt) and `localization/references/csv-plural-context.md` — 4.6 has long been stable and 4.7 is out.
- README and agent routing text updated for 4.7.

> **Release notes:** Alignment release — no new skills (51 total). Repo-wide minimum stays at Godot 4.3+; all 4.7 content is additive and annotated `(Godot 4.7+)`. Experimental 4.7 subsystems (Vulkan raytracing, DrawableTexture2D) are mention-only. Validator baseline: 0 errors, 13 warnings (pre-existing `csharp-parity-accepted`). Every SKILL.md ≤ 16 KB.

## [1.10.1] - 2026-06-27

### Fixed

- **Codex install on Windows (#10):** added a Windows (PowerShell) variant for the `git clone` step in `.codex/INSTALL.md`. The previous bash-only command used `~/.codex/godot-prompter`, which on Windows clones into a folder literally named `~`; the new variant uses `"$env:USERPROFILE\.codex\godot-prompter"`, matching the PowerShell blocks already present for the later symlink steps.
- **Stale deprecated-API comment (#9):** corrected a comment in `skills/godot-debugging/references/performance-debugging.md` that still referenced the removed-in-4.0 `VisibilityNotifier3D`, though the code already used the correct `VisibleOnScreenNotifier3D`. Re-audited the report's full list: no remaining `VisibilityNotifier` usages, and all `TileMap` references are either `TileMapLayer` (4.3+), feature-area names, or explicit deprecation notices — no deprecated code.

> **Release notes:** Documentation-only patch. No skill content or API changes. 51 skills, every `SKILL.md` ≤ 16 KB. Repo-wide minimum stays at Godot 4.3+.

## [1.10.0] - 2026-06-17

### Added

- **3 new skills** (48 → 51):
  - `ability-system` — core gameplay systems: ability definition/cost/cooldown/cast lifecycle, buff/debuff stacks, stat-modifier pipeline, gameplay tags and conditions, HUD binding patterns. Pattern X with 3 references (`stat-modifiers`, `tags-and-conditions`, `ui-binding`); full C# parity throughout.
  - `limboai` *(Third-Party Addons)* — LimboAI v1.7.1 behavior tree + hierarchical state machine: `BTTask` authoring, BT runner setup, HSM state definitions and transitions, C++ GDExtension install, C# via module build. Reference: `hsm.md`.
  - `beehave` *(Third-Party Addons)* — Beehave v2.9.2 pure-GDScript behavior tree: `BeehaveTree` setup, action/condition node authoring, composite nodes, selector/sequence semantics, custom node extension. Reference: `custom-nodes.md`. GDScript-only by design (Beehave ships no C# API).
- New **Third-Party Addons** README category — first community-addon coverage in the repository; addon skills pin the addon version and install source.
- **Antigravity** added as a 6th supported platform: `references/antigravity-tools.md` tool mapping added to `using-godot-prompter`; bootstrap wiring in README and CLAUDE.md. Format verified; runtime install pending (no live Antigravity binary on the release machine).

### Changed

- Cross-ref wiring: `ability-system` back-linked from `component-system`, `event-bus`, `hud-system`, `resource-pattern`, `state-machine`; `limboai` and `beehave` linked from `ai-navigation` and `state-machine` (and cross-linked to each other); `ability-system` linked from `limboai`.
- Light agent edits: `godot-game-architect` and `godot-game-dev` routing notes extended to cover the new ability-system and third-party addon skills.

> **Release notes:** 3 new skills (48 → 51); first Third-Party Addons category in the repo. All addon content grounded against official LimboAI and Beehave repositories (cloned, version-pinned); see `docs/superpowers/notes/2026-06-17-limboai-research.md` and `docs/superpowers/notes/2026-06-17-beehave-research.md`. Validator baseline at release: 0 errors, 13 warnings (10 pre-existing `csharp-parity-accepted` + 3 new `csharp-parity-accepted` from `beehave` being GDScript-only, now allowlisted; 0 token-budget). Every SKILL.md ≤ 16 KB. 51 skills. Repo-wide minimum stays at Godot 4.3+.

## [1.9.0] - 2026-05-29

### Added

- **3 new skills** (45 → 48):
  - `gdextension` — native extensions with godot-cpp (C++) and gdext (Rust): when to go native, project/build setup, `ClassDB` class binding, the `.gdextension` file, compatibility rules, and GDScript/C# interop. References: `rust-gdext`, `debugging-native`.
  - `multithreading` — `WorkerThreadPool`, `Thread`/`Mutex`/`Semaphore`, `call_deferred` thread-safety, and threaded resource loading, with C# `System.Threading`/`Task` parity. Reference: `pitfalls`.
  - `mobile-development` — Android/iOS export & signing, app lifecycle, permissions, `JavaClassWrapper`/`AndroidRuntime` (Godot 4.4+), device features & safe area, mobile renderer/perf, and C#-on-mobile caveats. References: `plugins`, `iap-and-ads`, `crash-debugging`.
- New **Native & Performance** README category; `gdscript-advanced` added to the README catalog (was missing).

### Changed

- Wired the 3 new skills into the cross-reference graph (`export-pipeline`, `godot-optimization`, `assets-pipeline`, `csharp-godot`, `responsive-ui`, `input-handling`) and referenced them from the `godot-performance-profiler`, `godot-csharp-engineer`, and `godot-tools-engineer` agents.

### Fixed

- Corrected the v1.8.0 release notes: actual validator baseline was **0 errors, 10 warnings (0 token-budget)**, not 15/5; "down from 17 in v1.7.3" (not 22). Same correction applied to the C# parity-debt note (which now also names `gdscript-advanced` as accepted GDScript-only).

> **Release notes:** All three new skills are grounded in the official Godot docs (signatures, macros, and `.gdextension` file format verified against a local godot-docs clone; see `docs/superpowers/notes/2026-05-29-*-research.md`). Validator baseline at release: 0 errors, 10 warnings (all `csharp-parity-accepted` intentional GDScript-only; 0 token-budget). 48 skills, every `SKILL.md` ≤ 16 KB. Repo-wide minimum stays at Godot 4.3+ (features requiring newer engines — e.g. `JavaClassWrapper` at 4.4+, C# Android export at .NET 9 — are labeled inline).

## [1.8.0] - 2026-05-17

### Added

- **9 Codex sub-agents** under `.codex/agents/godot-prompter/`: `godot-animator`, `godot-code-reviewer`, `godot-csharp-engineer`, `godot-game-architect`, `godot-game-dev`, `godot-performance-profiler`, `godot-shader-author`, `godot-tools-engineer`, `godot-ui-designer`. Codex now reaches agent parity with the other platforms (PR #1, @hagonzalez95).

### Changed

- **C# parity initiative complete.** All 19 remaining deferred GDScript-only sections closed across 13 skills:
  - `camera-system` — 3 sections in references/ (camera3d-patterns, transitions, split-screen)
  - `dedicated-server` — 1 section in references/ (deployment)
  - `dependency-injection` — 1 SKILL.md + 1 references/ section (anti-patterns, testing-with-di)
  - `dialogue-system` — 3 sections in references/ (branching, UI, external-formats)
  - `event-bus` — 1 SKILL.md + 1 references/ section (typed-signal-parameters, testing)
  - `localization` — 1 SKILL.md section (locale-aware-formatting)
  - `player-controller` — 1 section restructured via Pattern X (Dash + WallJump moved to `references/common-movement-recipes.md` with proper class wrappers, gravity, and horizontal movement; the new reference file is the skill's first)
  - `resource-pattern` — 1 SKILL.md section (anti-patterns)
  - `save-load` — 2 sections in references/ (save-architecture, version-migration)
  - `scene-organization` — 1 SKILL.md section (node-communication-patterns)
  - `shader-basics` — 1 section in references/ (compositor-effects)
  - `state-machine` — 1 SKILL.md section (resource-based approach)
- `.opencode/INSTALL.md` — factual corrections from real-world usage: `/skills` slash command, corrected auto-update statement, accurate Windows/Unix log paths, link to OpenCode config docs (PR #2, @vasekhodina)
- `docs/superpowers/notes/2026-04-30-csharp-parity-debt.md` — 19 → 0 deferred sections; v1.8.0 progress block added; initiative marked complete

> **Release notes:** Validator baseline at release: 0 errors, 10 warnings (10 `csharp-parity-accepted` intentional GDScript-only; 0 `token-budget-exceeded`). Down from 17 in v1.7.3. **`csharp-parity-missing` warnings closed: 7 → 0** (all sections still in SKILL.md). Plus 12 silent closures in `references/<topic>.md` files (not validator-visible). Every skill in the repo now has matching C# for every GDScript example, except the intentional `csharp-parity-accepted` category (the `gdscript-patterns` skill, which is GDScript-by-design). The v1.5.0 C# parity initiative spanning v1.6.0–v1.8.0 is complete (33 → 0 deferred sections). Plus 9 new Codex sub-agents (platform parity for Codex). Repo-wide minimum stays at Godot 4.3+. Pre-release code review surfaced four `Important` issues (inverted null-check, broken `.Connect(methodGroup)`, missing gravity in Wall Jump C#, fictitious gdUnit4 API) — all fixed before tagging. Follow-up polish: 5 skills (`3d-essentials`, `ai-navigation`, `animation-system`, `multiplayer-basics`, `physics-system`) sit just under the 16 KB budget (15.97–16.36 KB) and remain Pattern X candidates for a future release.

## [1.7.3] - 2026-05-07

### Changed

- **v1.7.x token-budget initiative complete.** Final 4 over-budget skills restructured to **Pattern X** (core SKILL.md + `references/<topic>.md`):
  - `state-machine` (17.9 → 13.4 KB) — 1 reference: hierarchical-and-parallel
  - `export-pipeline` (17.7 → 13.9 KB) — 2 references: ci-cd-github-actions, distribution-itch-steam
  - `godot-brainstorming` (17.6 → 14.1 KB) — 1 reference: example-chest (worked Chest example + Design Output Format)
  - `event-bus` (16.8 → 14.7 KB) — 1 reference: testing
- 5 new reference files created across the 4 restructured skills
- `docs/superpowers/notes/2026-05-06-token-budget-debt.md` — 4 → 0 deferred skills; v1.7.3 progress block added; initiative marked complete

> **Release notes:** Validator baseline at release: 0 errors, 17 warnings (8 deferred C# parity + 9 accepted GDScript-only + 0 token-budget). Down from 22 in v1.7.2. **Token-budget warnings closed: 4 → 0.** Every SKILL.md in the repo is now ≤ 16 KB; the v1.7.0 token-budget initiative spanning v1.7.0–v1.7.3 is complete (35 skills restructured, 0 over budget). No new agents, no new skills — pure token-budget patch release closing the queue. Repo-wide minimum stays at Godot 4.3+.

## [1.7.2] - 2026-05-07

### Changed

- 10 more skills restructured to **Pattern X** (core SKILL.md + `references/<topic>.md`) — the next 10 heaviest from the v1.7.1 token-budget debt list:
  - `gdscript-patterns` (23 → 14.8 KB) — 5 references: export-annotations, common-idioms, variadic-functions, abstract-classes, super-in-virtual-methods
  - `tween-animation` (22 → 13.2 KB) — 4 references: property-tweener-modifiers, looping-and-signals, lifecycle, common-recipes
  - `save-load` (22 → 4.6 KB) — 4 references: configfile, json-saves, save-architecture, version-migration
  - `dependency-injection` (20 → 9.1 KB) — 5 references: autoloads, export-injection, service-locator, scene-injection, testing-with-di
  - `godot-testing` (20 → 9.3 KB) — 3 references: tdd-workflow, running-tests, testing-patterns
  - `camera-system` (20 → 10.8 KB) — 4 references: camera-zones, camera3d-patterns, transitions, split-screen
  - `resource-pattern` (19 → 9.3 KB) — 5 references: editor-integration, configuration-pattern, collections, sharing-vs-unique, saving-resources (v1.6.0 C# parity preserved in collections + sharing-vs-unique)
  - `csharp-signals` (19 → 9.4 KB) — 4 references: disconnecting, awaiting-signals, custom-signal-patterns, connecting-gdscript-signals
  - `responsive-ui` (18 → 8.6 KB) — 4 references: pixel-art-setup, dpi-scaling, mobile, adaptive-layouts
  - `math-essentials` (18 → 12.4 KB) — 3 references: curves-and-paths, random-numbers, game-math-recipes
- 41 new reference files created across the 10 restructured skills
- `docs/superpowers/notes/2026-05-06-token-budget-debt.md` — 14 → 4 deferred skills; v1.7.2 progress block added
- `docs/token-budget.md` — regenerated to reflect post-restructure state

> **Release notes:** Validator baseline at release: 0 errors, 22 warnings (8 deferred C# parity + 10 accepted GDScript-only + 4 token-budget). Down from 42 in v1.7.1. Token-budget warnings closed: 14 → 4 (10 restructures). Deferred parity warnings closed: 14 → 8 (6 incidental closures as sections moved to references with their already-paired C# blocks). Accepted GDScript-only: 14 → 10 (4 gdscript-patterns sections moved into references). Repo-wide minimum stays at Godot 4.3+. Only 4 skills remain over the 16 KB SKILL.md budget — the v1.7.0 token-budget initiative is 86% complete after this release.

## [1.7.1] - 2026-05-07

### Changed

- 10 more skills restructured to **Pattern X** (core SKILL.md + `references/<topic>.md`) — the next 10 heaviest from the v1.7.0 token-budget debt list:
  - `input-handling` (27 → 14.5 KB) — 4 references: mouse, gamepad, touch, action-rebinding
  - `dialogue-system` (26 → 10.6 KB) — 5 references: dialogue-manager, branching-and-conditions, ui-presentation, external-formats, variable-interpolation
  - `multiplayer-sync` (26 → 10.4 KB) — 4 references: interpolation, client-prediction, lag-compensation, bandwidth-optimization
  - `shader-basics` (26 → 15.5 KB) — 5 references: 2d-shader-recipes, 3d-shader-recipes, post-processing, compositor-effects, stencil-buffer
  - `godot-debugging` (26 → 12.0 KB) — 4 references: signal-tracing, performance-debugging, scene-tree-debugging, systematic-method
  - `particles-vfx` (25 → 14.2 KB) — 5 references: vfx-recipes, trails, subemitters, attractors-and-collision, flipbook-animation (v1.6.0 C# parity preserved in references)
  - `procedural-generation` (24 → 4.9 KB) — 4 references: noise-generation, bsp-dungeons, cellular-automata, wave-function-collapse
  - `multiplayer-basics` (24 → 15.6 KB) — 3 references: spawning-networked-objects, player-join-flow, disconnect-handling
  - `xr-development` (24 → 15.0 KB) — 5 references: controllers-and-input, hand-tracking, grabbing-objects, xr-ui, passthrough
  - `2d-essentials` (24 → 8.6 KB) — 5 references: tilemap, parallax, lights-and-shadows, 2d-particles, custom-drawing (v1.6.0 C# parity preserved inline for 2D Antialiasing)
- 44 new reference files created across the 10 restructured skills
- `docs/superpowers/notes/2026-05-06-token-budget-debt.md` — 24 → 14 deferred skills; v1.7.1 progress block added
- `docs/token-budget.md` — regenerated to reflect post-restructure state

> **Release notes:** Validator baseline at release: 0 errors, 42 warnings (14 deferred C# parity + 14 accepted GDScript-only + 14 token-budget). Down from 56 in v1.7.0. Token-budget warnings closed: 24 → 14 (10 restructures). Deferred C# parity warnings closed: 18 → 14 (4 incidental closures as sections moved to references along with their already-paired C# blocks). The 10 restructured skills now load 50-80% lighter into agent context. No new agents, no new skills — pure token-budget patch release. Repo-wide minimum stays at Godot 4.3+.

## [1.7.0] - 2026-05-06

### Added

- `scripts/count-tokens.mjs` — byte-count + tokenizer-mode token measurement for skills, references, and agents
- `docs/token-budget.md` — per-skill / per-agent token costs across Claude / GPT (cl100k_base)
- **gdscript-advanced** skill — production-grade GDScript depth (8 sections: performance idioms, metaprogramming, `@tool` lifecycle, async pitfalls, signal/Callable trade-offs, profiler-driven idioms, common pitfalls); GDScript-only by design via the new validator allowlist
- **godot-tools-engineer** agent — editor-plugin specialist (custom inspectors, gizmos, `@tool` scripts, plugin distribution); GDExtension explicitly out of scope (deferred to v1.8)
- `docs/superpowers/notes/2026-05-06-token-budget-debt.md` — debt-tracking note for the 24 over-budget skills not restructured this release
- **addon-development** — full C# parity for sections 4 / 6 / 7 / 8 (Custom Inspector Plugin, Custom Resource Editors, Gizmos, Testing Plugins); first skill in the repo with fully closed C# parity

### Changed

- `validate-skills.mjs` — three additions:
  - `[token-budget-exceeded]` warning at 16 KB SKILL.md ceiling
  - `[orphan-reference]` warning when a `references/*.md` file is not linked from its parent SKILL.md
  - `GDSCRIPT_ONLY_BY_DESIGN` allowlist re-categorizes parity warnings for `gdscript-patterns` / `gdscript-advanced` from `csharp-parity-missing` (deferred debt) to `csharp-parity-accepted` (intentional)
- 11 skills restructured using **Pattern X** (core SKILL.md + `references/<topic>.md`):
  - Top 10 ≥ 28 KB: `godot-optimization` (37 → 11.5 KB), `ai-navigation` (37 → 15.6), `animation-system` (35 → 16.0), `3d-essentials` (35 → 15.9), `physics-system` (34 → 15.9), `dedicated-server` (31 → 11.4), `hud-system` (28 → 11.2), `inventory-system` (28 → 13.5), `audio-system` (28 → 13.6), `godot-ui` (27 → 13.7)
  - `addon-development` (20 → 12.0 KB), restructured as part of the `godot-tools-engineer` dogfood
- `godot-game-dev`, `godot-game-architect` — extended routing notes to cover `godot-tools-engineer`
- `using-godot-prompter` — added explicit per-platform reference links (codex, copilot, cursor, gemini) to close orphan-reference warnings the new rule surfaces
- 50 new reference files created across 11 restructured skills + the new `gdscript-advanced` skill
- CONTRIBUTING.md release checklist now includes the `count-tokens.mjs --tokenizer --markdown` regeneration step before tagging

> **Release notes:** Validator baseline at release: 0 errors, 56 warnings (18 deferred C# parity + 14 accepted GDScript-only + 24 token-budget). Up from 32 in v1.6.0 because the new budget rule surfaces existing debt that was previously invisible. Deferred parity dropped one beyond the planned 19 because Pattern X moved at least one previously-flagged section into a `references/` file alongside its existing C# block, incidentally closing the gap. The 11 restructured skills now load 50-60% lighter into agent context. Repo-wide minimum stays at Godot 4.3+. Agent count: 8 → 9. Skill count: 44 → 45. addon-development becomes the first skill in the repo with fully closed C# parity.

## [1.6.0] - 2026-05-02

### Added

- **godot-animator** agent — animation graph specialist (AnimationPlayer vs AnimationTree decisions, blend trees, IKModifier3D family, BoneConstraint3D, retargeting); distinguishes animation FSM from gameplay FSM
- **godot-csharp-engineer** agent — C#-first specialist with two modes: user-code mode (idiomatic C#, `[Signal]` delegates, GC-light, Variant-light) and parity mode for closing this repo's own C# parity debt
- **godot-ui-designer** agent — Control-tree UI specialist (container-driven layout, Theme resources, responsive design, `TranslationServer` / RTL hooks, Godot 4.5+ FoldableContainer / Stacked Label Effects)
- **animation-system** — IKModifier3D solver comparison (cost / joint count / notes per solver), two-bone arm reach recipe with influence blending (CCDIK3D), foot placement on terrain recipe (FABRIK3D + raycast); GDScript and C# parity for both recipes (Godot 4.6+)

### Changed

- **godot-game-dev** and **godot-game-architect** agent descriptions — added routing notes deferring to `godot-csharp-engineer`, `godot-animator`, and `godot-ui-designer` for matching specialties
- C# parity sweep — closed 10 short / trivial deferred sections via `godot-csharp-engineer` in parity mode:
  - `2d-essentials` — 2D Antialiasing
  - `audio-system` — Spatial Audio (2D & 3D)
  - `component-system` — Wiring Components
  - `dedicated-server` — Headless Export
  - `dependency-injection` — The Problem
  - `localization` — Right-to-Left (RTL) Support
  - `particles-vfx` — Subemitters; Flipbook Animation (2D)
  - `resource-pattern` — Resource Collections; Sharing vs Unique

### Fixed

- `scripts/bump-version.mjs` — find the `godot-prompter` plugin in sibling marketplaces by name instead of by array index. Previously bumped the wrong plugin in multi-plugin marketplaces (e.g. skillsmith, where `logseq-brain` is at index 0).

> **Release notes:** Validator baseline at release: 0 errors, 32 warnings (down from 42 in v1.5.0). Agent count: 5 → 8. Skill count unchanged at 44. Repo-wide minimum stays at Godot 4.3+; new IK content is annotated `(Godot 4.6+)` since IKModifier3D requires 4.6.

## [1.5.0] - 2026-04-30

### Added

- **godot-shader-author** agent — shader specialist for canvas_item / spatial / particles / sky / fog shaders, post-processing, and Compositor effects
- **godot-performance-profiler** agent — profiler-driven bottleneck diagnosis with prescriptive fixes from godot-optimization
- `scripts/validate-skills.mjs` — validates SKILL.md frontmatter, cross-references, GDScript/C# parity, and implementation checklists; 0 errors at release (42 C# parity warnings documented as deferred debt)
- `scripts/bump-version.mjs` — bumps version across `package.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, and sibling marketplace repos
- `.github/workflows/release.yml` — tag-triggered release workflow with marketplace PR automation
- **gdscript-patterns** — added Variadic Functions and Abstract Classes (Godot 4.5+)
- **physics-system** — added SoftBody3D Forces and Impulses; updated Jolt note for 4.6 stable; updated Physics Interpolation for 4.5 SceneTree restructure
- **shader-basics** — added Stencil Buffer Effects, SMAA Antialiasing, Shader Baker (Godot 4.5+)
- **3d-essentials** — added Specular Occlusion, Bent Normal Maps (4.5+); SSR overhaul, Glow/AgX controls (4.6+)
- **animation-system** — added BoneConstraint3D Modifiers (4.5+); IKModifier3D family (4.6+)
- **xr-development** — added 4.5+ features (D3D12 backend, foveated rendering, Render Models, SpaceWarp, visionOS export); 4.6+ features (OpenXR 1.1, Spatial Entities)
- **ai-navigation** — added Dedicated 2D Navigation Server (Godot 4.5+)
- **export-pipeline** — added Shader Baker and Windows Native Resource Editing (Godot 4.5+)
- **godot-ui** — added FoldableContainer and Stacked Label Effects (Godot 4.5+)
- **localization** — added Editor Locale Preview (4.5+); CSV Plural and Context Support (4.6+)

### Changed

- **gdscript-patterns** — added intent note (skill is GDScript-only by design)
- **godot-debugging** — added Implementation Checklist
- **using-godot-prompter** — added Related skills line and Implementation Checklist
- **multiplayer-sync** — standardized Related skills line to canonical form; added ai-navigation reciprocal cross-reference
- **camera-system** — added cross-references to math-essentials and tween-animation
- **player-controller** — added cross-references to 3d-essentials, animation-system, input-handling, and ai-navigation
- **state-machine** — added cross-references to animation-system and dialogue-system
- **input-handling** — added cross-reference to xr-development
- **responsive-ui** — added cross-references to input-handling and localization
- **tween-animation** — added cross-references to math-essentials and particles-vfx
- Cross-references audited across all 44 skills — added 21 reciprocal entries; standardized cross-reference formatting repo-wide

> **Release notes:** Validator baseline at release: 0 errors, 42 warnings (all C# parity — documented in `docs/superpowers/notes/2026-04-30-csharp-parity-debt.md`). Repo-wide minimum stays at Godot 4.3+; new content for 4.5/4.6 is additive with explicit version annotations.

## [1.4.1] - 2026-04-09

### Fixed

- **using-godot-prompter** — added coexistence section ensuring GodotPrompter skills are invoked even when another workflow plugin (e.g., Superpowers) drives the session
- **godot-brainstorming** — rewrote Step 4 to inject a `## GodotPrompter` section into project CLAUDE.md and annotate plan tasks with required skill references
- **godot-project-setup** — added CLAUDE.md GodotPrompter section to project setup checklist

## [1.4.0] - 2026-04-09

### Added

- **localization** skill — TranslationServer, CSV/PO translation files, locale switching, RTL support, pluralization
- **procedural-generation** skill — seeded randomness, FastNoiseLite, BSP dungeons, cellular automata caves, wave function collapse
- **xr-development** skill — OpenXR setup, XR controllers, hand tracking, physics grabbing, XR UI, passthrough, Meta Quest export
- 3 new skills bringing total from 41 to 44

### Changed

- **gdscript-patterns** — added `super()` in virtual methods section (Godot 4 breaking change from 3.x)
- **audio-system** — added interactive music streams (AudioStreamPlaylist, AudioStreamSynchronized, AudioStreamInteractive) and runtime WAV loading (Godot 4.3/4.4+)
- **ai-navigation** — added async navigation baking on background threads (Godot 4.4+)
- **animation-system** — added Animation Markers, LookAtModifier3D, SpringBoneSimulator3D, animation retargeting (Godot 4.3/4.4+)
- **shader-basics** — added Compositor effects and custom render passes (Godot 4.3+)
- **state-machine** — added hierarchical and parallel FSM patterns for complex characters
- **2d-essentials** — added TileMap node deprecation notice (use TileMapLayer instead)
- **physics-system** — added Jolt Physics as default recommendation for new 3D projects (Godot 4.4+)

## [1.3.0] - 2026-04-08

### Added

- **input-handling** skill — InputEvent system, Input Map actions, controllers/gamepads, mouse/touch, action rebinding, input architecture
- **3d-essentials** skill — materials, lighting, shadows, environment, global illumination, fog, LOD, occlusion culling, decals, MultiMesh, renderer comparison
- **tween-animation** skill — Tween class, easing/transitions, chaining/parallel, property/method/callback tweeners, common UI and gameplay motion recipes
- **particles-vfx** skill — GPUParticles2D/3D, ParticleProcessMaterial, emission shapes, subemitters, trails, attractors, collision, turbulence, flipbook animation, VFX recipes
- **gdscript-patterns** skill — static typing, await/coroutines, lambdas, match/pattern matching, export annotations, inner classes, common GDScript idioms
- **math-essentials** skill — vectors, transforms, interpolation (lerp/slerp/move_toward/smoothstep), curves/paths, random number generation, common game math recipes
- **assets-pipeline** skill — image import/compression, 3D scene import with naming conventions, audio formats, resource formats (.tres/.res), threaded loading
- 7 new skills bringing total from 34 to 41

## [1.2.0] - 2026-04-07

### Added

- **physics-system** skill — RigidBody2D/3D, StaticBody, Area2D/3D, raycasting, collision shapes/layers, Jolt physics, physics interpolation, ragdolls, SoftBody3D, and troubleshooting
- **2d-essentials** skill — TileMaps, parallax scrolling, 2D lights and shadows, 2D particles, custom drawing, 2D meshes, antialiasing, and pixel-perfect snapping
- Superpowers plugin attribution in README
- Author and support section in README
- Bidirectional cross-references across all related skills

## [1.1.0] - 2026-04-06

### Added

- **animation-system** skill — AnimationPlayer, AnimationTree, blend trees, state machines, sprite animation, and code-driven animation
- **shader-basics** skill — Godot shader language, visual shaders, common visual recipes, and post-processing effects
- **audio-system** skill — audio buses, AudioStreamPlayer, spatial audio, music management, SFX pooling, and dynamic mixing
- Release process documentation in CONTRIBUTING.md
- GitHub Sponsors and Buy Me a Coffee funding configuration

### Removed

- Trial project test files (replaced by real Godot project validation)

## [1.0.0] - 2026-04-06

### Added

- 32 skills covering Godot 4.3+ development (GDScript + C#)
- **Core/Process:** godot-project-setup, godot-brainstorming, godot-code-review, godot-debugging, godot-testing, using-godot-prompter
- **Architecture:** scene-organization, state-machine, event-bus, component-system, resource-pattern, dependency-injection
- **Gameplay:** player-controller, animation-system, audio-system, inventory-system, dialogue-system, save-load, ai-navigation, camera-system
- **Rendering/Visual:** shader-basics
- **UI/UX:** godot-ui, responsive-ui, hud-system
- **Multiplayer:** multiplayer-basics, multiplayer-sync, dedicated-server
- **Build/Deploy:** export-pipeline, godot-optimization, addon-development
- **C#:** csharp-godot, csharp-signals
- Cross-references between related skills
- 3 specialized agents: godot-game-architect, godot-game-dev, godot-code-reviewer
- Claude Code plugin structure (.claude-plugin/plugin.json)
- Platform support: Claude Code, Copilot CLI, Gemini CLI, Codex, Cursor, OpenCode
- Trial project validation (13/15 PASS, 2/15 PARTIAL)
- Agent integration test plan
