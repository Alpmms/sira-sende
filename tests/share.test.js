const test = require('node:test'), A = require('node:assert/strict'), S = require('../share.js'), E = require('../engine.js');

test('only the right key opens a locked message, and a changed message does not open', async () => {
  const a = await S.newKeys(), b = await S.newKeys(), body = { kind: 'x', text: 'Şevval ğüşi '.repeat(500) }, c = await S.lock(a.pub, body);
  A.deepEqual(await S.open(a, c), body); await A.rejects(S.open(b, c), /nokey/); await A.rejects(S.open(null, c), /nokey/);
  for (const i of [6, 40, 95, 110, c.length - 3]) { const x = c.slice(0, i) + (c[i] === 'A' ? 'B' : 'A') + c.slice(i + 1); await A.rejects(S.open(a, x)); }
  A.notEqual(await S.lock(a.pub, body), c); A.ok(!c.includes('evval')); await A.rejects(S.open(a, 'SS1.AAAA'), /file/); await A.rejects(S.lock('abc', body), /key/);
});
test('what was pasted is recognised', async () => {
  const k = await S.newKeys(), u = 'https://x.org/a/index.html#c.' + S.card(k.pub, 'Prof. Çağrı Ünal'); A.deepEqual(S.read('Merhaba, bağlantım: ' + u), { kind: 'connect', pub: k.pub, name: 'Prof. Çağrı Ünal' });
  A.equal(S.read('SS1.abc').kind, 'locked'); A.equal(S.read('https://x.org/portal.html#v.abc_-1').text, 'SS1.abc_-1'); A.equal(S.read('{"a":1}').kind, 'json'); A.equal(S.read('hello').kind, 'bad'); A.equal(S.read('#c.AAAA.QQ').kind, 'bad');
  A.match(S.number(k.pub, E.sha256), /^\d{4} \d{4}$/);
});
