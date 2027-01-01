const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), I = require('../i18n.js');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
test('only real pictures, at most three per card, get into the photo store', () => {
  const w = {}; new Function('window', 'addEventListener', R('store.js'))(w, () => {}); const ok = 'data:image/jpeg;base64,AA';
  assert.deepStrictEqual(w.Store.clean({ a: [ok, ok, ok, ok], b: ['javascript:1', 'https://x/y.png', 5], c: 'x' }), { a: [ok, ok, ok] }); assert.deepStrictEqual(w.Store.clean(null), {});
});
test('every script of both pages is in the offline list', () => { const sw = R('sw.js'); for (const p of ['index.html', 'portal.html']) for (const m of R(p).matchAll(/script src="([^"]+)"/g)) assert.ok(sw.includes(`"${m[1]}"`), m[1]); });
test('every text key exists in six languages', () => { for (const [k, v] of Object.entries(I.M)) assert.strictEqual(v.length, 6, k); });
