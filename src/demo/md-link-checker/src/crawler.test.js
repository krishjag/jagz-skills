import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { findMarkdownFiles } from './crawler.js';

function makeTmpDir() {
  return mkdtempSync(join(tmpdir(), 'mdlc-'));
}

test('findMarkdownFiles returns empty array for empty directory', async () => {
  const dir = makeTmpDir();
  try {
    const result = await findMarkdownFiles(dir);
    assert.deepEqual(result, []);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('findMarkdownFiles finds .md files at root level', async () => {
  const dir = makeTmpDir();
  try {
    writeFileSync(join(dir, 'a.md'), '');
    writeFileSync(join(dir, 'b.md'), '');
    writeFileSync(join(dir, 'ignore.txt'), '');
    const result = await findMarkdownFiles(dir);
    assert.deepEqual(result.sort(), [join(dir, 'a.md'), join(dir, 'b.md')]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('findMarkdownFiles finds .md files recursively', async () => {
  const dir = makeTmpDir();
  try {
    const sub = join(dir, 'sub');
    mkdirSync(sub);
    writeFileSync(join(dir, 'root.md'), '');
    writeFileSync(join(sub, 'nested.md'), '');
    const result = await findMarkdownFiles(dir);
    assert.deepEqual(result.sort(), [join(dir, 'root.md'), join(sub, 'nested.md')]);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
