import { readFileSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PID_FILE = join(dirname(fileURLToPath(import.meta.url)), '.server.pid');

try {
  const pid = parseInt(readFileSync(PID_FILE, 'utf8'), 10);
  process.kill(pid);
  unlinkSync(PID_FILE);
} catch {
  // not running — silently exit
}
