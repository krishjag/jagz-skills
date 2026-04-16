import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMachine } from './server.js';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL_MD = join(__dirname, '../SKILL.md');
const raw = readFileSync(SKILL_MD, 'utf8');

test('parseMachine extracts all states', () => {
  const machine = parseMachine(raw);
  assert.ok(machine.states, 'states block must exist');
  const stateIds = Object.keys(machine.states);
  assert.ok(stateIds.length >= 20, `expected ≥20 states, got ${stateIds.length}`);
  assert.ok(stateIds.includes('understand_requirements'));
  assert.ok(stateIds.includes('implement'));
  assert.ok(stateIds.includes('done'));
});

test('parseMachine extracts transitions with when and goto', () => {
  const machine = parseMachine(raw);
  const impl = machine.states['implement'];
  assert.ok(impl, 'implement state must exist');
  assert.ok(Array.isArray(impl.transitions), 'transitions must be an array');
  assert.ok(impl.transitions.length > 0, 'implement must have transitions');
  const gotos = impl.transitions.map(t => t.goto);
  assert.ok(gotos.includes('verify'), 'implement must have a transition to verify');
  assert.ok(gotos.includes('write_plan'), 'implement must have a transition to write_plan');
});

test('parseMachine preserves initial state', () => {
  const machine = parseMachine(raw);
  assert.equal(machine.initial, 'understand_requirements');
});

test('parseMachine extracts capability-gated transitions', () => {
  const machine = parseMachine(raw);
  const plan = machine.states['write_plan'];
  const gated = plan.transitions.filter(t => t.requires);
  assert.ok(gated.length > 0, 'write_plan must have at least one capability-gated transition');
});
