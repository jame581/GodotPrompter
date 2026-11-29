#!/usr/bin/env node
// Validates skills/*/SKILL.md and agents/*.md for structure and resolvable cross-references,
// plus C#-parity across skills/*/references/*.md, plus repo-wide text the plugin scanner flags.
import { readdirSync, readFileSync, existsSync, statSync, lstatSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SKILLS_DIR = join(ROOT, 'skills');
const AGENTS_DIR = join(ROOT, 'agents');

const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
const includeFixtures = args.includes('--include-fixtures');

// Token-budget rule: skills must keep SKILL.md under 16 KB (error — fails CI).
// An advisory warning fires at >= 15.5 KB so authors get a signal before the hard wall.
// References (skills/<name>/references/*.md) are unrestricted because they only load on demand.
const TOKEN_BUDGET_BYTES = 16 * 1024;
const TOKEN_BUDGET_APPROACHING_BYTES = 15.5 * 1024;

// Skills that are intentionally GDScript-only by design. Their sections still emit
// a `csharp-parity-accepted` warning (so the count is visible) but do NOT count as
// deferred parity debt.
// 'beehave' is a GDScript-only addon (no official C# API), so its sections are accepted, not debt.
const GDSCRIPT_ONLY_BY_DESIGN = new Set(['gdscript-patterns', 'gdscript-advanced', 'beehave', 'popochiu']);

// Card rule: the SessionStart hook injects the region delimited by
// <!-- <NAME>-START --> / <!-- <NAME>-END --> from these skills. The region is a slice of the
// skill itself (never a copy) so it cannot drift. It is injected on every session start AND
// every compaction, so it is capped.
const CARD_BUDGET_BYTES = 3 * 1024;
const CARD_SPECS = [
  { skill: 'using-godot-prompter', marker: 'SESSION-CARD' },
  { skill: 'godot-mentor', marker: 'MENTOR-CARD' },
];

const errors = [];
const warnings = [];

function record(list, file, rule, message) {
  list.push({ file: file.replace(ROOT + (process.platform === 'win32' ? '\\' : '/'), '').replace(/\\/g, '/'), rule, message });
}

// Minimal YAML frontmatter parser — handles flat key: value pairs and `key: |` block scalars.
function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return { data: null, body: content };
  const block = match[1];
  const data = {};
  const lines = block.split(/\r?\n/);
  let currentKey = null;
  let blockBuffer = [];
  for (const line of lines) {
    const blockStart = line.match(/^([a-zA-Z_-]+):\s*\|\s*$/);
    const flat = line.match(/^([a-zA-Z_-]+):\s*(.*)$/);
    if (blockStart) {
      if (currentKey) data[currentKey] = blockBuffer.join('\n').trim();
      currentKey = blockStart[1];
      blockBuffer = [];
    } else if (currentKey && /^\s+/.test(line)) {
      blockBuffer.push(line.replace(/^\s+/, ''));
    } else if (flat) {
      if (currentKey) { data[currentKey] = blockBuffer.join('\n').trim(); currentKey = null; blockBuffer = []; }
      data[flat[1]] = flat[2].trim();
    }
  }
  if (currentKey) data[currentKey] = blockBuffer.join('\n').trim();
  return { data, body: content.slice(match[0].length) };
}

function listSkills() {
  return readdirSync(SKILLS_DIR)
    .filter(name => statSync(join(SKILLS_DIR, name)).isDirectory())
    .map(name => ({ name, path: join(SKILLS_DIR, name, 'SKILL.md') }))
    .filter(s => existsSync(s.path));
}

const skillNames = new Set(listSkills().map(s => s.name));

// Cross-reference detection sources:
//   1. The "Related skills" line — extract every **name** between the colon and the period.
//   2. Phrases of the form `see **<name>** skill` or `(see **<name>** skill)` anywhere in the body.
// Bare **emphasis** elsewhere is intentionally NOT parsed (too noisy — e.g., **collision_mask**).
function extractCrossRefs(body) {
  const refs = [];
  const relatedLine = body.match(/^\s*>\s*\*\*Related skills:\*\*([^\n]+)/m);
  if (relatedLine) {
    // Skill names may start with a digit (2d-essentials, 3d-essentials).
    for (const m of relatedLine[1].matchAll(/\*\*([a-z0-9][a-z0-9-]+)\*\*/g)) {
      refs.push({ name: m[1], context: 'related-skills-line' });
    }
  }
  for (const m of body.matchAll(/\(?\s*see\s+\*\*([a-z0-9][a-z0-9-]+)\*\*\s+skill\s*\)?/gi)) {
    refs.push({ name: m[1], context: 'see-X-skill' });
  }
  return refs;
}

// --- Section helpers, shared by the SKILL.md and references/*.md parity checks ---

// Blank out heading-shaped lines that occur INSIDE fenced code blocks (GDScript comments start
// with `#`, so doc-comments look like headings) before any splitting.
function maskFencedHeadings(body) {
  let inFence = false;
  return body.split('\n').map(line => {
    if (/^```/.test(line)) inFence = !inFence;
    return inFence && /^#{2,6}\s+/.test(line) ? '__MASKED_FENCE_HEADER__' : line;
  }).join('\n');
}

// Split a markdown body into sections at the given heading level (default `## `).
function splitSections(body, level = 2) {
  return maskFencedHeadings(body).split(new RegExp(`^#{${level}}\\s+`, 'm')).slice(1);
}

// SKILL.md always sections at `## `. References are less uniform: most use `## `, but several
// put everything under a single H1 and section at `### `. Splitting those at H2 yields zero
// sections, which would silently skip the file — so pick the shallowest level actually present.
function splitReferenceSections(body) {
  return /^##\s+/m.test(maskFencedHeadings(body)) ? splitSections(body, 2) : splitSections(body, 3);
}

const hasGdscript = section => /```gdscript[\s\S]*?```/m.test(section);
const hasCsharp = section => /```csharp[\s\S]*?```/m.test(section);
const sectionTitle = section => section.split('\n', 1)[0].slice(0, 60);

// Section-level parity exemption:  <!-- csharp-parity: n/a — why -->
//
// GDSCRIPT_ONLY_BY_DESIGN is skill-level, which is too coarse for a file that is mostly
// translatable but holds one section that genuinely cannot have a C# counterpart — "Static
// Typing Benefits" has no C# analogue because C# is statically typed by definition, yet
// `preload vs load` two headings down is a real gap worth reporting.
//
// The obvious workaround is worse than the problem: renaming a heading to "… (GDScript)" makes
// isLanguagePartitioned() true for the WHOLE file, silently downgrading every other section in
// it to a file-level check. Hence an explicit marker, scoped to the section it sits in.
//
// A reason is mandatory — an exemption that cannot say why is indistinguishable from an
// unwritten example, which is exactly what this check exists to surface.
//
// `[\s\S]*?` (not `[^>]*?`) so a reason may contain `>` — "depth > 4", "<Control> docs". Lazy,
// terminated by the first `-->`, which is how an HTML comment actually ends. `n\/a\b` is anchored
// so `n/away` is not read as an exemption with the reason "way".
const PARITY_EXEMPT_RE = /<!--\s*csharp-parity:\s*n\/a\b\s*(?:[—–-]\s*)?([\s\S]*?)\s*-->/i;

// Blank out fenced blocks entirely before looking for the marker. A reference that DOCUMENTS the
// marker inside a ```markdown fence would otherwise exempt its own section — the same
// self-reference trap the card rules guard against with `card-marker-duplicate`.
function maskFencedBlocks(body) {
  let inFence = false;
  return body.split('\n').map(line => {
    if (/^\s*```/.test(line)) { inFence = !inFence; return ''; }
    return inFence ? '' : line;
  }).join('\n');
}

const parityExemption = section => {
  const m = maskFencedBlocks(section).match(PARITY_EXEMPT_RE);
  return m ? { reason: m[1].trim() } : null;
};

// Shared by the SKILL.md and references/ parity loops. Returns true when the caller should stop
// (either the section is legitimately exempt, or the marker was malformed and already reported).
//
// The reason check runs for EVERY marker, not only for sections that are missing C# — otherwise a
// reasonless marker sits undetected on a section that happens to have C# today and only starts
// failing CI when someone later edits that section.
function handleParityExemption(section, title, path) {
  const exempt = parityExemption(section);
  if (!exempt) return false;
  if (!exempt.reason) {
    record(errors, path, 'csharp-parity-exempt-no-reason',
      `Section "${title}" is marked csharp-parity: n/a with no reason given`);
    return true;
  }
  if (hasGdscript(section) && !hasCsharp(section)) {
    record(warnings, path, 'csharp-parity-accepted-reference',
      `Section "${title}" is GDScript-only by design: ${exempt.reason}`);
  }
  return true;
}

// Some reference files are organised BY LANGUAGE rather than by topic — "## GDScript" / "## C#",
// "## Dash (GDScript)" / "## Dash (C#)", "### State Machine — GDScript" / "### … — C#". There, a
// GDScript-only section is expected (its C# counterpart is a sibling), so per-section parity
// fires falsely. Detect that layout and fall back to file-level parity.
//
// Deliberately strict about what counts as a language marker: the title must BE the language, or
// end with it after a bracket or dash separator. A heading that merely MENTIONS C# in prose
// (e.g. "Connecting without disconnecting in C#") names a topic, not a partition, and must not
// suppress the check.
function isLanguagePartitioned(sections) {
  return sections.some(section => {
    const title = sectionTitle(section).trim();
    return /^(C#|GDScript)$/i.test(title)
      || /\((C#|GDScript)\)$/i.test(title)
      || /[—–-]\s*(C#|GDScript)$/i.test(title);
  });
}

// Nonexistent-API rule (error — fails CI): a denylist of APIs we have caught being invented in
// GDScript examples. Issue #17: gdscript-advanced shipped `await Signal.any([...])` from v1.7.0
// onward, and it never parsed in any Godot release. This cannot prove an API exists — only that a
// known-bad one has not come back.
//
// Only ```gdscript fences are scanned — comments inside them included. Prose saying an API does not
// exist is precisely the guidance that stops an agent reaching for it, and `ToSignal()` is correct
// inside ```csharp.
const NONEXISTENT_GDSCRIPT_APIS = [
  { re: /\bSignal\.(?:any|all)\s*\(/, hint: 'no released Godot 4.x can await several signals at once (godotengine/godot-proposals#13597 proposes global any()/all()) — race the signals with lambdas and a timer instead' },
  { re: /\bToSignal\s*\(/, hint: 'C#-only — GDScript awaits the signal directly: `await obj.signal_name`' },
  // Godot 3 high-level multiplayer, removed in 4.0. Agents still write it; see multiplayer-basics §3.
  { re: /^\s*(?:remote|master|puppet|remotesync|mastersync|puppetsync)\s+(?:func|var)\b/, hint: 'Godot 3 RPC keyword — Godot 4 uses the @rpc annotation: @rpc("any_peer"), @rpc("authority"), add "call_local" for the *sync variants' },
  { re: /\b(?:rset|rset_id|rset_unreliable|rset_unreliable_id|rpc_unreliable|rpc_unreliable_id)\s*\(/, hint: 'Godot 3 only — set the transfer mode in @rpc(...) and call method.rpc(); replicate properties with MultiplayerSynchronizer' },
  { re: /\b(?:is_network_master|set_network_master|get_network_master|get_network_unique_id|get_rpc_sender_id|is_network_server)\s*\(/, hint: 'Godot 3 only — use is_multiplayer_authority(), set_multiplayer_authority(), multiplayer.get_unique_id(), multiplayer.get_remote_sender_id(), multiplayer.is_server()' },
  { re: /\bNetworkedMultiplayerENet\b|\bnetwork_peer\b/, hint: 'Godot 3 only — use ENetMultiplayerPeer and multiplayer.multiplayer_peer' },
];

// Line-based, like maskFencedBlocks: a fence is a line that STARTS with ``` (indentation allowed).
// Pairing ``` markers across the whole text instead lets a mid-sentence "```gdscript" in prose open a
// phantom block that swallows the real opener as its closer, so the real block is never scanned.
function validateGdscriptApis(content, path) {
  let fenceLang = null;  // language of the open fence, or null outside one
  content.split(/\r?\n/).forEach((line, i) => {
    const fence = line.match(/^\s*```\s*([\w#+-]*)/);
    if (fence) {
      fenceLang = fenceLang === null ? fence[1].toLowerCase() : null;
      return;
    }
    if (fenceLang !== 'gdscript') return;
    for (const { re, hint } of NONEXISTENT_GDSCRIPT_APIS) {
      const hit = line.match(re);
      if (hit) {
        record(errors, path, 'gdscript-nonexistent-api',
          `line ${i + 1}: GDScript example uses ${hit[0].replace(/\s*\($/, '()')}: ${hint}`);
      }
    }
  });
}

function validateSkill({ name, path }) {
  const content = readFileSync(path, 'utf8');
  validateGdscriptApis(content, path);
  const { data, body } = parseFrontmatter(content);

  if (!data) {
    record(errors, path, 'frontmatter-missing', 'No YAML frontmatter found');
    return;
  }
  if (!data.name) record(errors, path, 'frontmatter-name-missing', 'Frontmatter missing required key: name');
  if (!data.description) record(errors, path, 'frontmatter-description-missing', 'Frontmatter missing required key: description');
  if (data.name && data.name !== name) record(errors, path, 'frontmatter-name-mismatch', `Frontmatter name "${data.name}" does not match folder name "${name}"`);

  // Cross-references must resolve
  const refs = extractCrossRefs(body);
  for (const ref of refs) {
    if (!skillNames.has(ref.name)) {
      record(errors, path, 'cross-ref-broken', `Cross-reference "${ref.name}" (${ref.context}) does not match any skill folder`);
    }
  }

  // Warning: missing "Related skills" line in the expected position (after H1, before first numbered section)
  const headerMatch = body.match(/^#\s+[^\n]+\n([\s\S]*?)^##\s+/m);
  if (headerMatch && !headerMatch[1].includes('**Related skills:**')) {
    record(warnings, path, 'related-skills-line-missing', 'No "**Related skills:**" line found between H1 and first numbered section');
  }
  // Error: a Related line that is not a `> ` blockquote is invisible to the cross-ref check above
  // and to generate-skill-index.mjs, so its skills silently get no related list.
  if (headerMatch && /^(?!\s*>)[^\n]*\*\*Related skills:\*\*/m.test(headerMatch[1])) {
    record(errors, path, 'related-skills-line-format', 'The "**Related skills:**" line must be a blockquote: "> **Related skills:** **skill-a** for X, ..."');
  }

  // Warning: GDScript blocks without paired C# blocks in the same numbered section.
  const sections = splitSections(body);
  // Determine whether this skill is on the gdscript-only-by-design allowlist.
  // The skill name is the parent folder name of SKILL.md.
  const skillName = path.split(/[\\/]/).slice(-2, -1)[0];
  const isGdscriptOnly = GDSCRIPT_ONLY_BY_DESIGN.has(skillName);

  for (const section of sections) {
    const title = sectionTitle(section);
    // Honour the per-section marker here too — CLAUDE.md documents it for skills generally, and
    // a marker that silently does nothing in SKILL.md is worse than no marker at all.
    if (handleParityExemption(section, title, path)) continue;
    if (hasGdscript(section) && !hasCsharp(section)) {
      const rule = isGdscriptOnly ? 'csharp-parity-accepted' : 'csharp-parity-missing';
      const msg = isGdscriptOnly
        ? `Section "${title}" is GDScript-only by design (allowlisted skill)`
        : `Section "${title}" has GDScript but no C# block`;
      record(warnings, path, rule, msg);
    }
  }

  // Warning: implementation checklist at end (look for `- [ ]` within the last ~40 lines)
  const tail = body.split('\n').slice(-40).join('\n');
  if (!/-\s*\[\s*\]/.test(tail)) {
    record(warnings, path, 'checklist-missing', 'No implementation checklist (`- [ ]` items) found near end of file');
  }

  // Token-budget rule: error at >= 16 KB (fails CI), advisory warning at >= 15.5 KB.
  // Measured on LF-normalized bytes so Windows (CRLF) checkouts match CI — see v1.10.1 CRLF caveat.
  // Restructure long skills using Pattern X (core SKILL.md + references/<topic>.md).
  const sizeBytes = Buffer.byteLength(content.replace(/\r\n/g, '\n'), 'utf8');
  const kb = (sizeBytes / 1024).toFixed(1);
  if (sizeBytes >= TOKEN_BUDGET_BYTES) {
    record(errors, path, 'token-budget-exceeded', `SKILL.md is ${kb} KB (budget: ${TOKEN_BUDGET_BYTES / 1024} KB) — split into references/*.md (Pattern X)`);
  } else if (sizeBytes >= TOKEN_BUDGET_APPROACHING_BYTES) {
    record(warnings, path, 'token-budget-approaching', `SKILL.md is ${kb} KB (>= ${TOKEN_BUDGET_APPROACHING_BYTES / 1024} KB) — approaching the ${TOKEN_BUDGET_BYTES / 1024} KB budget`);
  }
}

function validateAgent(path) {
  const content = readFileSync(path, 'utf8');
  const { data, body } = parseFrontmatter(content);
  if (!data) {
    record(errors, path, 'agent-frontmatter-missing', 'No YAML frontmatter found');
    return;
  }
  if (!data.name) record(errors, path, 'agent-frontmatter-name-missing', 'Frontmatter missing required key: name');
  if (!data.description) record(errors, path, 'agent-frontmatter-description-missing', 'Frontmatter missing required key: description');

  // Cross-references in agents (look for `skills/<name>/SKILL.md` paths and **name** mentions in skill lists)
  for (const m of body.matchAll(/skills\/([a-z][a-z0-9-]+)\/SKILL\.md/g)) {
    if (!skillNames.has(m[1])) {
      record(errors, path, 'agent-skill-path-broken', `Agent references skills/${m[1]}/SKILL.md but no such skill exists`);
    }
  }
}

function validateCard(path, markerName, budgetBytes) {
  const content = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const start = `<!-- ${markerName}-START -->`;
  const end = `<!-- ${markerName}-END -->`;
  const si = content.indexOf(start);
  const ei = content.indexOf(end);

  if (si === -1 || ei === -1) {
    const missing = [si === -1 ? start : null, ei === -1 ? end : null].filter(Boolean).join(' and ');
    record(errors, path, 'card-marker-missing', `Missing ${missing} — the SessionStart hook injects this region`);
    return;
  }
  if (ei < si) {
    record(errors, path, 'card-marker-malformed', `${end} appears before ${start}`);
    return;
  }
  // The hook extracts the FIRST region only. A second pair — e.g. a fenced example documenting
  // the markers above the real card — would silently become the injected payload.
  if (content.indexOf(start, si + start.length) !== -1 || content.indexOf(end, ei + end.length) !== -1) {
    record(errors, path, 'card-marker-duplicate', `${markerName} markers appear more than once — the hook extracts the first region only`);
    return;
  }
  const raw = content.slice(si + start.length, ei);
  if (raw.trim().length === 0) {
    record(errors, path, 'card-empty', `Region between ${start} and ${end} is empty — the hook would inject nothing`);
    return;
  }
  // Measure what the hook ACTUALLY injects, not a trimmed view of it. hooks/session-start emits
  // every line strictly between the markers, each with its newline — blank padding lines included.
  // Trimming here would under-count the payload and let an oversized card past CI.
  const injected = raw.replace(/^\r?\n/, '');
  const bytes = Buffer.byteLength(injected, 'utf8');
  if (bytes > budgetBytes) {
    record(errors, path, 'card-oversized', `${markerName} region is ${(bytes / 1024).toFixed(1)} KB (cap: ${budgetBytes / 1024} KB) — it is injected on every session start and compaction`);
  }
}

// Run
const targets = listSkills();
if (includeFixtures) {
  const fixturesDir = join(ROOT, 'scripts', 'fixtures');
  if (existsSync(fixturesDir)) {
    for (const name of readdirSync(fixturesDir)) {
      const path = join(fixturesDir, name, 'SKILL.md');
      if (existsSync(path)) targets.push({ name, path });
    }
  }
}
for (const t of targets) validateSkill(t);

// Card regions injected by the SessionStart hook.
for (const spec of CARD_SPECS) {
  const cardPath = join(SKILLS_DIR, spec.skill, 'SKILL.md');
  if (!existsSync(cardPath)) {
    record(errors, cardPath, 'card-skill-missing', `CARD_SPECS names skills/${spec.skill} but no SKILL.md exists there`);
    continue;
  }
  validateCard(cardPath, spec.marker, CARD_BUDGET_BYTES);
}
if (includeFixtures) {
  const cardFixtures = join(ROOT, 'scripts', 'fixtures');
  if (existsSync(cardFixtures)) {
    for (const name of readdirSync(cardFixtures).filter(n => n.startsWith('session-card-'))) {
      const cardPath = join(cardFixtures, name, 'SKILL.md');
      if (existsSync(cardPath)) validateCard(cardPath, 'SESSION-CARD', CARD_BUDGET_BYTES);
    }
  }
}

// Orphan-reference check: every skills/<name>/references/*.md must be linked from its parent SKILL.md.
function validateOrphanReferences() {
  for (const t of targets) {
    const skillDir = t.path.replace(/[\\/]SKILL\.md$/, '');
    const refsDir = join(skillDir, 'references');
    if (!existsSync(refsDir)) continue;
    const skillContent = readFileSync(t.path, 'utf8');
    for (const ref of readdirSync(refsDir).filter(n => n.endsWith('.md'))) {
      // Look for a relative link from SKILL.md to the reference file.
      // Accept both `references/<file>.md` and `./references/<file>.md`.
      const pattern = new RegExp(`references[\\\\/]${ref.replace('.', '\\.')}`);
      if (!pattern.test(skillContent)) {
        record(warnings, join(refsDir, ref), 'orphan-reference', `References file is not linked from skills/${t.name}/SKILL.md`);
      }
    }
  }
}
validateOrphanReferences();

// C#-parity check for skills/<name>/references/*.md.
//
// Pattern X moves overflow out of SKILL.md into references/, which used to remove that content
// from parity enforcement entirely: the section left behind in SKILL.md has no code blocks, so
// `csharp-parity-*` passed vacuously while the GDScript/C# pair lived where nothing looked.
// Walking references/ closes that hole. Findings carry distinct `-reference` rule codes so they
// stay filterable from the SKILL.md ones. Warning-level, like the SKILL.md check — never fails CI.
//
// Note this is parity only. References remain exempt from the byte budget by design; that is the
// whole point of moving content into them.
function validateReferenceParity() {
  for (const t of targets) {
    const refsDir = join(t.path.replace(/[\\/]SKILL\.md$/, ''), 'references');
    if (!existsSync(refsDir)) continue;
    const isGdscriptOnly = GDSCRIPT_ONLY_BY_DESIGN.has(t.name);
    const rule = isGdscriptOnly ? 'csharp-parity-accepted-reference' : 'csharp-parity-missing-reference';

    for (const ref of readdirSync(refsDir).filter(n => n.endsWith('.md'))) {
      const refPath = join(refsDir, ref);
      const body = readFileSync(refPath, 'utf8');
      // Pattern X moves examples here, so the nonexistent-API rule rides this walk too — before any
      // of the parity `continue`s below, which must not skip it.
      validateGdscriptApis(body, refPath);
      const sections = splitReferenceSections(body);

      // A few references carry no headings below the H1 at all, so there is nothing to section.
      // Check the file as a whole rather than skipping it.
      if (sections.length === 0) {
        if (hasGdscript(body) && !hasCsharp(body)) {
          record(warnings, refPath, rule, isGdscriptOnly
            ? 'Unsectioned reference is GDScript-only by design (allowlisted skill)'
            : 'Unsectioned reference has GDScript but no C# block');
        }
        continue;
      }

      // Organised by language: the C# counterpart is a sibling section, so check the file as a
      // whole rather than per section.
      if (isLanguagePartitioned(sections)) {
        if (sections.some(hasGdscript) && !sections.some(hasCsharp)) {
          record(warnings, refPath, rule, isGdscriptOnly
            ? 'Language-partitioned reference is GDScript-only by design (allowlisted skill)'
            : 'Language-partitioned reference has GDScript sections but no C# section');
        }
        continue;
      }

      for (const section of sections) {
        const title = sectionTitle(section);
        if (handleParityExemption(section, title, refPath)) continue;
        if (hasGdscript(section) && !hasCsharp(section)) {
          record(warnings, refPath, rule, isGdscriptOnly
            ? `Section "${title}" is GDScript-only by design (allowlisted skill)`
            : `Section "${title}" has GDScript but no C# block`);
        }
      }
    }
  }
}
validateReferenceParity();

if (existsSync(AGENTS_DIR)) {
  for (const name of readdirSync(AGENTS_DIR).filter(n => n.endsWith('.md'))) {
    validateAgent(join(AGENTS_DIR, name));
  }
}

// Scanner-pattern rule (error — fails CI): .github/workflows/plugin-scan.yml runs the HOL
// plugin-scanner, which marks a file as a risky approval or sandbox default whenever its text matches
// one of these patterns, in comments and prose too (RISKY_APPROVAL_PATTERNS in hol-guard's
// checks/security.py). That scan runs only after a push and release.yml does not wait for it, so this
// rule finds the same matches first. The file set mirrors the scanner's: names ending in these
// extensions, outside its excluded directories, symlinks skipped.
const SCANNER_RISKY_PATTERNS = [
  /danger-full-access/g,
  /approval[_ -]?policy["']?\s*[:=]\s*["']never["']/gi,
  /approvalMode["']?\s*[:=]\s*["']bypass["']/gi,
];
const SCANNER_EXTENSIONS = ['.json', '.md', '.yaml', '.yml', '.toml'];
const SCANNER_EXCLUDED_DIRS = new Set(['node_modules', '.git', 'dist', '.next', 'coverage', '.turbo', '__pycache__', '.venv', 'venv']);

function walkFiles(dir, prefix = '') {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    // Dirent reports a symlink as neither a directory nor a file, so symlinks drop out here.
    if (entry.isDirectory() && !SCANNER_EXCLUDED_DIRS.has(entry.name)) {
      files.push(...walkFiles(join(dir, entry.name), `${prefix}${entry.name}/`));
    } else if (entry.isFile()) {
      files.push(`${prefix}${entry.name}`);
    }
  }
  return files;
}

// CI scans a fresh clone. In a git work tree, only files a clone would hold count: tracked files, plus
// untracked ones that are not ignored, since a new file is usually validated before `git add`.
// Ignored local files such as agent notes and settings.local.json never reach the scan. Outside a
// work tree, walk the directory.
function listScannerFiles() {
  const git = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: ROOT, encoding: 'utf8' });
  const paths = git.status === 0 ? git.stdout.split('\0').filter(Boolean) : walkFiles(ROOT);
  return [...new Set(paths)].filter(rel =>
    SCANNER_EXTENSIONS.some(ext => rel.endsWith(ext))
    && !rel.split('/').slice(0, -1).some(dir => SCANNER_EXCLUDED_DIRS.has(dir)));
}

function validateScannerPatterns() {
  for (const rel of listScannerFiles()) {
    const path = join(ROOT, rel);
    let content;
    try {
      if (!lstatSync(path).isFile()) continue;  // a symlink git tracks
      content = readFileSync(path, 'utf8');
    } catch {
      continue;  // tracked by git but deleted from the work tree
    }
    for (const re of SCANNER_RISKY_PATTERNS) {
      for (const hit of content.matchAll(re)) {
        const line = content.slice(0, hit.index).split('\n').length;
        record(errors, path, 'scanner-risky-approval',
          `line ${line}: \`${hit[0].replace(/\s+/g, ' ')}\` — the plugin scanner flags this text even in a comment or prose; describe the setting instead of writing it out`);
      }
    }
  }
}
validateScannerPatterns();

if (jsonMode) {
  console.log(JSON.stringify({ errors, warnings, summary: { errors: errors.length, warnings: warnings.length } }, null, 2));
} else {
  if (errors.length === 0 && warnings.length === 0) {
    console.log(`OK — ${targets.length} skills + agents/, no issues.`);
  } else {
    if (errors.length) {
      console.log(`\nERRORS (${errors.length}):`);
      for (const e of errors) console.log(`  [${e.rule}] ${e.file}: ${e.message}`);
    }
    if (warnings.length) {
      console.log(`\nWARNINGS (${warnings.length}):`);
      for (const w of warnings) console.log(`  [${w.rule}] ${w.file}: ${w.message}`);
    }
    console.log(`\n${errors.length} error(s), ${warnings.length} warning(s).`);
  }
}

process.exit(errors.length > 0 ? 1 : 0);
