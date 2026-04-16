import { createServer } from 'node:http';
import { readFileSync, watchFile, writeFileSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname  = dirname(fileURLToPath(import.meta.url));
const SKILL_MD   = join(__dirname, '../SKILL.md');
const STATE_FILE = join(process.env.PROJECT_ROOT || process.cwd(), '.claude/current_state.json');
const PORT       = 55000 + Math.floor(Math.random() * 600); // 55000–55599, below Windows reserved range
const PID_FILE   = join(__dirname, '.server.pid');

// ---------------------------------------------------------------------------
// Parser — extracts the state machine JSON from the SKILL.md markdown fence
// ---------------------------------------------------------------------------
export function parseMachine(markdown) {
  const fence = markdown.indexOf('```json');
  if (fence === -1) throw new Error('No ```json block found in SKILL.md');
  const start = markdown.indexOf('\n', fence) + 1;
  const end   = markdown.indexOf('\n```', start);
  if (end === -1) throw new Error('Unclosed ```json block in SKILL.md');
  return JSON.parse(markdown.slice(start, end));
}

// ---------------------------------------------------------------------------
// Server — only starts when run directly, not when imported by tests
// ---------------------------------------------------------------------------
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const machine = parseMachine(readFileSync(SKILL_MD, 'utf8'));
  const html    = readFileSync(join(__dirname, 'index.html'), 'utf8');
  const clients = new Set();

  function readState() {
    try { return JSON.parse(readFileSync(STATE_FILE, 'utf8')); }
    catch { return { state: null, description: '' }; }
  }

  function broadcast(data) {
    const payload = `data: ${JSON.stringify(data)}\n\n`;
    for (const res of clients) res.write(payload);
  }

  watchFile(STATE_FILE, { interval: 200 }, () => broadcast(readState()));

  createServer((req, res) => {
    if (req.url === '/machine') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(machine));
    }

    if (req.url === '/state' && req.method === 'POST') {
      let body = '';
      req.on('data', d => body += d);
      req.on('end', () => {
        try {
          broadcast(JSON.parse(body));
          res.writeHead(204);
        } catch {
          res.writeHead(400);
        }
        res.end();
      });
      return;
    }

    if (req.url === '/events') {
      res.writeHead(200, {
        'Content-Type':  'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection':    'keep-alive',
        'Access-Control-Allow-Origin': '*',
      });
      res.write(`data: ${JSON.stringify(readState())}\n\n`);
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(html);
    }

    res.writeHead(404);
    res.end();
  }).listen(PORT, '127.0.0.1', () => {
    writeFileSync(PID_FILE, String(process.pid));
    console.log(`jagz:code visualizer → http://localhost:${PORT}`);
  });

  process.on('exit', () => { try { unlinkSync(PID_FILE); } catch {} });
}
