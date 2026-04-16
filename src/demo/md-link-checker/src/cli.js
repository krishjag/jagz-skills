#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { request as httpsRequest } from 'node:https';
import { request as httpRequest  } from 'node:http';
import { findMarkdownFiles } from './crawler.js';
import { extractLinks } from './extractor.js';
import { checkLinks } from './checker.js';
import { buildReport } from './reporter.js';

function headFetch(url) {
  const send = new URL(url).protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    const req = send(url, { method: 'HEAD', timeout: 10000 }, (res) => {
      res.resume();
      resolve({ status: res.statusCode });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.end();
  });
}

const dir = process.argv[2];
if (!dir) {
  console.error('Usage: md-link-checker <directory>');
  process.exit(2);
}

const files = await findMarkdownFiles(dir);
const allLinks = [];
for (const file of files) {
  const text = await readFile(file, 'utf8');
  for (const { url, line } of extractLinks(text)) {
    allLinks.push({ file, url, line });
  }
}

const results = await checkLinks(allLinks, headFetch);
const { output, exitCode } = buildReport(results);
console.log(output);
process.exit(exitCode);
