const test = require('node:test'), A = require('node:assert/strict');
const E = require('../engine.js'), D = require('../data.js'), R = require('../protocols.js'), I = require('../i18n.js');
const K = [...Array(30).keys()].map(i => 'k' + i), U = [...Array(10).keys()].map(i => 'u' + i), B = R.BUILTIN, clone = o => JSON.parse(JSON.stringify(o));

test('every built-in protocol is valid data and survives JSON', () => { for (const p of Object.values(B)) { A.deepEqual(E.validate(p), [], p.id); A.deepEqual(clone(p), p); } });
test('generic planner keeps the rules of "What is this?"', () => {
  for (let s = 0; s < 1500; s++) {
    const p = E.plan(B.mfi, { known: K, unknown: U }, s); A.equal(p.length, 10); A.equal(p.filter(x => x.type === 'EO').length, 7);
    p.forEach((x, i) => { A.equal(new Set(x.cards).size, 4); A.equal(x.cards.filter(c => c[0] === 'u').length, x.type === 'EO' ? 1 : 0); if (x.type === 'EO') A.equal(x.cards[x.target][0], 'u'); else A.equal(x.target, -1); if (i && x.type === 'AO') A.notEqual(p[i - 1].type, 'AO'); });
    const eo = p.filter(x => x.type === 'EO'); A.equal(new Set(eo.map(x => x.cards[x.target])).size, 7); A.equal(new Set(eo.map(x => x.target)).size, 4);
    const n = {}; p.flatMap(x => x.cards).filter(c => c[0] === 'k').forEach(c => { n[c] = (n[c] || 0) + 1; }); A.equal(Object.values(n).filter(v => v > 1).length, 3);
  }
});
test('generic planner keeps the rules of reciprocal tacting', () => { for (let s = 0; s < 1500; s++) { const p = E.plan(B.rt, { known: K.slice(0, 20), unknown: [] }, s); A.equal(p.length, 5); A.equal(new Set(p.flatMap(x => x.cards)).size, 15); p.forEach((x, i) => i && A.notEqual(x.target, p[i - 1].target)); } });
test('the protocol file reproduces the published decisions exactly as the fixed rules did', () => {
  const dev = []; let n = 0; D.published.forEach(p => { const tr = p.sessions.filter(s => s.phase === 'training'), a = E.audit(B.rt, tr); n += a.checked; a.deviations.forEach(d => dev.push(p.code + tr[d.index].x)); }); A.equal(n, 40); A.deepEqual(dev, ['Kevin51', 'Sophia65', 'Sophia71']);
});
test('consequences come from the file', () => {
  const c = (...a) => E.consequence(B.mfi, ...a); A.equal(c('baseline', null, 'EO', 'none'), 'remove'); A.equal(c('training', 'd0', 'EO', 'mfi'), 'infoPraise'); A.equal(c('training', 'd5', 'EO', 'mfi'), 'info'); A.equal(c('training', 'd5', 'EO', 'other'), 'promptInfo'); A.equal(c('generalization', null, 'EO', 'mfi'), 'info'); A.equal(c('training', 'd5', 'AO', 'mfi'), 'nameKnown');
  A.equal(E.consequence(B.rt, 'training', 'L4', 'RT', 'ok'), 'praise');
});
test('scoring from the file', () => {
  const s = E.score(B.mfi, [{ type: 'EO' }, { type: 'EO' }, { type: 'AO' }, { type: 'EO' }, { type: 'EO' }], [{ resp: 'mfi' }, { resp: 'tact' }, { resp: 'mfi' }, { resp: 'mfi', knownMfi: true }, { resp: 'none' }]); A.deepEqual([s.pct, s.n, s.by.mfi, s.by.none], [50, 4, 2, 1]);
  const r = E.score(B.rt, Array(5).fill({ type: 'RT' }), ['ok', 'ok', 'noframe', 'same', 'none'].map(resp => ({ resp }))); A.deepEqual([r.pct, r.fn], [40, 60]);
});
test('a new protocol built only from data runs end to end', () => {
  const p = clone(B.rt); Object.assign(p, { id: 'c1', builtin: false, name: 'Colours' }); p.session.trials = [{ type: 'RT', n: 8 }]; p.types.RT.known = 2; p.steps = [p.steps[0], p.steps[4]]; Object.assign(p.rules, { fadeAt: 75, masteryPct: 75, masteryRun: 2, dropRun: 1 });
  A.deepEqual(E.validate(p), []); const pl = E.plan(p, { known: K, unknown: [] }, 3); A.equal(pl.length, 8); A.equal(pl[0].cards.length, 2);
  A.equal(E.nextStep(p, [{ step: 'L4', pct: 75 }]).step, 'IND'); A.equal(E.nextStep(p, [{ step: 'IND', pct: 25 }]).step, 'L4'); A.equal(E.nextStep(p, [{ step: 'IND', pct: 75 }, { step: 'IND', pct: 88 }]).mastered, true);
});
test('a protocol without an intensifying rule never steps back, even at 0%', () => A.equal(E.nextStep(B.mfi, [{ step: 'd0', pct: 0 }, { step: 'd0', pct: 0 }]).step, 'd0'));
test('broken files are refused with the reason', () => {
  const bad = (f, code) => { const p = clone(B.mfi); f(p); A.ok(E.validate(p).includes(code), code + ' ' + E.validate(p)); };
  bad(p => { p.steps = []; }, 'steps'); bad(p => { p.responses.EO.forEach(r => { r.counts = false; }); }, 'correct'); bad(p => { p.responses.EO.forEach(r => { r.counts = true; }); }, 'incorrect'); bad(p => { p.session.trials = [{ type: 'AO', n: 9 }, { type: 'EO', n: 2 }]; }, 'apart');
  bad(p => { p.session.trials = [{ type: 'EO', n: 0 }]; }, 'trials'); bad(p => { p.rules.masteryPct = 140; }, 'rules'); bad(p => { p.steps[0].say = ['nope']; }, 'line'); bad(p => { p.types.EO.known = 0; p.types.EO.unknown = 0; }, 'cards'); bad(p => { p.name = ''; }, 'name'); bad(p => { p.responses.EO[0].does.train = 'explode'; }, 'action');
  A.deepEqual(E.validate(null), ['file']); A.deepEqual(E.validate({ schema: 9 }), ['file']); A.deepEqual(E.validate({ schema: 1 }), ['file']);
  A.ok(E.validate(JSON.parse('{"schema":1,"__proto__":{"x":1},"name":"a","session":{},"types":[],"steps":{},"responses":null,"rules":{},"phases":{},"lines":{}}')).length);
});
test('protocol words exist in all six languages and every text key is known', () => {
  for (const p of Object.values(B)) { const used = new Set([...p.probe.say, ...p.steps.flatMap(s => s.say), ...Object.values(p.types).flatMap(x => x.say || [])]); for (const g of I.LANGS) for (const u of used) A.ok(p.lines[g][u], `${p.id} ${g} ${u}`); JSON.stringify(p, (k, v) => { if (v && v.k) A.ok(I.M[v.k], v.k); return v; }); }
});

test('card and place statistics', () => {
  const plan = [{ type: 'EO', cards: ['k1', 'u1', 'k2', 'k3'], target: 1 }, { type: 'EO', cards: ['u2', 'k1', 'k2', 'k3'], target: 0 }, { type: 'AO', cards: ['k1', 'k2', 'k3', 'k4'], target: -1 }], s = r => ({ plan, rec: r.map(resp => ({ resp })) });
  const x = E.itemStats(B.mfi, [s(['mfi', 'none', 'ok']), s(['tact', 'none', 'ok'])]); A.deepEqual(x.cards, [{ id: 'u2', n: 2, ok: 0, named: 0, last: false }, { id: 'u1', n: 2, ok: 2, named: 1, last: true }]); A.deepEqual(x.places, [{ place: 1, n: 2, ok: 0 }, { place: 2, n: 2, ok: 2 }]);
  A.deepEqual(E.itemStats(B.rt, [{ plan: [{ type: 'RT', cards: ['a', 'b', 'c'], target: 0 }], rec: [{ resp: 'ok' }] }]).cards, []);
});
test('warm-up is part of reciprocal tacting, as published, and stays in range', () => { A.equal(B.rt.warmup, 2); const p = clone(B.rt); p.warmup = 9; A.ok(E.validate(p).includes('rules')); });
test('every library card has its picture', () => { const fs = require('node:fs'), path = require('node:path'); D.LIB.forEach(c => A.ok(fs.statSync(path.join(__dirname, '..', c.img)).size > 500, c.id)); });

test('conservative dual criterion', () => {
  A.equal(E.cdc([0, 0], [100, 100, 100, 100, 100]), null); A.equal(E.cdc([0, 0, 0], [100, 100, 100, 100]), null);
  const a = E.cdc([0, 0, 0, 0, 0], [80, 80, 80, 0, 80]); A.deepEqual([a.above, a.need, a.met], [4, 5, false]); A.ok(E.cdc([0, 0, 0, 0, 0], [80, 80, 80, 80, 80]).met);
  const up = E.cdc([10, 20, 30, 40, 50, 60], [65, 70, 75, 80, 85]); A.equal(up.slope, 10); A.equal(up.above, 0); // B only follows the baseline trend
  A.ok(Math.abs(E.binomTail(5, 5) - 1 / 32) < 1e-12); A.equal(E.cdc([0, 1, 0, 1], Array(10).fill(50)).need, 9);
});
test('phase statistics', () => { const s = E.phaseStats([0, 20, 40]); A.deepEqual([s.n, s.mean, s.median, s.slope], [3, 20, 20, 20]); A.equal(E.phaseStats([]), null); A.equal(E.immediacy([0, 0, 0], [60, 80, 100]), 80); A.equal(E.phaseStats([100, 80, 80, 40]).stable, .75); });
test('supervisor flags', () => {
  const s = (phase, pct, step, date, x) => ({ phase, pct, step: step || null, date: date || '2026-12-20', rec: [], ...x }), k = (a, d, p) => E.flags(B.rt, a, d || '2026-12-22', p).map(x => x.k);
  A.deepEqual(k([]), ['none']); A.deepEqual(k([s('baseline', 0)], '2027-01-10'), ['gap']); A.deepEqual(k([s('baseline', 0), s('baseline', 20), s('baseline', 40)]), ['rising']); A.deepEqual(k(Array(5).fill(s('training', 60, 'L3'))), ['stuck', 'noobs']); A.deepEqual(k([s('baseline', 0, null, null, { stopped: 1 }), s('baseline', 0, null, null, { stopped: 1 })]), ['stops']);
  A.deepEqual(k([s('baseline', 0)], null, [{ place: 1, n: 5, ok: 5 }, { place: 2, n: 5, ok: 1 }]), ['place']);
});
test('sessions typed from paper', () => { const r = E.parsePaper(B.rt, '2026-10-03, baseline, , 40\n\n2026-10-04;training;L4;80%\n2026-10-05,training,,80\nx,baseline,,1\n2026-10-06,baseline,,140'); A.deepEqual(r.rows, [{ date: '2026-10-03', phase: 'baseline', step: null, pct: 40 }, { date: '2026-10-04', phase: 'training', step: 'L4', pct: 80 }]); A.deepEqual(r.bad, [4, 5, 6]); });

test('quick card check: three probes, no repeats in a row, misses dropped when unknown cards are not needed', () => {
  const run = (needU, ok) => { const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], m = {}; let last = null, n = 0; for (;;) { const id = E.nextProbe(ids, m, needU, last); if (!id) return { m, n }; if (Object.values(m).filter(v => v.length < 3).length > 1) A.notEqual(id, last); (m[id] = m[id] || []).push(ok(id)); last = id; n++; A.ok(n < 50); } };
  const a = run(false, id => (id < 'e' ? 1 : 0)); A.deepEqual(a.m.a, [1, 1, 1]); A.deepEqual(a.m.g, [0]); const b = run(true, id => (id < 'e' ? 1 : 0)); A.deepEqual(b.m.g, [0, 0, 0]); A.equal(b.n, 21);
});
