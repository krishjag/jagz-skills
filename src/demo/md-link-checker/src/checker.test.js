import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLinks } from './checker.js';

function makeFetch(responses) {
  return async (url) => {
    const r = responses[url];
    if (r === 'error') throw new Error('connection refused');
    return { status: r };
  };
}

test('checkLinks returns ok:true for 200 response', async () => {
  const fetch = makeFetch({ 'https://example.com': 200 });
  const results = await checkLinks([{ url: 'https://example.com', line: 1, file: 'a.md' }], fetch);
  assert.deepEqual(results, [{ url: 'https://example.com', line: 1, file: 'a.md', ok: true, status: 200 }]);
});

test('checkLinks returns ok:false for 404 response', async () => {
  const fetch = makeFetch({ 'https://gone.com': 404 });
  const results = await checkLinks([{ url: 'https://gone.com', line: 5, file: 'b.md' }], fetch);
  assert.deepEqual(results, [{ url: 'https://gone.com', line: 5, file: 'b.md', ok: false, status: 404 }]);
});

test('checkLinks returns ok:false with status null on connection error', async () => {
  const fetch = makeFetch({ 'https://dead.example': 'error' });
  const results = await checkLinks([{ url: 'https://dead.example', line: 3, file: 'c.md' }], fetch);
  assert.deepEqual(results, [{ url: 'https://dead.example', line: 3, file: 'c.md', ok: false, status: null }]);
});

test('checkLinks handles multiple links', async () => {
  const fetch = makeFetch({ 'https://good.com': 200, 'https://bad.com': 500 });
  const links = [
    { url: 'https://good.com', line: 1, file: 'x.md' },
    { url: 'https://bad.com',  line: 2, file: 'x.md' },
  ];
  const results = await checkLinks(links, fetch);
  assert.equal(results[0].ok, true);
  assert.equal(results[1].ok, false);
  assert.equal(results[1].status, 500);
});
