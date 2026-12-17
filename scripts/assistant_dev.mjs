// Local preview of the site with the assistant: node scripts/assistant_dev.mjs
// Serves site/ unchanged and adds the assistant's two tags on the way out. Nothing is written or deployed.
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {anthropicModel} from '../assistant/anthropic.js';
import {handleChat} from '../assistant/http.js';
import {localModel} from './assistant_local_model.mjs';

const PORT = Number(process.env.PORT) || 8770;
const root = fileURLToPath(new URL('../site', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp',
  '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
};
const TAGS = '<link rel="stylesheet" href="/css/assistant.css">\n<script type="module" src="/js/assistant.js"></script>\n';

// The public calendar feed of the live site, read-only. The private Booking links stay on Cloudflare.
let cache = null;
async function loadData() {
  if (cache && Date.now() - cache.at < 10 * 60 * 1000) return cache.data;
  const response = await fetch('https://www.albayt1.com/api/availability', {signal: AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error(`calendar_${response.status}`);
  cache = {at: Date.now(), data: await response.json()};
  return cache.data;
}
const callModel = process.env.ANTHROPIC_API_KEY ? anthropicModel(process.env) : localModel({model: process.env.ASSISTANT_LOCAL_MODEL || 'opus'});

createServer(async (request, response) => {
  const url = new URL(request.url, `http://localhost:${PORT}`);
  const reply = (status, type, body) => {response.writeHead(status, {'content-type': type, 'cache-control': 'no-store'}); response.end(body);};
  try {
    if (url.pathname === '/api/availability') return reply(200, types['.js'].replace('text/javascript', 'application/json'), JSON.stringify(await loadData()));
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const answer = await handleChat({
        request: new Request(url, {method: 'POST', headers: {origin: request.headers.origin ?? ''}, body: Buffer.concat(chunks)}),
        loadData, callModel, allowedOrigins: [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`],
      });
      return reply(answer.status, 'application/json; charset=utf-8', await answer.text());
    }
    let file = resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if (file !== root && !file.startsWith(root + sep)) return reply(403, 'text/plain', 'Forbidden');
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    let body = await readFile(file);
    if (extname(file) === '.html' && !body.includes('/js/assistant.js')) body = body.toString().replace('</body>', `${TAGS}</body>`);
    return reply(200, types[extname(file)] || 'application/octet-stream', body);
  } catch (error) {
    return url.pathname.startsWith('/api/') ? reply(503, 'application/json', '{"error":"unavailable"}') : reply(404, 'text/plain', 'Not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Assistant preview on http://localhost:${PORT}`));
