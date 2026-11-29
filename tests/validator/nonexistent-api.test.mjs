// Tests for the `gdscript-nonexistent-api` rule in scripts/validate-skills.mjs.
//
// Issue #17: gdscript-advanced shipped `await Signal.any([...])` from v1.7.0 onward. The API has
// never existed in a released Godot, so the example failed to parse for every reader. The rule is
// a denylist of APIs we have already caught being invented, and it is an ERROR — a code example
// that cannot compile must block a release tag.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runValidator, SKILL_BODY_FIRST_LINE } from './run-validator.mjs';

const gd = code => `\`\`\`gdscript\n${code}\n\`\`\``;
const cs = code => `\`\`\`csharp\n${code}\n\`\`\``;

test('Signal.any() in a SKILL.md GDScript block is an error and fails the run', () => {
  const { stdout, code } = runValidator({
    skillBody: `## Async\n\n${gd('var winner := await Signal.any([a.done, timer.timeout])')}`,
  });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.match(stdout, /Signal\.any/);
  assert.equal(code, 1);
});

// Pattern X moves examples into references/, so the rule must follow them there.
test('Signal.all() in a reference GDScript block is an error', () => {
  const { stdout, code } = runValidator({
    referenceBody: `## Async\n\n${gd('await Signal.all([a.done, b.done])')}`,
  });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.match(stdout, /references\/topic\.md/);
  assert.equal(code, 1);
});

test('ToSignal() in a GDScript block is an error', () => {
  const { stdout, code } = runValidator({
    skillBody: `## Await\n\n${gd('await ToSignal(timer, "timeout")')}`,
  });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.match(stdout, /ToSignal/);
  assert.equal(code, 1);
});

test('ToSignal() in a C# block is correct usage and not flagged', () => {
  const { stdout, code } = runValidator({
    skillBody: `## Await\n\n${gd('await timer.timeout')}\n\n${cs('await ToSignal(timer, Timer.SignalName.Timeout);')}`,
  });
  assert.doesNotMatch(stdout, /gdscript-nonexistent-api/);
  assert.equal(code, 0);
});

// The finding names the offending line, so two hits in one file are distinguishable and findable.
test('every fence is scanned, and the error names the offending line', () => {
  const body = ['## Async', '', gd('var ok := 1'), '', gd('await Signal.any([a.done])')].join('\n');
  // '## Async', '', '```gdscript', 'var ok := 1', '```', '', '```gdscript', <hit>
  const hitLine = SKILL_BODY_FIRST_LINE + 7;
  const { stdout, code } = runValidator({ skillBody: body });
  assert.match(stdout, new RegExp(`gdscript-nonexistent-api\\] skills/fixture-skill/SKILL\\.md: line ${hitLine}:`));
  assert.equal(code, 1);
});

// A fence opener mentioned mid-sentence is prose, not a fence. A regex that pairs ``` markers
// across the file starts there, swallows the real opener as its closer, and skips the real block.
test('an inline ```gdscript mention in prose does not hide the next real fence', () => {
  const body = ['## Async', '', 'Tag examples with ```gdscript so they highlight.', '', gd('await Signal.any([a.done])')].join('\n');
  const { stdout, code } = runValidator({ skillBody: body });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.equal(code, 1);
});

test('fences indented inside a list item are scanned', () => {
  const body = ['## Async', '', '1. Race it:', '', '   ```gdscript', '   await Signal.any([a.done])', '   ```'].join('\n');
  const { stdout, code } = runValidator({ skillBody: body });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.equal(code, 1);
});

test('CRLF files are scanned', () => {
  const { stdout, code } = runValidator({
    skillBody: `## Async\n\n${gd('await Signal.any([a.done])')}`,
    crlf: true,
  });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.equal(code, 1);
});

// Pinned deliberately: comments are code-block content. Negative guidance belongs in prose, where
// the next test shows it is allowed.
test('a denylisted name inside a GDScript comment is still flagged', () => {
  const { stdout, code } = runValidator({
    skillBody: `## Async\n\n${gd('# no Signal.any() in released Godot\nawait timer.timeout')}`,
  });
  assert.match(stdout, /gdscript-nonexistent-api/);
  assert.equal(code, 1);
});

// Saying the API does not exist is exactly the guidance that stops an agent reaching for it.
test('naming a denylisted API in prose is allowed', () => {
  const { stdout, code } = runValidator({
    skillBody: `## Async\n\nThere is no \`Signal.any()\` in released Godot — see the race below.\n\n${gd('await timer.timeout')}`,
  });
  assert.doesNotMatch(stdout, /gdscript-nonexistent-api/);
  assert.equal(code, 0);
});

// Agents still emit Godot 3 multiplayer code (user feedback, 2026-11); a skill example must never.
test('Godot 3 RPC keywords and networking APIs in a GDScript block are errors', () => {
  for (const line of [
    'remote func hit(damage: int) -> void:',
    'puppetsync func set_pos(p: Vector2) -> void:',
    'puppet var position := Vector2.ZERO',
    'rset("health", 10)',
    'rpc_unreliable("sync_pos", position)',
    'if is_network_master():',
    'var id := get_tree().get_network_unique_id()',
    'var peer := NetworkedMultiplayerENet.new()',
    'get_tree().network_peer = peer',
  ]) {
    const { stdout, code } = runValidator({ skillBody: `## Net\n\n${gd(line)}` });
    assert.match(stdout, /gdscript-nonexistent-api/, line);
    assert.equal(code, 1, line);
  }
});

test('Godot 4 RPC code is not flagged', () => {
  const body = gd([
    '@rpc("any_peer", "call_local", "reliable")',
    'func hit(damage: int) -> void:',
    '\tif is_multiplayer_authority():',
    '\t\tpass',
    'hit.rpc_id(1, 10)',
    'multiplayer.multiplayer_peer = ENetMultiplayerPeer.new()',
  ].join('\n'));
  const { stdout } = runValidator({ skillBody: `## Net\n\n${body}\n\n${cs('int x = 1;')}` });
  assert.doesNotMatch(stdout, /gdscript-nonexistent-api/);
});
