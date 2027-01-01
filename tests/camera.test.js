const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../camera.js'), 'utf8'))(w); const C = w.makeCamera({ t: k => k, esc: s => s }), N = 96, pic = f => Float32Array.from({ length: N * N }, (_, i) => f(i % N, i / N | 0));
test('the camera names dark, bright and soft pictures, and leaves a sharp one alone', () => {
  assert.strictEqual(C.judge(pic(() => 20)), 'dark'); assert.strictEqual(C.judge(pic(() => 250)), 'bright'); assert.strictEqual(C.judge(pic(x => 90 + x / 2)), 'blur'); assert.strictEqual(C.judge(pic((x, y) => ((x >> 3) + (y >> 3)) % 2 ? 200 : 80)), '');
});
test('the camera never asks for sound and is off until opened', () => { assert.strictEqual(C.on, false); assert.ok(/audio: false/.test(fs.readFileSync(path.join(__dirname, '../camera.js'), 'utf8'))); });
