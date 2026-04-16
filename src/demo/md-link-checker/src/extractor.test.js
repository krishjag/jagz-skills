import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractLinks } from './extractor.js';

test('extractLinks returns empty array for text with no links', () => {
  const result = extractLinks('# Hello\nNo links here.');
  assert.deepEqual(result, []);
});

test('extractLinks returns http and https links with line numbers', () => {
  const text = 'line one\n[click](https://example.com)\n[also](http://foo.org)';
  const result = extractLinks(text);
  assert.deepEqual(result, [
    { url: 'https://example.com', line: 2 },
    { url: 'http://foo.org',      line: 3 },
  ]);
});

test('extractLinks ignores relative and anchor links', () => {
  const text = '[rel](./other.md) [anchor](#section) [abs](https://keep.me)';
  const result = extractLinks(text);
  assert.deepEqual(result, [{ url: 'https://keep.me', line: 1 }]);
});

test('extractLinks returns multiple links on the same line', () => {
  const text = '[a](https://one.com) and [b](https://two.com)';
  const result = extractLinks(text);
  assert.deepEqual(result, [
    { url: 'https://one.com', line: 1 },
    { url: 'https://two.com', line: 1 },
  ]);
});
