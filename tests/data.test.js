const test = require('node:test'), A = require('node:assert/strict'), D = require('../data.js'), I = require('../i18n.js'), fs = require('node:fs'), path = require('node:path');

test('every card has six languages and a picture, and no name appears twice', () => {
  D.LIB.forEach(c => { A.equal(c.w.length, 6, c.id); A.ok(fs.existsSync(path.join(__dirname, '..', c.img)), c.img); });
  I.LANGS.forEach(g => { const n = D.LIB.map(c => D.word(c, g).word); A.equal(new Set(n).size, n.length, g + ' ' + n.filter((x, i) => n.indexOf(x) !== i)); });
});
test('figure data of bin.2046: asked plus named never passes 100, and three full sessions end each training', () => {
  D.mfi.forEach(c => { const tr = c.sessions.filter(s => s.phase === 'training'); A.ok(c.sessions.every(s => s.ask + s.name <= 100)); A.equal(tr[tr.length - 1].pct, 100); A.ok(c.sessions.every((s, i) => !i || s.x > c.sessions[i - 1].x)); });
  A.deepEqual(D.mfi.map(c => c.sessions.filter(s => s.phase === 'training').length), [7, 6, 9, 11]);
});
test('the offline list names every file the app needs', () => {
  const R = path.join(__dirname, '..'), sw = fs.readFileSync(R + '/sw.js', 'utf8'), F = JSON.parse(sw.match(/F = (\[.*?\]);/s)[1]); F.filter(f => f !== './').forEach(f => A.ok(fs.existsSync(path.join(R, f)), f));
  ['index.html', 'portal.html'].forEach(h => [...fs.readFileSync(path.join(R, h), 'utf8').matchAll(/<script src="([^"]+)"/g)].forEach(m => A.ok(F.includes(m[1]), m[1]))); D.LIB.forEach(c => A.ok(F.includes(c.img), c.img)); fs.readdirSync(R + '/ui').filter(f => f.endsWith('.webp')).forEach(f => A.ok(F.includes('ui/' + f), f));
});
