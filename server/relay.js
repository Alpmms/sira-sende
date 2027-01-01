#!/usr/bin/env node
/* A small letter box for Sira Sende. Families drop locked results, the specialist empties the box.
   It holds no keys and cannot read anything: every letter is locked on the family's device for one specialist (see ../share.js).
   No packages, no database, no log of who sent what. Needs Node 18 or newer and HTTPS in front of it.

   PUT    /v1/box/<box>/<letter>   put or replace a locked letter (anyone who has the specialist's link)
   GET    /v1/box/<box>            list of letters        needs: Authorization: Bearer <secret>, where box = sha256("box:" + secret)
   GET    /v1/box/<box>/<letter>   one letter             needs the secret
   DELETE /v1/box/<box>/<letter>   remove it              needs the secret
   GET    /v1/health */
'use strict';
const http = require('node:http'), fs = require('node:fs/promises'), path = require('node:path'), { createHash, timingSafeEqual, randomBytes } = require('node:crypto');
const HEX = /^[0-9a-f]{64}$/, ID = /^[0-9a-f]{32}$/, sha = s => createHash('sha256').update(s).digest();
function relay({ dir, days = 30, maxBytes = 2e6, maxLetters = 300, perHour = 240, origin = '*', proxy = false, now = Date.now }) {
  const hits = new Map(); let hour = 0;
  /* addresses are only counted in memory, as a hash with a secret that changes every hour */
  let salt = randomBytes(16); const busy = req => { const h = Math.floor(now() / 36e5); if (h !== hour) { hour = h; hits.clear(); salt = randomBytes(16); } const ip = (proxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress || '', k = createHash('sha256').update(salt).update(ip).digest('base64'), n = (hits.get(k) || 0) + 1; hits.set(k, n); return n > perHour; };
  const owner = (req, box) => { const m = /^Bearer ([\w-]{20,200})$/.exec(req.headers.authorization || ''); return !!m && timingSafeEqual(sha('box:' + m[1]), Buffer.from(box, 'hex')); };
  const letters = async box => { const d = path.join(dir, box), out = []; for (const f of await fs.readdir(d).catch(() => [])) { if (!ID.test(f)) continue; const s = await fs.stat(path.join(d, f)).catch(() => null); if (!s) continue; if (now() - s.mtimeMs > days * 864e5) await fs.rm(path.join(d, f), { force: true }); else out.push({ id: f, at: Math.round(s.mtimeMs), size: s.size }); } return out.sort((a, b) => a.at - b.at); };
  const sweep = async () => { for (const b of await fs.readdir(dir).catch(() => [])) if (HEX.test(b) && !(await letters(b)).length) await fs.rmdir(path.join(dir, b)).catch(() => {}); };
  const body = req => new Promise((ok, no) => { const a = []; let n = 0; req.on('data', c => { n += c.length; if (n > maxBytes) { no(Object.assign(new Error('big'), { code: 413 })); req.resume(); } else a.push(c); }); req.on('end', () => ok(Buffer.concat(a))); req.on('error', no); });
  const server = http.createServer(async (req, res) => {
    const end = (code, o) => { const s = typeof o === 'string' ? o : o === undefined ? '' : JSON.stringify(o); res.writeHead(code, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Type': typeof o === 'string' ? 'text/plain; charset=utf-8' : 'application/json' }); res.end(s); };
    try {
      if (req.method === 'OPTIONS') return end(204); const p = req.url.split('?')[0].split('/').slice(1); if (p[0] !== 'v1') return end(404, { error: 'not found' }); if (p[1] === 'health' && p.length === 2) return end(200, { ok: 'sira-sende-relay', days, maxBytes });
      const [, k, box, id] = p; if (k !== 'box' || p.length > 4 || !HEX.test(box || '') || (id !== undefined && !ID.test(id))) return end(404, { error: 'not found' }); if (busy(req)) return end(429, { error: 'too many' });
      const f = id && path.join(dir, box, id);
      if (req.method === 'PUT' && id) {
        const b = await body(req); if (!/^SS1\.[\w-]{100,}$/.test(b.toString('latin1'))) return end(400, { error: 'not a locked letter' }); const have = await letters(box); if (have.length >= maxLetters && !have.some(x => x.id === id)) return end(507, { error: 'box full' });
        await fs.mkdir(path.join(dir, box), { recursive: true, mode: 0o700 }); const tmp = f + '.' + randomBytes(4).toString('hex'); await fs.writeFile(tmp, b, { mode: 0o600 }); await fs.rename(tmp, f); return end(201, { ok: true });
      }
      if (!owner(req, box)) return end(401, { error: 'wrong secret' });
      if (req.method === 'GET' && !id) return end(200, { letters: await letters(box) }); if (req.method === 'GET') { const b = (await letters(box)).some(x => x.id === id) && await fs.readFile(f, 'latin1').catch(() => null); return b ? end(200, b) : end(404, { error: 'not found' }); }
      if (req.method === 'DELETE' && id) { await fs.rm(f, { force: true }); return end(200, { ok: true }); } end(405, { error: 'method' });
    } catch (e) { end(e.code === 413 ? 413 : 500, { error: e.code === 413 ? 'too big' : 'server' }); }
  });
  const t = setInterval(sweep, 36e5); t.unref(); server.on('close', () => clearInterval(t)); return Object.assign(server, { sweep });
}
module.exports = { relay };
if (require.main === module) { const e = process.env, port = +e.PORT || 8787, dir = path.resolve(e.DATA_DIR || './letters'); relay({ dir, days: +e.KEEP_DAYS || 30, origin: e.ALLOW_ORIGIN || 'https://alpmms.github.io', proxy: e.BEHIND_PROXY === '1' }).listen(port, e.HOST || '127.0.0.1', () => console.log(`Sira Sende relay on port ${port}, letters in ${dir}`)); }
