// Yerelde denemek için: GEMINI_API_KEY=... npm start
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import asistan from './api/asistan.js';
const kok = import.meta.dirname, TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x').pathname;
  if (u === '/api/asistan') {
    let b = ''; for await (const p of req) b += p; try { req.body = JSON.parse(b); } catch { req.body = {}; }
    res.status = k => { res.statusCode = k; return res; }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    return asistan(req, res);
  }
  const f = path.join(kok, u === '/' ? 'index.html' : decodeURIComponent(u));
  if (!f.startsWith(kok + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end(); }
  res.setHeader('Content-Type', (TIP[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8'); fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT || 3000, '127.0.0.1', () => console.log('http://localhost:' + (process.env.PORT || 3000)));
