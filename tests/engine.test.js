const test = require('node:test'), A = require('node:assert/strict');
const E = require('../engine.js'), D = require('../data.js');
const K = [...Array(30).keys()].map(i => 'k' + i), U = [...Array(10).keys()].map(i => 'u' + i);
const t = s => s.split(' ').map(x => { const [step, p] = x.split(':'); return { step, pct: +p }; });

test('unknown cards seen least come first; same seed, same session', () => {
  const seen = Object.fromEntries(U.slice(0, 7).map(u => [u, 1])), shown = E.plan('mfi', { known: K, unknown: U }, 5, seen).filter(x => x.type === 'EO').map(x => x.cards[x.target]);
  ['u7', 'u8', 'u9'].forEach(u => A.ok(shown.includes(u))); A.deepEqual(E.plan('mfi', { known: K, unknown: U }, 42), E.plan('mfi', { known: K, unknown: U }, 42));
});

test('RT rules', () => {
  const n = s => E.nextStep('rt', t(s)).step;
  A.equal(E.nextStep('rt', []).step, 'L4');
  A.equal(n('L4:80'), 'L4'); A.equal(n('L4:100'), 'L3'); A.equal(n('L3:40'), 'L3');
  A.equal(n('L3:40 L3:40'), 'L4'); A.equal(n('L3:60 L3:40'), 'L3'); A.equal(n('L4:0 L4:0'), 'L4');
  A.equal(n('IND:40 IND:20'), 'L1');
  A.equal(E.nextStep('rt', t('IND:80 IND:100 IND:80')).mastered, false);
  A.equal(E.nextStep('rt', t('IND:80 IND:100 IND:80 IND:80')).mastered, true);
  A.equal(E.nextStep('rt', t('IND:80 IND:100 IND:80'), { masteryRun: 3 }).mastered, true);
});
test('MFI rules', () => {
  A.equal(E.nextStep('mfi', t('d0:86')).step, 'd0'); A.equal(E.nextStep('mfi', t('d0:100')).step, 'd5');
  A.equal(E.nextStep('mfi', t('d0:100 d5:100 d5:100')).mastered, false);
  A.equal(E.nextStep('mfi', t('d0:100 d5:100 d5:100 d5:100')).mastered, true);
  A.equal(E.nextStep('mfi', t('d5:100 d5:100 d5:86 d5:100')).mastered, false);
});
test('published RT sequences: the only departures are the three the article reports', () => {
  let checked = 0; const dev = [];
  D.published.forEach(p => {
    const tr = p.sessions.filter(s => s.phase === 'training'), a = E.audit('rt', tr);
    checked += a.checked; a.deviations.forEach(d => dev.push([p.code, tr[d.index].x, d.expected, d.given, tr[d.index].note]));
    A.equal(E.nextStep('rt', tr).mastered, true);
  });
  A.equal(checked, 40);
  A.deepEqual(dev, [['Kevin', 51, 'L3', 'L2', 'variation'], ['Sophia', 65, 'L3', 'L2', 'error'], ['Sophia', 71, 'L3', 'L2', 'variation']]);
});
test('programme order', () => {
  const b = Array(3).fill({ phase: 'baseline', pct: 0 }), day = '2027-01-01';
  A.equal(E.suggest('rt', []).phase, 'baseline'); A.equal(E.suggest('rt', b).step, 'L4');
  const m = [...b, ...Array(4).fill({ phase: 'training', step: 'IND', pct: 100 })];
  A.equal(E.suggest('rt', m).phase, 'generalization');
  A.equal(E.suggest('rt', [...m, ...Array(2).fill({ phase: 'generalization', pct: 80, date: day })]).phase, 'maintenance');
});
test('consequences and reliability', () => {
  A.equal(E.consequence('mfi', 'baseline', null, 'EO', 'none'), 'remove');
  A.equal(E.consequence('mfi', 'training', 'd0', 'EO', 'mfi'), 'infoPraise');
  A.equal(E.consequence('mfi', 'training', 'd5', 'EO', 'mfi'), 'info');
  A.equal(E.consequence('mfi', 'training', 'd5', 'EO', 'none'), 'promptInfo');
  const a = ['ok', 'ok', 'same', 'none', 'ok'].map(resp => ({ resp })), b = ['ok', 'ok', 'same', 'ok', 'ok'].map(resp => ({ resp }));
  A.equal(E.ioa(a, b).pct, 80);
  A.equal(E.integrity([{ ti: [1, 1, 0, null] }, { ti: [1, 1, 1, 1] }]).pct, 86);
});

test('statistics: worked by hand', () => {
  const e = E.effect([20, 40, 40], [40, 60, 80, 100]);            // 12 pairs: 10 up, 2 ties; baseline trend +2
  A.ok(Math.abs(e.nap - 11 / 12) < 1e-12); A.ok(Math.abs(e.tau - 10 / 12) < 1e-12); A.ok(Math.abs(e.tauU - 8 / 12) < 1e-12); A.equal(e.pnd, .75);
  A.equal(E.effect([], [1]), null);
  const m = (s) => s.split('').map(resp => ({ resp }));
  A.ok(Math.abs(E.kappa(m('aaaaabbbbb'), m('aaaabbbbba')) - .6) < 1e-12);   // po .8, pe .5
  A.equal(E.kappa(m('aaa'), m('aaa')), null);                              // undefined without variation
});
test('criterion odds: exact value agrees with simulation', () => {
  const r = E.rng(7), p = .6; let hit = 0; const N = 40000;
  for (let i = 0; i < N; i++) { let run = 0; for (let s = 0; s < 20 && run < 3; s++) { let k = 0; for (let j = 0; j < 5; j++) k += r() < p; run = k >= 4 ? run + 1 : 0; } hit += run === 3; }
  A.ok(Math.abs(E.criterionOdds(p, 5, 80, 3, 20).pass - hit / N) < .01);
  A.ok(E.criterionOdds(p, 5, 80, 4, 20).pass < E.criterionOdds(p, 5, 80, 3, 20).pass);
  A.ok(Math.abs(E.criterionOdds(.5, 5, 80, 1, 1).pass - 6 / 32) < 1e-12);
});
test('interval recording: whole <= true <= partial, momentary unbiased', () => {
  let d = 0; const N = 1500;
  for (let s = 0; s < N; s++) { const m = E.measure(E.stream(s, 600, 6, 14), 600, 10); A.ok(m.wir <= m.truth + 1e-9 && m.truth <= m.pir + 1e-9); d += m.mts - m.truth; }
  A.ok(Math.abs(d / N) < .005);
});
test('sha256 equals the platform implementation', () => {
  const c = require('node:crypto');
  ['', 'abc', 'Sıra Sende — Молодец', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'y'.repeat(1000)].forEach(s => A.equal(E.sha256(s), c.createHash('sha256').update(s, 'utf8').digest('hex')));
  A.equal(E.canon({ b: 1, a: [2, { d: null, c: 'x' }] }), '{"a":[2,{"c":"x","d":null}],"b":1}');
});
test('staggered start', () => {
  const b = Array(3).fill({ phase: 'baseline', pct: 0 }), ind = Array(4).fill({ phase: 'training', step: 'IND', pct: 100 });
  A.equal(E.suggestTier('rt', [b, b], 0, {}, true).phase, 'training');
  A.equal(E.suggestTier('rt', [b, b], 1, {}, true).why, 'stagger');
  A.equal(E.suggestTier('rt', [[...b, ...ind], b], 1, {}, true).phase, 'training');
  A.equal(E.suggestTier('rt', [b, b], 1, {}, false).phase, 'training');
});
test('design check on the published cases', () => {
  const r = Object.fromEntries(E.designCheck(D.published).map(x => [x.id, x]));
  A.deepEqual([r.cases.v, r.starts.v, r.points.v, r.points.r], [3, 3, 5, 'yes']);
});

const I = require('../i18n.js');
test('every interface string exists in six languages with the same placeholders', () => {
  A.deepEqual(I.bad, []);
  for (const [k, v] of Object.entries(I.M)) { A.ok(v.every(x => x.trim()), k); const ph = x => [...new Set(x.match(/\{\w\}/g) || [])].sort().join(); v.forEach((x, i) => A.equal(ph(x), ph(v[0]), k + ' ' + I.LANGS[i])); }
  for (const l of I.LANGS) for (const k of Object.keys(I.SCRIPT.en)) A.ok(I.SCRIPT[l][k], l + k);
});
test('every key used in the app exists', () => {
  const fs = require('node:fs'), src = ['app.js', 'editor.js'].map(f => fs.readFileSync(require('node:path').join(__dirname, '..', f), 'utf8')).join('\n');
  for (const m of src.matchAll(/\bt\('([\w.]+)'/g)) A.ok(I.M[m[1]] || m[1].endsWith('.'), m[1]);
});
test('cards: 70 + 59, complete, German and Russian object forms', () => {
  A.equal(D.LIB.filter(c => c.id[0] === 'k').length, 70); A.equal(D.LIB.filter(c => c.id[0] === 'u').length, 59);
  A.equal(new Set(D.LIB.map(c => c.id)).size, 129); D.LIB.forEach(c => A.equal(c.w.length, 6, c.id));
  const g = (id, l) => D.word(D.LIB.find(c => c.id === id), l);
  A.deepEqual([g('k2', 'de').n, g('k2', 'de').a, g('k2', 'de').word], ['ein Apfel', 'einen Apfel', 'Apfel']);
  A.deepEqual([g('k14', 'de').n, g('k14', 'de').a], ['ein Löwe', 'einen Löwen']); A.equal(g('k1', 'de').n, 'eine Banane');
  A.deepEqual([g('k9', 'ru').n, g('k9', 'ru').a], ['кошка', 'кошку']); A.equal(g('k32', 'fr').pl, true); A.equal(g('k26', 'en').pl, true); A.equal(g('k1', 'en').pl, false);
});

test('other cards keep the kind and the place of the target and use none of the refused cards', () => {
  const P = require('../protocols.js').BUILTIN, pl = { known: Array.from({ length: 12 }, (_, i) => 'k' + i), unknown: Array.from({ length: 6 }, (_, i) => 'u' + i) };
  for (let s = 1; s < 200; s++) E.plan(P.mfi, pl, s).forEach(x => { const y = E.redraw(P.mfi, x, pl, s); A.equal(y.target, x.target); A.equal(y.cards.length, x.cards.length); A.ok(!y.cards.some(c => x.cards.includes(c))); A.equal(new Set(y.cards).size, y.cards.length); if (x.target >= 0) A.equal(y.cards[y.target][0], 'u'); });
  A.equal(E.redraw(P.mfi, { type: 'EO', cards: ['k0', 'k1', 'k2', 'u0'], target: 3 }, { known: ['k0', 'k1', 'k2', 'k3'], unknown: ['u0', 'u1'] }, 1), null);
});
test('cards the child chose come up, and the rules of the sequence still hold', () => {
  const P = require('../protocols.js').BUILTIN, pl = { known: Array.from({ length: 20 }, (_, i) => 'k' + i), unknown: [] };
  for (let s = 1; s < 100; s++) { const p = E.plan(P.rt, pl, s, {}, ['k7', 'k11']), all = p.flatMap(x => x.cards); A.ok(all.includes('k7') && all.includes('k11')); p.forEach(x => A.equal(new Set(x.cards).size, 3)); }
  A.deepEqual(E.plan(P.rt, pl, 9), E.plan(P.rt, pl, 9, {}, []));
});
test('the draw gives everyone a different start, at least the minimum, and can be repeated from its number', () => {
  const ids = ['a', 'b', 'c', 'd'], firsts = new Set(); for (let s = 1; s < 300; s++) { const l = E.lots(ids, 5, s); A.deepEqual(l, E.lots(ids, 5, s)); A.deepEqual(l.map(x => x.id).sort(), ids); A.ok(l[0].base >= 5); l.forEach((x, i) => { if (i) A.ok(x.base - l[i - 1].base >= 2); }); firsts.add(l[0].id); } A.equal(firsts.size, 4);
});
