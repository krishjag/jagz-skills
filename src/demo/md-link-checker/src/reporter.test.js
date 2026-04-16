import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport } from './reporter.js';

const ok    = { file: 'docs/a.md', line: 2,  url: 'https://good.com',  ok: true,  status: 200  };
const bad   = { file: 'docs/b.md', line: 7,  url: 'https://broken.io', ok: false, status: 404  };
const error = { file: 'docs/c.md', line: 12, url: 'https://dead.net',  ok: false, status: null };

test('buildReport returns exitCode 0 when all links are ok', () => {
  const { exitCode } = buildReport([ok]);
  assert.equal(exitCode, 0);
});

test('buildReport returns exitCode 1 when any link is broken', () => {
  const { exitCode } = buildReport([ok, bad]);
  assert.equal(exitCode, 1);
});

test('buildReport output includes file, line, url, and status for broken links', () => {
  const { output } = buildReport([ok, bad]);
  assert.match(output, /docs\/b\.md/);
  assert.match(output, /line 7/);
  assert.match(output, /https:\/\/broken\.io/);
  assert.match(output, /404/);
});

test('buildReport shows "connection error" for null status', () => {
  const { output } = buildReport([error]);
  assert.match(output, /connection error/);
});

test('buildReport shows summary line with counts', () => {
  const { output } = buildReport([ok, bad, error]);
  assert.match(output, /3 links checked/);
  assert.match(output, /2 broken/);
});

test('buildReport output is clean when all links pass', () => {
  const { output } = buildReport([ok]);
  assert.match(output, /1 links? checked/);
  assert.match(output, /0 broken/);
});
