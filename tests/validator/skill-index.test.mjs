import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('skill index is current', () => {
  const out = execFileSync('node', ['scripts/generate-skill-index.mjs', '--check'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.match(out, /up to date/);
});

test('skill index keeps digit-led related skills and every skill has a related list', async () => {
  const { readFileSync } = await import('node:fs');
  const index = JSON.parse(readFileSync(resolve(ROOT, 'skills', 'index.json'), 'utf8'));
  const byName = new Map(index.skills.map(skill => [skill.name, skill]));
  const rendering = byName.get('rendering-pipeline');
  assert.ok(rendering, 'rendering-pipeline is missing from skills/index.json');
  assert.ok(rendering.relatedSkills.includes('3d-essentials'));
  assert.ok(rendering.relatedSkills.includes('2d-essentials'));
  const empty = index.skills.filter(skill => skill.relatedSkills.length === 0).map(skill => skill.name);
  assert.deepEqual(empty, []);
});
