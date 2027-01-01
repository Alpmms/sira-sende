const test = require('node:test'), A = require('node:assert/strict'), fs = require('node:fs/promises'), os = require('node:os'), path = require('node:path'), { createHash } = require('node:crypto'), { relay } = require('../server/relay.js'), S = require('../share.js');
const sha = s => createHash('sha256').update(s).digest('hex'), id = n => String(n).padStart(32, '0');
async function up(o) { const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ss-')), s = relay({ dir, ...o }); await new Promise(r => s.listen(0, '127.0.0.1', r)); return { dir, s, u: `http://127.0.0.1:${s.address().port}/v1/`, end: () => { s.closeAllConnections(); s.close(); return fs.rm(dir, { recursive: true }); } }; }
test('only the owner of the box reads and empties it; letters are replaced, not piled up', async () => {
  const x = await up({}), sec = 'a'.repeat(48), box = sha('box:' + sec), k = await S.newKeys(), body = await S.lock(k.pub, { body: { a: 'gizli'.repeat(40) } }), H = { headers: { Authorization: 'Bearer ' + sec } }, put = (b, i, t) => fetch(`${x.u}box/${b}/${i}`, { method: 'PUT', body: t });
  A.equal((await put(box, id(1), body)).status, 201); A.equal((await put(box, id(1), body)).status, 201); A.equal((await put(box, id(2), body)).status, 201);
  A.equal((await fetch(`${x.u}box/${box}`)).status, 401); A.equal((await fetch(`${x.u}box/${box}`, { headers: { Authorization: 'Bearer ' + 'b'.repeat(48) } })).status, 401); A.equal((await fetch(`${x.u}box/${box}/${id(1)}`)).status, 401); A.equal((await fetch(`${x.u}box/${box}/${id(1)}`, { method: 'DELETE' })).status, 401);
  A.equal((await (await fetch(`${x.u}box/${box}`, H)).json()).letters.length, 2); const c = await (await fetch(`${x.u}box/${box}/${id(1)}`, H)).text(); A.equal((await S.open(k, c)).body.a.slice(0, 5), 'gizli');
  await fetch(`${x.u}box/${box}/${id(1)}`, { method: 'DELETE', ...H }); A.equal((await (await fetch(`${x.u}box/${box}`, H)).json()).letters.length, 1);
  for (const bad of ['hello', '{"kind":"sirasende-case"}', 'SS1.<b>' + 'x'.repeat(200)]) A.equal((await put(box, id(3), bad)).status, 400); A.equal((await put('..%2f..', id(3), body)).status, 404); A.equal((await put(box, '../../x', body)).status, 404); await x.end();
});
test('limits: size, number, rate, age', async () => {
  let clock = Date.now(); const x = await up({ maxBytes: 3000, maxLetters: 2, perHour: 9, days: 30, now: () => clock }), sec = 'c'.repeat(48), box = sha('box:' + sec), ok = 'SS1.' + 'a'.repeat(200), put = (i, t) => fetch(`${x.u}box/${box}/${id(i)}`, { method: 'PUT', body: t }).then(r => r.status), H = { headers: { Authorization: 'Bearer ' + sec } };
  A.equal(await put(1, ok), 201); A.equal(await put(2, ok), 201); A.equal(await put(3, ok), 507); A.equal(await put(1, ok), 201); A.equal(await put(1, 'SS1.' + 'a'.repeat(5000)), 413); clock += 31 * 864e5; A.equal((await (await fetch(`${x.u}box/${box}`, H)).json()).letters.length, 0); await x.s.sweep(); A.equal((await fs.readdir(x.dir)).length, 0);
  for (let i = 0; i < 9; i++) await put(1, ok); A.equal(await put(1, ok), 429); await x.end();
});
test('the moving file opens only with its code', async () => {
  const c = S.newCode(), o = { v: 2, t: 'Şevval '.repeat(300) }, f = await S.pack(c, o); A.match(c, /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/); A.deepEqual(await S.unpack(' ' + c.toLowerCase().replace(/-/g, ' '), f), o); A.ok(!f.includes('evval'));
  await A.rejects(S.unpack(S.newCode(), f), /code/); await A.rejects(S.unpack(c, 'SS1.abc'), /file/); await A.rejects(S.unpack(c, f.slice(0, -9) + 'AAAAAAAAA'), /code/); A.equal(S.read(f).kind, 'move'); const k = await S.newKeys(), r = { u: 'https://a.edu/x', b: 'f'.repeat(64) }; A.deepEqual(S.read('https://q/#c.' + S.card(k.pub, 'A', r)).relay, r);
});
test('recorded sound: silence is cut, loudness evened, quiet recordings refused', () => {
  const w = {}; global.addEventListener = () => {}; global.document = { addEventListener() {} }; new Function('window', require('node:fs').readFileSync(path.join(__dirname, '../voice.js'), 'utf8'))(w); const V = w.makeVoice({}), R = 24000, d = new Float32Array(R * 3); for (let i = R; i < R * 1.5; i++) d[i] = .2 * Math.sin(i / 8);
  const o = V.trim(d, R); A.ok(o.length > R * .5 && o.length < R * .85, String(o.length)); A.ok(Math.abs(Math.max(...o) - .82) < .03); A.equal(V.trim(new Float32Array(R), R), null); const b = V.wav(o, R); A.equal(String.fromCharCode(...b.slice(0, 4)), 'RIFF'); A.equal(b.length, 44 + o.length * 2); delete global.document;
});
