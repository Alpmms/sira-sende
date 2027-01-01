/* Sıra Sende — protocol engine. No DOM, no network. Works in the browser and in Node.
   MFI = Koldas, Sahin & Lechago (2024), doi:10.1002/bin.2046
   RT  = Koldas et al. (2024/2025),      doi:10.1002/bin.2069 */
(function (root) {
  'use strict';
  const Protocols = typeof module !== 'undefined' && module.exports ? require('./protocols.js') : root.Protocols;
  /* a protocol object, or the id of a built-in one */
  const def = p => (typeof p === 'string' ? Protocols.BUILTIN[p] : p);

  /* ---------- seeded randomness: the same seed always gives the same session ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, r) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------- session plan for any protocol ----------
     pools = {known:[ids], unknown:[ids]}; seen counts earlier showings of unknown cards */
  /* other cards for one trial, at the child's wish: same kind, same target position, none of the cards just refused */
  function redraw(proto, trial, pools, seed) {
    const T = def(proto).types[trial.type], r = rng(seed), no = new Set(trial.cards), k = shuffle(pools.known.filter(c => !no.has(c)), r), u = shuffle(pools.unknown.filter(c => !no.has(c)), r); if (k.length < T.known || u.length < T.unknown) return null;
    const un = u.slice(0, T.unknown), cards = k.slice(0, T.known); un.slice(1).forEach(q => cards.splice(Math.floor(r() * (cards.length + 1)), 0, q)); if (un.length) cards.splice(T.target === 'unknown' ? trial.target : Math.floor(r() * (cards.length + 1)), 0, un[0]); return { type: trial.type, cards, target: trial.target, swapped: true };
  }
  /* prefer: known cards the child chose; they come up first, once more than the others at most */
  function plan(proto, pools, seed, seen, prefer) {
    const c = def(proto), r = rng(seed), used = Object.fromEntries((prefer || []).map(k => [k, -1])), s = { ...(seen || {}) }, kinds = c.session.trials.flatMap(t => Array(t.n).fill(t.type)), apart = c.session.apart || [];
    const T = c.types, maxK = Math.max(...c.session.trials.map(t => T[t.type].known)), needU = c.session.trials.reduce((m, t) => Math.max(m, T[t.type].unknown), 0);
    if (pools.known.length < maxK) throw new Error('need-known'); if (pools.unknown.length < needU) throw new Error('need-unknown');
    let order, tries = 0; do { order = shuffle(kinds, r); } while (++tries < 5000 && order.some((k, i) => i && k === order[i - 1] && apart.includes(k)));
    if (order.some((k, i) => i && k === order[i - 1] && apart.includes(k))) order = spread(kinds, apart);
    const take = (list, n, count) => { const p = shuffle(list, r).sort((a, b) => (count[a] || 0) - (count[b] || 0)).slice(0, n); p.forEach(k => { count[k] = (count[k] || 0) + 1; }); return shuffle(p, r); };
    const spots = {}; Object.keys(T).forEach(k => { /* positions of the unknown card: as even as possible, never the same twice in a row */
      const size = T[k].known + T[k].unknown, n = kinds.filter(x => x === k).length; if (T[k].target !== 'unknown' || !n) return;
      const bag = [...Array(Math.ceil(n / size) * size).keys()].map(i => i % size); let q, g = 0; do { q = shuffle(bag, r).slice(0, n); } while (size > 1 && ++g < 5000 && q.some((v, i) => i && v === q[i - 1])); spots[k] = q;
    });
    let last = -1;
    return order.map(type => {
      const t = T[type], cards = take(pools.known, t.known, used), un = take(pools.unknown, t.unknown, s); let target = -1;
      if (t.target === 'unknown') { target = spots[type].shift(); un.slice(1).forEach(u => cards.splice(Math.floor(r() * (cards.length + 1)), 0, u)); cards.splice(target, 0, un[0]); }
      else { un.forEach(u => cards.splice(Math.floor(r() * (cards.length + 1)), 0, u)); if (t.target === 'known') { do { target = Math.floor(r() * cards.length); } while (cards.length > 1 && target === last); last = target; } }
      return { type, cards, target };
    });
  }
  function spread(kinds, apart) { /* deterministic fallback when random search does not find an order */
    const a = kinds.filter(k => apart.includes(k)), b = kinds.filter(k => !apart.includes(k)), out = []; while (a.length || b.length) { if (a.length && out[out.length - 1] !== a[0]) out.push(a.shift()); else if (b.length) out.push(b.shift()); else out.push(a.shift()); } return out;
  }

  /* ---------- scoring for any protocol ---------- */
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
  function score(proto, plan, rec) {
    const c = def(proto), by = {}; let n = 0, ok = 0, part = 0, off = 0, offBad = 0;
    plan.forEach((t, i) => {
      const x = rec[i]; if (!x) return; const r = c.responses[t.type].find(q => q.id === x.resp);
      if (!c.types[t.type].counted) { off++; if (r && !r.counts) offBad++; return; }
      n++; by[x.resp] = (by[x.resp] || 0) + 1; if (x.knownMfi || !r) return; if (r.counts) ok++; else if (r.partial) part++;
    });
    return { pct: pct(ok, n), fn: pct(ok + part, n), n, by, off, offBad };
  }

  /* ---------- decisions ---------- */
  function run(list, test) { let n = 0; for (let i = list.length - 1; i >= 0 && test(list[i]); i--) n++; return n; }

  /* rules in force: the file's own, with any study-level override */
  const ids = c => c.steps.map(x => x.id), rulesOf = (c, opt) => ({ ...c.rules, ...(opt || {}) }), finalOf = p => { const s = def(p).steps; return s[s.length - 1].id; };

  /* train = [{step, pct}] in order. Returns {step, why, mastered} */
  function nextStep(proto, train, opt) {
    const c = def(proto), R = rulesOf(c, opt), S = ids(c), fin = S[S.length - 1];
    if (!train.length) return { step: S[0], why: 'start', mastered: false };
    const last = train[train.length - 1], i = S.indexOf(last.step);
    if (last.step === fin && run(train, s => s.step === fin && s.pct >= R.masteryPct) >= R.masteryRun) return { step: fin, why: 'mastered', mastered: true };
    if (last.step !== fin && last.pct >= R.fadeAt) return { step: S[i + 1], why: 'fade', mastered: false };
    if (R.dropAt != null && i > 0 && run(train, s => s.step === last.step && s.pct <= R.dropAt) >= R.dropRun) return { step: S[i - 1], why: 'intensify', mastered: false };
    return { step: last.step, why: last.step === fin ? 'toMastery' : 'stay', mastered: false };
  }

  /* Whole-programme suggestion: which phase and step comes next */
  function suggest(proto, sessions, opt) {
    const d0 = def(proto), c = { ...d0.phases, ...rulesOf(d0, opt), steps: ids(d0) };
    const by = p => sessions.filter(s => s.phase === p);
    const base = by('baseline'), train = by('training'), gen = by('generalization'), mnt = by('maintenance');
    if (!train.length) {
      if (base.length < c.baselineMin) return { phase: 'baseline', step: null, why: 'baseline', left: c.baselineMin - base.length };
      if (run(base, s => s.pct < c.masteryPct) < c.baselineMin) return { phase: 'baseline', step: null, why: 'baselineHigh' };
      return { phase: 'training', step: c.steps[0], why: 'start' };
    }
    const d = nextStep(proto, train, opt);
    if (!d.mastered) return { phase: 'training', step: d.step, why: d.why };
    if (run(gen, s => s.pct >= c.genPct) < c.genRun) return { phase: 'generalization', step: null, why: 'generalization' };
    if (mnt.length < c.maintSessions) return { phase: 'maintenance', step: null, why: 'maintenance', after: gen[gen.length - 1].date, days: c.maintDays };
    return { phase: 'maintenance', step: null, why: 'done' };
  }

  /* Replays a training sequence and lists every session whose step was not the one the rules give */
  function audit(proto, train, opt) {
    const out = [];
    for (let i = 1; i < train.length; i++) {
      const d = nextStep(proto, train.slice(0, i), opt);
      if (d.step !== train[i].step) out.push({ index: i, given: train[i].step, expected: d.step, why: d.why });
    }
    return { checked: Math.max(0, train.length - 1), deviations: out };
  }

  /* What the adult does after the response: the step's own entry, else training or probe */
  function consequence(proto, phase, step, type, resp) {
    const r = def(proto).responses[type].find(q => q.id === resp), d = (r && r.does) || {}; return phase === 'training' ? d[step] || d.train : d.probe;
  }

  /* ---------- is this file a protocol the app can run? Returns a list of problem codes ---------- */
  function validate(p) {
    const obj = x => x && typeof x === 'object' && !Array.isArray(x), num = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, txt = x => (typeof x === 'string' && x.trim().length > 0 && x.length <= 300) || (obj(x) && typeof x.k === 'string'), id = x => typeof x === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,23}$/.test(x) && !['constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty'].includes(x), out = new Set(), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    if (!obj(p) || p.schema !== 1 || !obj(p.session) || !Array.isArray(p.session.trials) || !obj(p.types) || !Array.isArray(p.steps) || !obj(p.probe) || !Array.isArray(p.probe.say) || !obj(p.responses) || !obj(p.rules) || !obj(p.phases) || !obj(p.lines) || (p.session.apart && !Array.isArray(p.session.apart)) || (p.source && !Array.isArray(p.source))) return ['file'];
    if (!txt(p.name)) out.add('name'); if (!num(p.window, 1, 60) || !(p.warmup == null || num(p.warmup, 0, 5))) out.add('rules');
    const tr = p.session.trials, total = tr.reduce((a, t) => a + (t && num(t.n, 0, 60) ? t.n : 0), 0); if (!tr.length || total < 1 || total > 60 || tr.some(t => !obj(t) || !num(t.n, 0, 60) || !own(p.types, t.type)) || new Set(tr.map(t => t && t.type)).size !== tr.length) out.add('trials');
    if (Object.keys(p.types).some(k => !id(k))) out.add('file'); if (!tr.some(t => obj(t) && t.n > 0 && obj(p.types[t.type]) && p.types[t.type].counted)) out.add('counted');
    (p.session.apart || []).forEach(k => { const t = tr.find(x => x && x.type === k); if (t && t.n > total - t.n + 1) out.add('apart'); });
    const langs = Object.values(p.lines); if (!langs.length || langs.some(l => !obj(l) || Object.values(l).some(v => typeof v !== 'string' || v.length > 300))) out.add('line');
    const has = say => Array.isArray(say) && say.length > 0 && say.length <= 6 && langs.every(l => obj(l) && say.every(k => typeof l[k] === 'string' && l[k].trim())); if (!has(p.probe.say)) out.add('line');
    if (!p.steps.length || p.steps.length > 10 || p.steps.some(s => !obj(s) || !id(s.id) || !txt(s.name)) || new Set(p.steps.map(s => s && s.id)).size !== p.steps.length) out.add('steps'); if (p.steps.some(s => obj(s) && !has(s.say))) out.add('line');
    for (const [k, t] of Object.entries(p.types)) {
      if (!obj(t) || !txt(t.name) || !num(t.known, 0, 6) || !num(t.unknown, 0, 6) || t.known + t.unknown < 1 || t.known + t.unknown > 6 || !['known', 'unknown', 'none'].includes(t.target) || (t.target === 'unknown' && !t.unknown) || (t.target === 'known' && !t.known)) { out.add('cards'); continue; }
      if (t.say && !has(t.say)) out.add('line'); const rs = p.responses[k]; if (!Array.isArray(rs) || rs.length > 10 || rs.some(r => !obj(r) || !id(r.id) || !txt(r.name) || !obj(r.does) || !(r.tap == null || ['ask', 'other', 'same'].includes(r.tap))) || new Set(rs.map(r => r.id)).size !== rs.length) { out.add('responses'); continue; }
      if (!rs.some(r => r.counts)) out.add('correct'); if (!rs.some(r => !r.counts)) out.add('incorrect'); if (rs.some(r => !r.does.probe || !r.does.train || Object.values(r.does).some(a => !Protocols.ACTIONS.includes(a)))) out.add('action');
    }
    const need = { praise: ['praise'], info: ['info'], infoPraise: ['info', 'praise'], promptInfo: ['ask', 'info'], promptFull: ['full', 'praise'] };
    if (!out.has('responses')) tr.forEach(t => (obj(t) && p.responses[t.type] || []).forEach(r => Object.values(r.does).forEach(a => { if (need[a] && !has(need[a])) out.add('line'); })));
    const R = p.rules, H = p.phases; if (!num(R.fadeAt, 1, 100) || !(R.dropAt == null || num(R.dropAt, 0, 99)) || (R.dropAt != null && R.dropAt >= R.fadeAt) || !num(R.dropRun, 1, 10) || !num(R.masteryPct, 1, 100) || !num(R.masteryRun, 1, 10)) out.add('rules');
    if (!num(H.baselineMin, 1, 20) || !num(H.genRun, 1, 10) || !num(H.genPct, 1, 100) || !num(H.maintSessions, 1, 20) || !Array.isArray(H.maintDays) || H.maintDays.length !== 2 || H.maintDays.some(d => !num(d, 1, 730)) || H.maintDays[0] > H.maintDays[1]) out.add('rules');
    return [...out];
  }

  /* ---------- reliability ---------- */
  function ioa(a, b) {
    let agree = 0, n = 0;
    a.forEach((x, i) => { if (!x || !b[i]) return; n++; if (x.resp === b[i].resp && !!x.knownMfi === !!b[i].knownMfi) agree++; });
    return { agree, n, pct: pct(agree, n) };
  }
  function integrity(obs) {
    let yes = 0, n = 0;
    obs.forEach(o => o && (o.ti || []).forEach(v => { if (v === 1 || v === 0) { n++; yes += v; } }));
    return { yes, n, pct: pct(yes, n) };
  }

  /* ---------- study design: staggered start across learners (tiers) ----------
     A later tier stays in baseline until the tier before it has met the training criterion. */
  function suggestTier(proto, tiers, i, opt, stagger) {
    const g = suggest(proto, tiers[i], opt);
    if (!stagger || i === 0 || g.phase !== 'training' || tiers[i].some(s => s.phase === 'training')) return g;
    const prev = nextStep(proto, tiers[i - 1].filter(s => s.phase === 'training'), opt);
    return prev.mastered ? g : { phase: 'baseline', step: null, why: 'stagger', tier: i };
  }

  /* a draw for a multiple-baseline study: random order, and a different number of starting sessions for each child */
  function lots(ids, min, seed) { const r = rng(seed), o = shuffle(ids, r); let n = min; return o.map((id, i) => { if (i) n += 2 + Math.floor(r() * 2); else n += Math.floor(r() * 2); return { id, base: n }; }); }

  /* ---------- single-case statistics ----------
     A = baseline, B = unprompted training sessions. Higher is better. */
  const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const unprompted = (proto, s) => s.phase === 'training' && s.step === finalOf(proto);
  function effect(A, B) {
    if (!A.length || !B.length) return null;
    let pos = 0, neg = 0, tr = 0; const n = A.length * B.length, mx = Math.max(...A);
    A.forEach(a => B.forEach(b => { if (b > a) pos++; else if (b < a) neg++; }));
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) tr += Math.sign(A[j] - A[i]);
    return { nA: A.length, nB: B.length, mA: mean(A), mB: mean(B), nap: (pos + 0.5 * (n - pos - neg)) / n, tau: (pos - neg) / n, tauU: (pos - neg - tr) / n, pnd: B.filter(b => b > mx).length / B.length };
  }
  function kappa(a, b) {
    const k = x => x.resp + (x.knownMfi ? '+' : ''), p = [];
    a.forEach((x, i) => { if (x && b[i]) p.push([k(x), k(b[i])]); });
    if (!p.length) return null;
    const c = [...new Set(p.flat())], n = p.length, po = p.filter(([x, y]) => x === y).length / n;
    const pe = c.reduce((s, v) => s + p.filter(q => q[0] === v).length * p.filter(q => q[1] === v).length, 0) / (n * n);
    return pe === 1 ? null : (po - pe) / (1 - pe);
  }
  /* Design checks after Kratochwill et al. (What Works Clearinghouse). cases: [{sessions}] */
  function designCheck(cases, share) {
    const ph = cases.map(c => ({ A: c.sessions.filter(s => s.phase === 'baseline'), B: c.sessions.filter(s => s.phase === 'training') }));
    const ok = ph.filter(p => p.A.length && p.B.length), lens = ok.flatMap(p => [p.A.length, p.B.length]), min = lens.length ? Math.min(...lens) : 0;
    const starts = new Set(ok.map(p => p.B[0].x)).size, groups = ok.flatMap(p => [p.A, p.B]);
    const shares = groups.map(g => g.filter(s => s.obs).length / g.length), io = groups.flat().filter(s => s.obs).map(s => ioa(s.rec, s.obs).pct);
    return [
      { id: 'cases', v: ok.length, r: ok.length >= 3 ? 'yes' : 'no' }, { id: 'starts', v: starts, r: starts >= 3 ? 'yes' : 'no' },
      { id: 'points', v: min, r: min >= 5 ? 'yes' : min >= 3 ? 'partly' : 'no' },
      { id: 'share', v: shares.length ? Math.round(Math.min(...shares) * 100) : 0, r: shares.length && Math.min(...shares) >= (share || 0.2) ? 'yes' : 'no' },
      { id: 'agree', v: io.length ? Math.round(mean(io)) : null, r: io.length && mean(io) >= 80 ? 'yes' : 'no' }];
  }

  /* ---------- how often a criterion passes a learner whose true accuracy is p ----------
     Exact, assuming independent trials and constant p. */
  function criterionOdds(p, trials, minPct, runLen, sessions) {
    const need = Math.ceil(trials * minPct / 100 - 1e-9); let q = 0;
    for (let k = need; k <= trials; k++) { let c = 1; for (let i = 0; i < k; i++) c = c * (trials - i) / (i + 1); q += c * p ** k * (1 - p) ** (trials - k); }
    let st = Array(runLen).fill(0), done = 0; st[0] = 1;
    for (let s = 0; s < sessions; s++) { const nx = Array(runLen).fill(0); st.forEach((v, i) => { nx[0] += v * (1 - q); if (i + 1 === runLen) done += v * q; else nx[i + 1] += v * q; }); st = nx; }
    return { session: q, pass: done };
  }

  /* ---------- measurement laboratory: one behaviour stream, several recording methods ---------- */
  function stream(seed, total, meanOn, meanOff) {
    const r = rng(seed), ex = m => -Math.log(1 - r()) * m, ev = []; let t = r() < meanOn / (meanOn + meanOff) ? 0 : ex(meanOff);
    while (t < total) { const e = Math.min(total, t + Math.max(0.2, ex(meanOn))); ev.push([t, e]); t = e + Math.max(0.2, ex(meanOff)); }
    return ev;
  }
  function measure(ev, total, w) {
    const n = Math.floor(total / w); let pir = 0, wir = 0, mts = 0; const cells = [];
    for (let i = 0; i < n; i++) {
      const a = i * w, b = a + w, any = ev.some(e => e[0] < b && e[1] > a), all = ev.some(e => e[0] <= a && e[1] >= b), at = ev.some(e => e[0] <= b && e[1] >= b);
      pir += any; wir += all; mts += at; cells.push([any, all, at]);
    }
    return { count: ev.length, truth: ev.reduce((s, e) => s + e[1] - e[0], 0) / total, pir: pir / n, wir: wir / n, mts: mts / n, cells };
  }

  /* ---------- fingerprint of the registered plan ---------- */
  function canon(v) { return Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v ?? null); }
  function sha256(str) {
    const b = [...unescape(encodeURIComponent(str))].map(c => c.charCodeAt(0)), L = b.length * 8, K = [], H = [], fr = x => ((x - Math.floor(x)) * 4294967296) | 0;
    for (let n = 2; K.length < 64; n++) { let pr = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { pr = false; break; } if (pr) { if (H.length < 8) H.push(fr(Math.sqrt(n))); K.push(fr(Math.cbrt(n))); } }
    b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(L / 2 ** (8 * i)) & 255);
    const R = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      const w = []; for (let i = 0; i < 64; i++) { if (i < 16) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3]; else { const x = w[i - 15], y = w[i - 2]; w[i] = (w[i - 16] + (R(x, 7) ^ R(x, 18) ^ (x >>> 3)) + w[i - 7] + (R(y, 17) ^ R(y, 19) ^ (y >>> 10))) | 0; } }
      let [a, c, d, e, f, g, h, k] = H;
      for (let i = 0; i < 64; i++) { const t1 = (k + (R(f, 6) ^ R(f, 11) ^ R(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0, t2 = ((R(a, 2) ^ R(a, 13) ^ R(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
      [a, c, d, e, f, g, h, k].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  /* ---------- which cards and which places are hard ----------
     Only for trials about one unknown card, or with a single card: there the target is what the child answers about. */
  function itemStats(proto, sessions) {
    const c = def(proto), cards = {}, places = {};
    sessions.forEach(s => s.plan.forEach((t, i) => {
      const ty = c.types[t.type], x = s.rec[i]; if (!ty || !x || !ty.counted || t.target < 0 || !(ty.target === 'unknown' || t.cards.length === 1)) return;
      const r = c.responses[t.type].find(q => q.id === x.resp), ok = !!(r && r.counts && !x.knownMfi), id = t.cards[t.target], o = cards[id] || (cards[id] = { id, n: 0, ok: 0, named: 0, last: false });
      o.n++; o.ok += ok; o.named += !!(r && r.names); o.last = !!(r && r.names); if (t.cards.length > 1) { const q = places[t.target] || (places[t.target] = { place: t.target + 1, n: 0, ok: 0 }); q.n++; q.ok += ok; }
    }));
    return { cards: Object.values(cards).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n), places: Object.values(places).sort((a, b) => a.place - b.place) };
  }
  /* ---------- visual analysis aids ----------
     A, B: percentages in order. x runs over the learner's own sessions, 1, 2, 3 ... */
  const median = a => { const s = [...a].sort((p, q) => p - q), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
  function slope(xs, ys) { const o = []; for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[j] !== xs[i]) o.push((ys[j] - ys[i]) / (xs[j] - xs[i])); return o.length ? median(o) : null; } // Theil-Sen
  const binomTail = (n, k) => { let c = 1, s = 0; for (let i = 0; i <= n; i++) { if (i >= k) s += c; c = c * (n - i) / (i + 1); } return s / 2 ** n; };
  /* conservative dual criterion, Fisher, Kelley & Lomas (2003), for an expected increase: B points above both the baseline
     mean line and the split-middle line, each raised by 0.25 baseline SD, against a binomial with p = .5 */
  function cdc(A, B, xB) {
    if (A.length < 3 || B.length < 5) return null; const n = A.length, h = Math.floor(n / 2), x = A.map((_, i) => i + 1), m = mean(A), sd = Math.sqrt(A.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1)), x1 = median(x.slice(0, h)), x2 = median(x.slice(n - h)), y1 = median(A.slice(0, h)), y2 = median(A.slice(n - h)), b = (y2 - y1) / (x2 - x1), at = q => y1 + b * (q - x1);
    const above = B.filter((v, i) => { const q = xB ? xB[i] : n + 1 + i; return v > m + .25 * sd && v > at(q) + .25 * sd; }).length; let need = 0; while (binomTail(B.length, need) >= .05) need++;
    return { above, n: B.length, need, met: above >= need, mean: m, sd, slope: b };
  }
  function phaseStats(v, xs) { if (!v.length) return null; const m = median(v), band = Math.abs(m) * .25; return { n: v.length, mean: mean(v), median: m, min: Math.min(...v), max: Math.max(...v), slope: slope(xs || v.map((_, i) => i), v), stable: v.filter(q => Math.abs(q - m) <= band + 1e-9).length / v.length }; }
  const immediacy = (A, B) => (A.length >= 3 && B.length >= 3 ? mean(B.slice(0, 3)) - mean(A.slice(-3)) : null);
  /* things a supervisor should look at. Returns codes with numbers; the wording lives in i18n.js */
  function flags(proto, sessions, today, places) {
    const L = sessions.filter(s => !s.stopped && !s.excluded), out = [], day = d => Math.round((Date.parse(today) - Date.parse(d)) / 864e5), last = sessions[sessions.length - 1]; if (!last) return [{ k: 'none' }];
    const T = L.filter(s => s.phase === 'training'), A = L.filter(s => s.phase === 'baseline'), fin = finalOf(proto); if (day(last.date) > 14 && !L.some(s => s.phase === 'maintenance')) out.push({ k: 'gap', n: day(last.date) });
    if (!T.length && A.length >= 3) { const a = A.slice(-3).map(s => s.pct); if (a[2] - a[0] >= 20 && a[1] >= a[0] && a[2] >= a[1]) out.push({ k: 'rising' }); }
    if (T.length && !L.some(s => s.phase === 'generalization' || s.phase === 'maintenance')) { let n = 0; for (let i = T.length - 1; i >= 0 && T[i].step === T[T.length - 1].step; i--) n++; if (n >= 5 && T[T.length - 1].step !== fin) out.push({ k: 'stuck', n }); }
    if (sessions.slice(-5).filter(s => s.stopped).length >= 2) out.push({ k: 'stops', n: sessions.slice(-5).filter(s => s.stopped).length });
    const ti = L.filter(s => s.obs).map(s => integrity(s.obs).pct).filter(v => v != null), ag = L.filter(s => s.obs).map(s => ioa(s.rec, s.obs).pct); if (L.length >= 5 && !L.some(s => s.obs)) out.push({ k: 'noobs' }); if (ti.length && mean(ti) < 80) out.push({ k: 'ti', n: Math.round(mean(ti)) }); if (ag.length && mean(ag) < 80) out.push({ k: 'ioa', n: Math.round(mean(ag)) });
    if (places && places.length > 1 && places.every(p => p.n >= 5)) { const r = places.map(p => p.ok / p.n * 100), d = Math.max(...r) - Math.min(...r); if (d >= 40) out.push({ k: 'place', n: places[r.indexOf(Math.min(...r))].place }); }
    return out;
  }
  /* sessions typed from paper: "2026-10-03, baseline, , 40" one per line; the third field is the step id */
  function parsePaper(proto, text) {
    const rows = [], bad = [], ph = ['baseline', 'training', 'generalization', 'maintenance']; String(text).split(/\n/).forEach((l, i) => { if (!l.trim()) return; const f = l.split(/[,;\t]/).map(x => x.trim()), pct = Number(String(f[3]).replace('%', '')), okd = /^\d{4}-\d{2}-\d{2}$/.test(f[0]) && !isNaN(Date.parse(f[0])); if (f.length !== 4 || !okd || !ph.includes(f[1]) || f[3] === '' || !(pct >= 0 && pct <= 100) || (f[1] === 'training') !== proto.steps.some(s => s.id === f[2])) { bad.push(i + 1); return; } rows.push({ date: f[0], phase: f[1], step: f[2] || null, pct }); }); return { rows, bad };
  }
  /* quick card check: three probes per card, five cards in play at a time, never the same card twice running.
     When unknown cards are not needed, a card is dropped after its first miss. */
  function nextProbe(ids, marks, needUnknown, last) {
    const m = id => marks[id] || [], n = id => m(id).filter(v => v != null).length, open = ids.filter(id => n(id) < 3 && !(m(id).includes(0) && (!needUnknown || m(id).includes(1)))), block = open.slice(0, 5), c = block.filter(id => id !== last); if (!block.length) return null; const pool = c.length ? c : block, low = Math.min(...pool.map(n)); return pool.find(id => n(id) === low);
  }
  const VERSION = '0.13.0';

  const E = { VERSION, redraw, lots, nextProbe, median, slope, cdc, phaseStats, immediacy, flags, parsePaper, binomTail, itemStats, suggestTier, effect, unprompted, kappa, designCheck, criterionOdds, stream, measure, canon, sha256, mean, def, finalOf, validate, plan, rng, shuffle, score, nextStep, suggest, audit, consequence, ioa, integrity, run };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.Engine = E;
})(typeof self !== 'undefined' ? self : this);
