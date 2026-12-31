{
'use strict';
const E = window.Engine, D = window.Data, I = window.I18N, R = window.Protocols, KEY = 'sirasende.v2', OLD = 'sirasende.v1';
const $ = s => document.querySelector(s), main = $('#main'), dlg = $('#dlg'), PHASES = ['baseline', 'training', 'generalization', 'maintenance'], TONES = ['sage', 'sky', 'sand', 'lilac'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ymd = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), today = () => ymd(new Date());
const fill = (s, v) => s.replace(/\{(\w)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
const t = (k, v) => fill((I.M[k] || [k])[I.LANGS.indexOf(S.ui)] || k, v);
/* some texts name the published 5-second window; a protocol may use another */
const tw = (k, sec, v) => fill(((I.M[k] || [k])[I.LANGS.indexOf(S.ui)] || k).replace('5', sec), v);
const pc = n => (n == null ? '–' : new Intl.NumberFormat(S.ui, { style: 'percent', maximumFractionDigits: 0 }).format(n / 100));
const n2 = n => (n == null ? '–' : new Intl.NumberFormat(S.ui, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n));
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }, dstr = d => d.toLocaleDateString(S.ui, { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- state ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const learner = (code, proto, lang, demo) => ({ id: 'L' + uid(), code, proto, lang, demo: !!demo, marks: demo ? Object.fromEntries(D.LIB.map(c => [c.id, c.id[0] === 'k' ? [1, 1, 1] : [0, 0, 0]])) : {}, own: [], sessions: [] });
const study0 = () => ({ name: '', run: 4, share: 30, stagger: false, words: {}, reviewed: {}, reg: null });
function fresh() {
  const g = (navigator.language || 'en').slice(0, 2), ui = I.LANGS.includes(g) ? g : 'en', s = I.M.sample[I.LANGS.indexOf(ui)];
  const a = learner(s + ' 1', 'rt', ui, true), b = learner(s + ' 2', 'mfi', ui, true); return { v: 2, ui, simple: false, backed: 0, learners: [a, b], cur: a.id, draft: null, study: study0(), log: [], rounds: {}, protos: [] };
}
const valid = o => o && o.v === 2 && I.LANGS.includes(o.ui) && (o.protos == null || (Array.isArray(o.protos) && o.protos.every(p => p && p.schema === 1 && typeof p.id === 'string' && !E.validate(p).includes('file')))) && Array.isArray(o.learners) && o.learners.length && o.learners.every(l => l && l.id && (R.BUILTIN[l.proto] || (o.protos || []).some(p => p.id === l.proto)) && I.LANGS.includes(l.lang) && l.marks && Array.isArray(l.own) && Array.isArray(l.sessions));
function migrate(o) { /* version 0.1 kept the cards inside each learner */
  if (!o || !Array.isArray(o.learners) || !o.learners.length) return null; const n = fresh(), has = new Set(D.LIB.map(c => c.id));
  n.ui = o.ui === 'en' ? 'en' : 'tr'; n.study.run = (o.run && o.run.rt) || 4; n.cur = o.cur;
  n.learners = o.learners.map(l => ({ id: l.id, code: l.code, proto: l.proto, lang: l.lang, demo: !!l.demo, sessions: l.sessions, marks: Object.fromEntries(l.cards.map(c => [c.id, c.probes])), own: l.cards.filter(c => !has.has(c.id)).map(c => ({ id: c.id, pic: c.pic, img: c.img, own: { n: c[l.lang] || c.tr } })) }));
  return n;
}
let S = null, saveOk = true; try { S = JSON.parse(localStorage.getItem(KEY)); if (!valid(S)) S = migrate(JSON.parse(localStorage.getItem(OLD))); } catch (e) { S = null; }
const complete = s => { const n = { ...fresh(), ...s }; n.study = { ...study0(), ...n.study }; if (!n.learners.some(l => l.id === n.cur)) n.cur = n.learners[0].id; return n; };
if (!valid(S)) S = fresh(); S = complete(S);
const log = (k, x) => S.log.push({ at: new Date().toISOString(), k, x: x || '' });
function save() { if (S.study.reg) { const f = plan(); if (f !== S.study.reg.last) { log('amended', f.slice(0, 12)); S.study.reg.last = f; } } try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; } }
const cur = () => S.learners.find(l => l.id === S.cur) || S.learners[0];

/* ---------- protocols ---------- */
const P = id => R.BUILTIN[id] || S.protos.find(p => p.id === id), allP = () => [...Object.values(R.BUILTIN), ...S.protos], okP = () => allP().filter(p => !E.validate(p).length);
const txt = (v, sec) => (v && v.k ? tw(v.k, sec || 5) : String(v ?? '')), txtEn = v => (v && v.k ? (I.M[v.k] || [v.k])[0] : String(v ?? ''));
const pN = id => txt(P(id).name), pfp = p => E.sha256(E.canon(p));
const opt = id => (id === 'rt' ? { masteryRun: S.study.run } : {});
const live = l => l.sessions.filter(s => !s.stopped && !s.excluded), tiers = p => S.learners.filter(l => l.proto === p && !l.demo);
const plan = () => { const ls = S.learners.filter(l => !l.demo), ids = [...new Set(ls.map(l => l.proto))].sort(); return E.sha256(E.canon({ engine: E.VERSION, protocols: ids.map(P), run: S.study.run, share: S.study.share, stagger: S.study.stagger, name: S.study.name, order: ls.map(l => [l.code, l.proto, l.lang]), words: S.study.words, reviewed: S.study.reviewed })); };
function sug(l, extra) { const p = P(l.proto), ts = tiers(l.proto), i = ts.indexOf(l), all = [...live(l), ...(extra ? [extra] : [])]; if (i < 0) return E.suggest(p, all, opt(l.proto)); return E.suggestTier(p, ts.map((x, j) => (j === i ? all : live(x))), i, opt(l.proto), S.study.stagger); }

/* ---------- words ---------- */
const words = (g, p) => { const o = (p && p.lines) || {}, b = o[g] || o.en || Object.values(o)[0] || {}; return { ...b, ...(!p || (p.builtin && !p.example) ? S.study.words[g] || {} : {}) }; };
const reviewed = l => (l.lang === 'en' && P(l.proto).builtin && !P(l.proto).example && !S.study.words.en) || !!S.study.reviewed[l.lang];
const cardsOf = l => [...D.LIB, ...l.own], card = (l, id) => cardsOf(l).find(c => c.id === id) || D.LEGACY.find(c => c.id === id) || { pic: '?', own: { n: '?' } };
const W = (l, id) => { const o = l.names && l.names[id], w = o ? { n: o.n, a: o.a || o.n, word: o.n, pl: false } : D.word(card(l, id), l.lang); return { ...w, w: w.word }; }, nm = (l, id) => W(l, id).word;
const pic = c => (c.img ? `<img alt="" ${c.own ? '' : 'class="lib"'} src="${esc(c.img)}">` : esc(c.pic));
const line = (l, p, key, id) => { const w = words(l.lang, p), c = W(l, id); return fill((key === 'info' && c.pl && w.infoPl) || w[key] || '…', c); };
const mark = (l, id) => l.marks[id] || [null, null, null], status = (l, id) => { const m = mark(l, id); return m.some(v => v == null) ? 'open' : m.every(v => v) ? 'known' : m.some(v => v) ? 'mixed' : 'unknown'; };
const phN = p => t('ph.' + p), stN = (p, s) => { const x = p.steps.find(y => y.id === s); return x ? txt(x.name) : s; }, head = (p, g) => phN(g.phase) + (g.step ? '. ' + stN(p, g.step) : '');
function why(p, g) {
  let v = { n: g.left }; if (g.why === 'maintenance') { const a = dt(g.after || today()), f = n => { const d = new Date(a); d.setDate(d.getDate() + n); return dstr(d); }; v = { d: g.days[0] === g.days[1] ? f(g.days[0]) : f(g.days[0]) + ' – ' + f(g.days[1]) }; }
  let s = t('w.' + g.why, v); if (g.why === 'fade') s = s.replace(/%100|100(\s?)%/, (m, sp) => (m[0] === '%' ? '%' + p.rules.fadeAt : p.rules.fadeAt + (sp || '') + '%')); if (g.why === 'intensify') s = p.rules.dropRun === 2 && p.rules.dropAt === 40 ? s : `${t('ed.drop')} ${pc(p.rules.dropAt)}, ${t('ed.dropRun')}: ${p.rules.dropRun}.`; return s;
}
function script(l, p, s, x) {
  const ty = p.types[x.type], tr = s.phase === 'training', st = tr && p.steps.find(y => y.id === s.step), keys = ty.say || (st || p.probe).say, T = Math.max(0, x.target), n = x.cards.length, model = ty.target === 'known' && n > 1 ? (T + 1) % n : T, w = words(l.lang, p), sec = p.window;
  const say = keys.map(k => line(l, p, k, x.cards[k === 'full' || k === 'part' ? model : T])), tip = [];
  if (ty.note) tip.push(txt(ty.note, sec)); const point = st && st.point && !ty.say;
  if (ty.target === 'unknown') tip.push(keys.includes('ask') ? t('t.d0', { n: T + 1, x: nm(l, x.cards[T]), q: w.ask }) : tw('t.eo', sec, { n: T + 1, x: nm(l, x.cards[T]) }));
  if (point) tip.push(tw('t.point', sec, { n: model + 1, x: nm(l, x.cards[model]) })); else if (!ty.note && ty.target !== 'unknown') tip.push(tw(tr && keys.includes('q') ? 't.nopoint' : 't.wait', sec));
  return { say, tip: tip.join(' '), model };
}
const resps = (p, type) => p.responses[type].map(r => [r.id, txt(r.name, p.window)]);
const act = (l, p, k, x, model) => { const w = words(l.lang, p), T = Math.max(0, x.target); return t('a.' + k, { p: w.praise, q: w.ask, i: line(l, p, 'info', x.cards[T]), f: line(l, p, 'full', x.cards[model ?? T]).replace(/^[^:,]*[:,]\s*/, '').replace(/^[“„«"\s]+|[”“»"\s]+$/g, '') }); };

/* ---------- pieces ---------- */
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg>';
const FACE = k => art({ y: 'avgood', m: 'avsoso', n: 'avbad' }[k], 'face');
const canTalk = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
function talk(text, g) { if (!canTalk()) return false; const vs = speechSynthesis.getVoices(), v = vs.find(x => x.lang.toLowerCase().startsWith(g)); if (vs.length && !v) return false; const u = new SpeechSynthesisUtterance(text); u.lang = g; if (v) u.voice = v; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }
const AV = ['pine', 'sky', 'coral', 'honey', 'lilac', 'plum'], art = (n, c) => `<img class="${c || 'art'}" alt="" src="ui/${n}.webp">`, avOf = l => 'av' + (l.av || AV[Math.max(0, S.learners.indexOf(l)) % AV.length]);
/* 0 calm, 1 soft, 2 lively. New learners start calm; the child chooses after hearing the sounds */
const lvl = l => ({ calm: 0, soft: 1, live: 2 }[l.fx || (l.demo ? 'soft' : 'calm')] || 0), vol = l => (l.vol == null ? 50 : l.vol) / 100, snd = (l, n) => { if (lvl(l)) FX.play(n, vol(l), { win: l.win === 4 ? 0 : l.win, voice: l.win === 4 && l.clip }); };
let fxKey = '';
function react() { /* runs after a session screen is drawn; each moment reacts once */
  const d = S.draft, l = d && S.learners.find(q => q.id === d.lid); if (!l) return; const p = P(l.proto), n = d.plan.length, r = d.rec[d.i], st = d.i >= n ? 'end' : p.warmup && d.warm == null ? 'warm' : r ? 'now' : d.said ? 'child' : 'speak', key = d.start + d.i + st; if (fxKey === key) { main.querySelectorAll('canvas[data-act]').forEach(c => FX.act(c, c.dataset.act, 0)); return; } fxKey = key; if (!lvl(l)) return;
  const c = main.querySelector('canvas[data-act]'), k = c && c.dataset.act; if (st === 'speak') { d.plan[d.i].cards.forEach((_, i) => setTimeout(() => { if (fxKey === key) snd(l, 'card'); }, 60 + i * 130)); FX.act(c, k, 3); }
  if (st === 'child') FX.act(c, k, 1, 7); if (st === 'warm') FX.act(c, k, 3); if (st === 'now' && k === 'cheer') { snd(l, 'win'); FX.act(c, k, 2, 10); if (lvl(l) === 2) FX.paper(main.querySelector('.run')); } if (st === 'end') { snd(l, 'end'); FX.act(c, k, 2, 10); if (lvl(l) === 2) FX.paper(main.querySelector('.run')); }
}
const fxBox = l => `<div class="item fxb"><h2>${t('fx.t')}</h2><div class="fx3">${[['calm', 'calm'], ['soft', 'answer'], ['live', 'cheer']].map(([k, im]) => `<button data-a="fx" data-v="${k}" aria-pressed="${lvl(l) === { calm: 0, soft: 1, live: 2 }[k]}">${art(im)}<b>${t('fx.' + k)}</b><small>${t('fx.' + k + 'D')}</small></button>`).join('')}</div>${lvl(l) ? `<div class="form" style="margin-top:14px">${sel('win', [0, 1, 2, 3, ...(l.clip ? [4] : [])].map(i => [i, t(`fx.w${i}`)]), l.win || 0, t('fx.win'))}<label class="f">${t('fx.vol')}<input type="range" id="vol" min="10" max="100" step="10" value="${l.vol == null ? 50 : l.vol}"></label><div class="row">${btn('try', t('listen'))}${FX.canRecord() ? btn('voc', t(FX.recording() ? 'fx.stop' : 'fx.rec'), 'plain') : ''}</div></div>` : ''}<p class="s" style="margin:12px 0 0">${t('fx.n')}</p></div>`;
const turn = who => `<div class="turn ${who}" role="status">${art(who === 'adult' ? 'avadult' : 'avpine', 'face')}<b>${t('turn.' + who)}</b></div>`;
const board = (l, ids, extra, tap) => `<section class="board${ids.length > 3 ? ' c4' : ''}" data-tone="${l.tone || 'sage'}"><div class="cards${ids.length > 3 ? ' c4' : ''}">${ids.map((c, i) => (tap ? `<button class="pic" data-a="kid" data-v="${i}" aria-label="${esc(nm(l, c))}">${pic(card(l, c))}</button>` : `<div class="pic" role="img" aria-label="${esc(nm(l, c))}">${pic(card(l, c))}</div>`)).join('')}</div>${extra || ''}</section>`;
const btn = (a, label, c, v) => `<button class="btn ${c || ''}" data-a="${a}"${v != null ? ` data-v="${esc(v)}"` : ''}>${label}</button>`;
const answers = (a, list, on) => list.map(([k, n]) => `<button class="ans" data-a="${a}" data-v="${esc(k)}"${on !== undefined ? ` aria-pressed="${on === k}"` : ''}${on === k ? ' style="border-color:var(--act);background:var(--now)"' : ''}>${esc(n)}</button>`).join('');
const choices = (a, list, on) => `<div class="form" style="gap:8px">${answers(a, list, on)}</div>`;
const sel = (id, list, v, label, at) => `<label class="f">${label}<select id="${id}"${at || ''}>${list.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const sw = (id, label, on, sub, at) => `<label><span class="grow">${label}${sub ? `<br><small>${sub}</small>` : ''}</span><input type="checkbox" class="sw" role="switch" id="${id}"${at || ''}${on ? ' checked' : ''}></label>`;
const whoSel = () => `<div class="nar form">${sel('who', S.learners.map(x => [x.id, `${x.code}: ${pN(x.proto)}`]), cur().id, t('who'))}</div>`;

/* ---------- today: choose and start ---------- */
function pools(l, phase) {
  const p = P(l.proto), all = cardsOf(l).map(c => c.id), k = all.filter(c => status(l, c) === 'known'), u = all.filter(c => status(l, c) === 'unknown'), late = phase === 'generalization' || phase === 'maintenance';
  const mk = Math.max(...p.session.trials.map(x => p.types[x.type].known)), mu = Math.max(...p.session.trials.map(x => p.types[x.type].unknown)), nu = Math.min(10, p.session.trials.reduce((a, x) => a + x.n * p.types[x.type].unknown, 0));
  if (mu) { const i = phase === 'generalization' ? 10 : phase === 'maintenance' ? 20 : 0; return { known: k.slice(0, 30), unknown: u.slice(i, i + 10), short: k.length < mk || u.length < i + Math.max(mu, nu) }; }
  return { known: late && k.length >= 20 + mk ? k.slice(20) : k.slice(0, 20), unknown: [], short: k.length < mk };
}
let setup = null, raf = 0, t0 = 0;
function vToday() {
  const l = cur(), p = P(l.proto), g = sug(l), id = l.id + l.sessions.length + g.phase + g.step; if (!setup || setup.id !== id) setup = { id, phase: g.phase, step: g.step || p.steps[0].id, reason: '', ok: false };
  const u = setup, dev = u.phase !== g.phase || (u.phase === 'training' && !!g.step && u.step !== g.step), po = pools(l, u.phase), ty = p.types[p.session.trials[0].type], ex = [...po.known.slice(0, ty.known), ...po.unknown.slice(0, ty.unknown)], n = p.session.trials.reduce((a, x) => a + x.n, 0), open = S.draft && S.draft.lid;
  const real = S.learners.filter(x => !x.demo).reduce((q, x) => q + x.sessions.length, 0), lone = real - (S.backed || 0);
  return `<section class="board home3" data-tone="${l.tone || 'sage'}"><button data-a="poke" tabindex="-1" aria-hidden="true">${art('duo', 'hero3')}</button></section>` + `<div class="wrap"><h1>${t('hm.title')}</h1>${l.reviews && l.reviews.length && !l.guest ? `<div class="spec">${art('avadult', 'face')}<div class="grow"><b>${t('rv.from')}</b>${PRO.revs({ reviews: l.reviews.slice(-1) })}</div></div>` : ''}${lone >= 5 ? `<div class="warn"><span>${t('bk.t', { n: lone })}</span>${btn('exp', t('rc.backup'))}</div>` : ''}${open ? `<p><a class="btn go" href="#session">${t('hm.resume')}</a></p>` : ''}
  <div class="two w" style="margin-top:18px"><div><p style="margin-bottom:2px"><b>${t('next')}:</b> ${head(p, g)}</p><p class="s">${why(p, g)}</p>
  <div class="list">${sw('assent', t('assent'), u.ok)}</div>${dev ? `<p class="note">${t('differs')}</p><label class="f" style="margin-bottom:14px">${t('reason')}<input class="in" id="rs" value="${esc(u.reason)}"></label>` : ''}
  <button class="btn go big" data-a="start" ${po.short || !u.ok || open || (dev && !u.reason.trim()) ? 'disabled' : ''}>${t('begin')}</button><p class="s" style="margin-top:8px">${t('trials', { n })}</p>
  ${po.short ? `<p class="bad">${t('fewCards')} <a href="#home-cards">${t('s.cards')}</a></p>` : ''}${reviewed(l) ? '' : `<p class="note">${t('draftWords')}</p>`}${p.example ? `<p class="note">${t('ed.exN')}</p>` : ''}${saveOk ? '' : `<p class="bad">${t('noSave')}</p>`}</div>
  <div class="form">${sel('who', S.learners.map(x => [x.id, `${x.code}: ${pN(x.proto)}`]), l.id, t('who'))}<div class="f"><span>${t('tone')}</span><div class="tones">${TONES.map(c => `<button data-a="tone" data-v="${c}" aria-pressed="${(l.tone || 'sage') === c}"><i data-tone="${c}"></i>${t('tone.' + c)}</button>`).join('')}</div></div>
  ${sel('mode', ['speech', 'other', 'buttons'].map(m => [m, t('mode.' + m)]), l.mode || 'speech', t('mode'))}${l.mode === 'buttons' ? `<div class="list" style="margin:0">${sw('voice', t('voice'), l.voice, t('voiceN'))}</div>` : ''}<label class="f">${t('likes')}<input class="in" id="likes" maxlength="120" placeholder="${t('likesN')}" value="${esc(l.likes || '')}"></label>${fxBox(l)}
  ${sel('ph', PHASES.map(x => [x, phN(x)]), u.phase, t('phase'))}${u.phase === 'training' ? sel('st', p.steps.map(x => [x.id, txt(x.name)]), u.step, t('step')) : ''}</div></div>
  <h2 style="margin-top:34px">${t('hm.how')}</h2><div class="steps3">${[[1, 'hm.1t', 'hm.1d'], [2, 'hm.2t', 'hm.2d'], [3, 'hm.3t', 'hm.3d']].map(([f, a, b]) => `<div>${art(['', 'step1', 'step2', 'cheer'][f], 'scene')}<h3>${t(a)}</h3><p>${t(b)}</p></div>`).join('')}</div><div class="list" style="margin-top:26px">${sw('simple', t('simple'), S.simple)}</div></div>`;
}
function begin(l) {
  const u = setup, p = P(l.proto), g = sug(l), po = pools(l, u.phase), seed = Math.floor(Math.random() * 2 ** 31), seen = {}, tr = u.phase === 'training';
  l.sessions.filter(s => s.phase === u.phase).forEach(s => s.plan.forEach(x => { if (p.types[x.type] && p.types[x.type].target === 'unknown') seen[x.cards[x.target]] = (seen[x.cards[x.target]] || 0) + 1; }));
  const dev = g.phase !== u.phase || (tr && g.step !== u.step);
  S.draft = { lid: l.id, phase: u.phase, step: tr ? u.step : null, seed, plan: E.plan(p, po, seed, seen), rec: [], i: 0, said: false, warm: p.warmup ? null : undefined, mode: l.mode || 'speech', fx: ['calm', 'soft', 'live'][lvl(l)], start: new Date().toISOString(), lang: l.lang, fp: plan(), pfp: pfp(p), dev: dev ? { phase: g.phase, step: g.step, reason: u.reason.trim() } : null };
}

/* ---------- session: one thing at a time ---------- */
function vWarm(l, p) { return `<div class="run end warmup"><section class="board" data-tone="${l.tone || 'sage'}" >${lvl(l) ? FX.canvas('hello', 'hero3') : art('warm', 'hero3')}</section><div class="mid" style="margin-top:10px"><h1>${t('warm.t')}</h1><p>${t('warm.d', { n: p.warmup })}</p></div><div class="foot">${btn('warm', t('warm.go'), 'go big', 1)}<div class="row">${btn('warm', t('warm.skip'), 'plain', 0)}${btn('discard', t('cancel'), 'plain')}</div></div></div>`; }
function vSession() {
  const d = S.draft, l = d && S.learners.find(x => x.id === d.lid); if (!l) { location.hash = '#home'; return ''; } const p = P(l.proto), n = d.plan.length; if (d.i >= n) return vEnd(l, p, d); if (p.warmup && d.warm == null) return vWarm(l, p, d);
  const x = d.plan[d.i], r = d.rec[d.i], sc = script(l, p, d, x), top = `<div class="rtop" data-tone="${l.tone || 'sage'}">${d.i || r || d.said || d.warm != null ? btn('undo', t('undo')) : `<span style="width:64px"></span>`}<div class="dots" role="img" aria-label="${t('trial', { i: d.i + 1, n })}">${n <= 12 ? d.plan.map((_, i) => `<i class="${i < d.i ? 'd' : i === d.i ? 'n' : ''}"></i>`).join('') : `<span>${t('trial', { i: d.i + 1, n })}</span>`}</div>${btn('more', t('more'))}</div>`;
  const rs = p.responses[x.type], live = d.mode === 'buttons' && d.said && !r, askR = rs.find(q => q.tap === 'ask'), kid = `${live && askR ? `<div class="talk"><button data-a="kid" data-v="ask">${l.voice ? SPK : ''}<span lang="${l.lang}">${esc(words(l.lang, p).ask)}</span></button></div>` : ''}<div class="kid">${t('left', { n: n - d.i })}</div>`, b = board(l, x.cards, kid, live && rs.some(q => q.tap === 'other')); let mid, foot;
  if (r) { const did = act(l, p, E.consequence(p, d.phase, d.step, x.type, r.resp), x, sc.model); mid = `${turn('adult')}<div class="nowb"><p class="say" lang="${S.ui}">${esc(did)}</p></div>${did.includes(words(l.lang, p).praise) ? (lvl(l) ? FX.canvas('cheer', 'pup') : art('cheer', 'pup')) : art('calm', 'pup')}`; foot = btn('done', d.i + 1 < n ? t('doneNext') : t('doneEnd'), 'go big'); }
  else if (!d.said) { mid = `${turn('adult')}${sc.say.map((s, i) => `<div class="sayrow"><p class="say" lang="${l.lang}">${esc(s)}</p>${canTalk() ? `<button class="spk" data-a="listen" data-v="${i}" aria-label="${t('listen')}: ${esc(s)}">${SPK}</button>` : ''}</div>`).join('')}<p>${esc(sc.tip)}</p>${lvl(l) ? FX.canvas('talk', 'pup') : art('speak', 'pup')}`; foot = btn('said', t('said'), 'go big'); }
  else { mid = `${turn('child')}<div class="time" role="timer"><i id="tb"></i></div>${live ? `<p class="s">${t('tapCard')}</p>` : ''}${lvl(l) ? FX.canvas('listen', 'pup') : art('answer', 'pup')}`; foot = `<b>${t('did')}</b>${resps(p, x.type).map(([k, q], j) => `<button class="ans" data-a="resp" data-v="${esc(k)}"${rs[j].waits ? ' data-wait disabled' : ''}>${esc(q)}</button>`).join('')}${p.mark && p.types[x.type].counted && x.cards.length > 1 ? `<div class="list" style="margin:0">${sw('km', t('alsoKnown'), false)}</div>` : ''}`; }
  return `<div class="run${lvl(l) && !d.said && !r ? ' deal' : ''}">${top}${b}<div class="mid">${mid}</div><div class="foot">${foot}</div></div>${btn('only', t('back'), 'show')}`;
}
const counts = (p, s, plan) => Object.entries(s.by || {}).map(([id, n]) => { let nm = id; Object.values(p.responses).forEach(rs => rs.forEach(r => { if (r.id === id) nm = nm === id ? txt(r.name, p.window) : nm; })); return [nm, n]; });
function vEnd(l, p, d) {
  const s = E.score(p, d.plan, d.rec), g = sug(l, { ...d, pct: s.pct, date: today() });
  return `<div class="run end"><section class="board" data-tone="${l.tone || 'sage'}" style="display:grid;justify-items:center;gap:4px;padding-block:14px">${lvl(l) ? FX.canvas('cheer', 'hero3') : art('cheer', 'hero3')}<b style="font-size:1.6rem">${t('allDone')}</b></section>
  <div class="mid" style="margin-top:10px"><div class="nowb" style="margin-bottom:16px"><b>${t('give')}${l.likes ? ': ' + esc(l.likes) : ''}</b></div><h1>${t('finished', { p: pc(s.pct) })}</h1><div class="list">${counts(p, s).map(([a, n]) => `<div><span>${esc(a)}</span><b>${n}</b></div>`).join('')}${s.off ? `<div><span>${esc(p.session.trials.filter(x => x.n && !p.types[x.type].counted).map(x => txt(p.types[x.type].name)).join(', '))}</span><b>${t('finished', { p: pc((s.off - s.offBad) / s.off * 100) })}</b></div>` : ''}</div>${l.proto === 'rt' && s.fn > s.pct ? `<p class="note">${t('frameLost')}</p>` : ''}<p><b>${t('next')}:</b> ${head(p, g)}<br><span class="s">${why(p, g)}</span></p><label class="f">${t('note')}<input class="in" id="note" maxlength="300" value="${esc(d.note || '')}"></label></div>
  <div class="foot">${btn('save', t('save'), 'go big')}<div class="row">${btn('undo', t('undo'), 'plain')}${btn('discard', t('discard'), 'plain del')}</div></div></div>`;
}
function finish(l, stopped) {
  const d = S.draft, p = P(l.proto), s = E.score(p, d.plan, d.rec); l.sessions.push({ at: Date.now(), date: today(), start: d.start, end: new Date().toISOString(), phase: d.phase, step: d.step, lang: d.lang, seed: d.seed, fp: d.fp, pfp: d.pfp, plan: d.plan, rec: d.rec, dev: d.dev, mode: d.mode, fx: d.fx, warm: d.warm, note: d.note || '', stopped: !!stopped, ...s });
  if (stopped) log('stopped', l.code); if (d.dev) log('departure', `${l.code}: ${d.dev.reason}`); S.draft = null;
}

/* ---------- practice: questions are made from the protocol file itself ---------- */
let reh = null, cho = null, lab = { on: 6, off: 14, w: 10, seed: 4 }; const pick = a => a[Math.floor(Math.random() * a.length)];
const demoFor = id => { const p = P(id), l = learner('', id, p.lines[S.ui] ? S.ui : Object.keys(p.lines)[0], true); l.tone = cur().tone; return l; };
function newQ(id) {
  const p = P(id), l = demoFor(id), pl = E.plan(p, pools(l, 'training'), Math.floor(Math.random() * 1e9)), x = pick(pl.filter(y => p.types[y.type].counted)), kinds = ['act']; if (p.steps.length > 1) kinds.push('level'); if (new Set(p.steps.map(s => s.say.join() + s.point)).size > 2) kinds.push('say');
  const kind = pick(kinds), base = { l, p, x };
  if (kind === 'level') {
    const s = pick(p.steps.slice(0, -1)), Q = p.rules, h = pick([[Q.fadeAt], [Math.max(0, Q.fadeAt - 20)], [100], ...(Q.dropAt != null ? [Array(Q.dropRun).fill(Q.dropAt), Array(Q.dropRun).fill(0), [Q.dropAt]] : [[0]])]), d = E.nextStep(p, h.map(q => ({ step: s.id, pct: q })), opt(id));
    return { ...base, phase: 'training', step: s.id, sit: t('q.latest', { x: h.map(pc).join(', ') }), ask: t('q.level'), right: d.step, opts: p.steps.map(q => [q.id, txt(q.name)]), note: why(p, d) };
  }
  if (kind === 'say') {
    const uniq = p.steps.filter((s, i) => p.steps.findIndex(q => q.say.join() + q.point === s.say.join() + s.point) === i), s = pick(uniq), show = q => { const c = script(l, p, { phase: 'training', step: q.id }, x); return c.say.join(' ') + (q.point ? ' (' + t('q.point', { n: c.model + 1 }) + ')' : ''); };
    return { ...base, phase: 'training', step: s.id, sit: txt(s.name), ask: t('q.do'), right: s.id, opts: uniq.map(q => [q.id, show(q)]), note: txt(s.name) };
  }
  const tr = Math.random() < .65, step = tr ? pick(p.steps).id : null, phase = tr ? 'training' : 'baseline', r = pick(p.responses[x.type]), right = E.consequence(p, phase, step, x.type, r.id), acts = [...new Set(Object.values(p.responses).flat().flatMap(q => Object.values(q.does)))]; acts.push(...R.ACTIONS.filter(a => !acts.includes(a) && ['remove', 'next', 'praise'].includes(a)).slice(0, Math.max(0, 3 - acts.length)));
  return { ...base, phase, step, sit: t('q.child', { x: txt(r.name, p.window) }), ask: t('q.do'), right, opts: acts.map(a => [a, act(l, p, a, x, script(l, p, { phase, step }, x).model)]), note: id === 'mfi' && I.M['n.' + right] ? t('n.' + right) : '' };
}
const newReh = p => ({ p, n: 0, ok: 0, q: newQ(p), a: null }), rnd = k => S.rounds[k] || (S.rounds[k] = []);
const past = k => (rnd(k).length ? `<p class="s">${t('q.past', { x: rnd(k).slice(-8).map(r => r.k).join(', ') })}</p>` : '');
const verdict = (ok, ans, note) => `<div class="nowb" role="status" style="margin-bottom:16px"><h2 class="${ok ? 'good' : 'bad'}">${t(ok ? 'q.right' : 'q.wrong')}</h2><p><b>${esc(ans)}</b></p>${note ? `<p>${esc(note)}</p>` : ''}</div>`;
function vRehearse() {
  if (!reh || !P(reh.p)) reh = newReh(E.validate(P(cur().proto)).length ? 'rt' : cur().proto); const { q, a, p } = reh, s = `<div class="nar form">${sel('rp', okP().map(x => [x.id, txt(x.name)]), p, t('protocol'))}</div>`;
  if (reh.n >= 10) return `${s}<h1>${t('q.score', { k: reh.ok })}</h1><p>${t(reh.ok >= 9 ? 'q.pass' : 'q.more')}</p>${past(p)}${btn('again', t('q.again'), 'go')}`;
  return `<h1>${t('s.rehearse')}</h1>${s}<div class="two"><div><div class="mini">${board(q.l, q.x.cards)}</div><p class="s">${t('q.of', { i: reh.n + 1 })}. ${head(q.p, q)}</p><p class="say">${esc(q.sit)}</p></div><div><h2>${q.ask}</h2>${a ? verdict(a === q.right, q.opts.find(o => o[0] === q.right)[1], q.note) + btn('rn', t('q.cont'), 'go big') : choices('ra', q.opts)}</div></div>`;
}
const TECH = ['ev', 'du', 'la', 'ir', 'pi', 'wi', 'mt'];
const newCho = () => ({ o: E.shuffle(TECH, Math.random), i: 0, ok: 0, a: null });
function vChoose() {
  if (!cho) cho = newCho(); if (cho.i >= 7) return `<h1>${cho.ok}/7</h1>${past('choose')}${btn('cagain', t('q.again'), 'go')}`;
  const k = cho.o[cho.i]; return `<h1>${t('c.title')}</h1><div class="two" style="margin-top:18px"><div><p class="s">${cho.i + 1}/7</p><p class="say" style="font-weight:600">${t('x.' + k)}</p></div><div>${cho.a ? verdict(cho.a === k, t('c.' + k), t('y.' + k)) + btn('cn', t('q.cont'), 'go') : choices('ca', TECH.map(x => [x, t('c.' + x)]))}</div></div>`;
}
function vMeasure() {
  const T = 600, m = E.measure(E.stream(lab.seed, T, lab.on, lab.off), T, lab.w), ev = E.stream(lab.seed, T, lab.on, lab.off), av = { pir: 0, wir: 0, mts: 0 };
  for (let s = 1; s <= 300; s++) { const q = E.measure(E.stream(s * 7919, T, lab.on, lab.off), T, lab.w); for (const k in av) av[k] += (q[k] - q.truth) / 3; }
  const line = (k, n, v, i) => `<div style="display:block"><div class="row" style="justify-content:space-between"><span>${n}</span><b class="n">${pc(v * 100)}</b></div><div class="meter ${i == null ? 't' : ''}"><i style="width:${v * 100}%"></i></div>${i == null ? '' : `<div class="cellsr" aria-hidden="true">${m.cells.map(c => `<i class="${c[i] ? 'o' : ''}"></i>`).join('')}</div><small>${t('m.avg')}: ${t('m.points', { n: (av[k] > 0 ? '+' : '') + new Intl.NumberFormat(S.ui, { maximumFractionDigits: 1 }).format(Math.round(av[k] * 10) / 10 || 0) })}</small>`}</div>`;
  const rg = (id, label, v, a, b) => `<label class="f"><span id="${id}n">${label}: ${t('m.sec', { n: v })}</span><input type="range" id="${id}" min="${a}" max="${b}" value="${v}"></label>`;
  return `<h1>${t('m.title')}</h1><p>${t('m.lead')}</p><div id="m1"><div class="band" role="img" aria-label="${t('m.true')} ${pc(m.truth * 100)}">${ev.map(e => `<i style="left:${e[0] / T * 100}%;width:${(e[1] - e[0]) / T * 100}%"></i>`).join('')}</div></div>
  <div class="two" style="margin-top:20px"><div class="list" id="m2">${line('t', t('m.true'), m.truth)}${line('pir', t('c.pi'), m.pir, 0)}${line('wir', t('c.wi'), m.wir, 1)}${line('mts', t('c.mt'), m.mts, 2)}</div><div class="sheet">${rg('lon', t('m.on'), lab.on, 1, 60)}${rg('loff', t('m.off'), lab.off, 1, 120)}${rg('lw', t('m.w'), lab.w, 5, 60)}${btn('lnew', t('m.new'))}</div></div>`;
}


/* ---------- results ---------- */
let gsrc = 'pub';
function rows(src) {
  if (src === 'pub') return D.published; const ls = S.learners.filter(l => l.proto === src && live(l).length), all = ls.flatMap(l => live(l).map(s => s.at)).sort((a, b) => a - b);
  return ls.map(l => ({ code: l.code, sessions: live(l).map(s => ({ ...s, x: all.indexOf(s.at) + 1 })) }));
}
const gp = () => P(gsrc === 'pub' ? 'rt' : gsrc), srcSel = () => { const used = [...new Set(S.learners.map(l => l.proto))]; if (gsrc !== 'pub' && !used.includes(gsrc)) gsrc = 'pub'; return `<div class="nar form">${sel('gs', [['pub', t('pub')], ...used.map(p => [p, pN(p)])], gsrc, t('data'))}</div>`; };
const none = () => `<p>${t('empty')} <a href="#home">${t('n.home')}</a></p>`;
function svgGraph(rs, Wd, p) {
  const H = 176, l = 40, r = 10, top = 34, ph = 106, mx = Math.max(10, ...rs.flatMap(q => q.sessions.map(s => s.x))) + 1, X = x => l + x / mx * (Wd - l - r), fin = E.finalOf(p), lvl = id => p.steps.length - 1 - p.steps.findIndex(s => s.id === id); let o = '';
  rs.forEach((q, ri) => {
    const y0 = ri * H + top, Y = v => y0 + ph - v * ph / 100, tr = q.sessions.filter(s => s.phase === 'training'), au = E.audit(p, tr, gsrc === 'pub' ? {} : opt(p.id)).deviations; let path = '', prev = null, lab0 = null;
    [0, 50, 100].forEach(v => { o += `<line x1="${l}" x2="${Wd - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="13">${v}</text>`; });
    o += `<text x="${l}" y="${y0 - 16}" font-size="15" font-weight="700">${esc(q.code)}</text>`;
    q.sessions.forEach(s => { if (prev && prev.phase !== s.phase) { const x = (X(prev.x) + X(s.x)) / 2; o += `<line x1="${x}" x2="${x}" y1="${y0 - 6}" y2="${y0 + ph}" stroke="var(--ink2)" stroke-dasharray="3 4"/>`; } path += (prev && prev.phase === s.phase ? 'L' : 'M') + X(s.x) + ' ' + Y(s.pct); prev = s; });
    o += `<path d="${path}" fill="none" stroke="var(--act)" stroke-width="1.8"/>`;
    q.sessions.forEach(s => {
      const x = X(s.x), y = Y(s.pct), pr = s.phase === 'training' && s.step !== fin, st = 'stroke="var(--act)" stroke-width="1.8"';
      if (au.some(a => tr[a.index] === s)) o += `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="var(--red)" stroke-width="2.6"/>`;
      o += s.phase === 'generalization' || s.phase === 'maintenance' ? `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="var(--paper)" ${st}/>` : `<circle cx="${x}" cy="${y}" r="4.6" fill="${pr ? 'var(--act)' : 'var(--paper)'}" ${st}/>`;
      if (pr && p.steps.length > 2 && s.step !== lab0) o += `<text x="${x}" y="${s.pct > 50 ? y - 12 : y + 21}" text-anchor="middle" font-size="13">${lvl(s.step)}</text>`; lab0 = s.step;
    });
  });
  const yb = (rs.length - 1) * H + top + ph + 32; for (let x = 0; x <= mx; x += mx > 60 ? 20 : mx > 25 ? 10 : 5) o += `<text x="${X(x)}" y="${yb}" text-anchor="middle" font-size="13">${x}</text>`;
  return `<svg class="g" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${yb + 8}" height="${yb + 8}" role="img" aria-label="${esc(rs.map(q => q.code + ': ' + q.sessions.map(s => s.pct).join(', ')).join('; '))}">${o}</svg>`;
}
const drawGraph = () => { const b = $('#g'); if (b && b.clientWidth) b.innerHTML = svgGraph(rows(gsrc), Math.max(620, b.clientWidth), gp()); };
function vGraph() {
  const sl = srcSel(), rs = rows(gsrc), pub = gsrc === 'pub', dev = pub ? rs.flatMap(q => { const tr = q.sessions.filter(s => s.phase === 'training'); return E.audit('rt', tr).deviations.map(d => [q.code, tr[d.index], d]); }) : [];
  return `<h1>${t(pub ? 'g.pub' : 'g.mine')}</h1>${sl}${rs.length ? `<div class="sheet"><div id="g" class="scroll" tabindex="0"></div></div><p class="s">${t('g.key')}</p>${btn('svg', t('copyGraph'))}` : none()}
  ${pub ? `<h2 style="margin-top:28px">${t('g.dev')}</h2><div class="scroll"><table><thead><tr><th>${t('s.today') && t('le.n', { n: '' }).replace(/[:\s]+$/, '')}</th><th>${t('g.rule')}</th><th>${t('g.given')}</th><th>${t('g.says')}</th></tr></thead><tbody>${dev.map(([c, s, d]) => `<tr><td>${c}, ${s.x}</td><td>${d.expected[1]}</td><td>${d.given[1]}</td><td>${t(s.note === 'error' ? 'g.err' : 'g.var')}</td></tr>`).join('')}</tbody></table></div><p class="s">${t('g.src')} <a href="https://doi.org/10.1002/bin.2069">doi:10.1002/bin.2069</a></p>` : ''}`;
}
function vAnalysis() {
  const sl = srcSel(), rs = rows(gsrc), pub = gsrc === 'pub', p = gp(), ef = rs.map(q => [q.code, E.effect(q.sessions.filter(s => s.phase === 'baseline').map(s => s.pct), q.sessions.filter(s => E.unprompted(p, s)).map(s => s.pct))]), chk = rs.length ? E.designCheck(rs, S.study.share / 100) : [];
  return `<h1>${t('an.title')}</h1><p>${t('an.lead')}</p>${sl}${!rs.length ? none() : `<div class="scroll"><table><thead><tr><th>${t('who')}</th><th>${t('an.A')}</th><th>${t('an.B')}</th><th>NAP</th><th>Tau</th><th>Tau-U</th><th>PND</th></tr></thead><tbody>${ef.map(([c, e]) => `<tr><td>${esc(c)}</td>${e ? `<td>${pc(e.mA)}</td><td>${pc(e.mB)}</td><td>${n2(e.nap)}</td><td>${n2(e.tau)}</td><td>${n2(e.tauU)}</td><td>${pc(e.pnd * 100)}</td>` : '<td>–</td>'.repeat(6)}</tr>`).join('')}</tbody></table></div><p class="s">${t('an.ceiling')}</p>
  <h2 style="margin-top:28px">${t('an.checks')}</h2><div class="list">${chk.map(c => { const na = pub && (c.id === 'share' || c.id === 'agree'); return `<div><span>${t('ck.' + c.id, { v: na ? '–' : c.id === 'agree' ? pc(c.v) : c.v, t: S.study.share })}</span><span class="tag ${na ? 's' : c.r === 'yes' ? 'good' : c.r === 'partly' ? 'note' : 'bad'}">${t(na ? 'nodata' : c.r)}</span></div>`; }).join('')}</div><p class="s">${t('an.note')}</p>${pub ? '' : btn('method', t('method'))}`}`;
}
let ob = null;
function vReliability() {
  const l = cur(), p = P(l.proto);
  if (ob && l.sessions[ob.si]) {
    const s = l.sessions[ob.si], x = s.plan[ob.i], o = ob.obs[ob.i] || (ob.obs[ob.i] = { resp: null, ti: [null, null, null, null] }), sc = script(l, p, s, x);
    return `<div class="two"><div><div class="mini">${board(l, x.cards)}</div><p class="s">${esc(l.code)}. ${head(p, s)}. ${t('trial', { i: ob.i + 1, n: s.rec.length })}</p><p><b>${t('expected')}:</b> ${sc.say.map(esc).join(' ')} ${esc(sc.tip)}</p><h2>${t('did')}</h2>${choices('or', resps(p, x.type), o.resp)}${p.mark && p.types[x.type].counted ? `<div class="list">${sw('okm', t('alsoKnown'), o.knownMfi)}</div>` : ''}</div>
    <div><h2>${t('rl.impl')}</h2>${[1, 2, 3, 4].map(k => `<div style="margin-bottom:16px"><p style="margin-bottom:6px">${t('rl.' + k)}</p><div class="chips">${[['1', 'rl.y'], ['0', 'rl.n'], ['x', 'rl.x']].map(([v, n]) => `<button class="chip" data-a="ti" data-k="${k - 1}" data-v="${v}" aria-pressed="${String(o.ti[k - 1]) === v}">${t(n)}</button>`).join('')}</div></div>`).join('')}<button class="btn go big" data-a="on" ${o.resp && o.ti.every(v => v != null) ? '' : 'disabled'}>${t(ob.i + 1 < s.rec.length ? 'nextT' : 'finish')}</button>${btn('oq', t('cancel'), 'plain')}</div></div>`;
  }
  ob = null; const ss = l.sessions.map((s, i) => [s, i]).filter(([s]) => !s.stopped && !s.excluded), sc = ss.filter(([s]) => s.obs), k = E.kappa(sc.flatMap(([s]) => s.rec), sc.flatMap(([s]) => s.obs));
  return `<h1>${t('s.reliability')}</h1><p>${t('rl.lead')}</p>${whoSel()}${!ss.length ? none() : `<div class="row" style="margin-bottom:14px">${btn('draw', `${t('rl.pick')} (${pc(S.study.share)})`)}<span class="s">${t('rl.kappa')} ${n2(k)}, ${sc.length}/${ss.length}</span></div>
  <div class="list">${ss.map(([s, i]) => { const a = s.obs && E.ioa(s.rec, s.obs), q = s.obs && E.integrity(s.obs); return `<div><span class="grow"><b>${i + 1}.</b> ${head(p, s)}<br><small>${s.obs ? `${t('rl.agree')} ${pc(a.pct)}, ${t('rl.ti')} ${pc(q.pct)}` : s.picked ? t('rl.picked') : dstr(dt(s.date))}</small></span>${btn('ob', t(s.obs ? 'rl.redo' : 'rl.score'), s.picked && !s.obs ? 'go' : '', i)}</div>`; }).join('')}</div>`}`;
}

const vsec = r => (r.tapMs != null ? t('secT', { n: new Intl.NumberFormat(S.ui, { maximumFractionDigits: 1 }).format(r.tapMs / 1000) }) : r.sec != null ? t('sec', { n: new Intl.NumberFormat(S.ui).format(r.sec) }) : '');
function vSessions() {
  const l = cur(), p = P(l.proto); return `<h1>${t('s.sessions')}</h1>${whoSel()}${!l.sessions.length ? none() : l.sessions.map((s, i) => `<div class="item"><div class="row" style="justify-content:space-between"><span class="grow"><b>${i + 1}. ${head(p, s)}</b><br><small>${dstr(dt(s.date))}${s.stopped ? '. ' + t('stopped') : ''}</small></span><b>${pc(s.pct)}</b></div>${s.excluded ? `<p class="note" style="margin:8px 0 0">${t('ss.xd', { x: esc(s.excluded) })}</p>` : ''}${s.paper ? `<p class="s" style="margin:8px 0 0">${t('pp.tag')}</p>` : ''}${s.dev ? `<p class="note" style="margin:8px 0 0">${t('lg.departure')}: ${esc(s.dev.reason)}</p>` : ''}${s.note ? `<p style="margin:8px 0 0">${esc(s.note)}</p>` : ''}
  ${s.paper ? '' : `<details><summary>${t('ed.trials')}</summary><ol style="margin:0">${s.rec.map((r, k) => { const x = s.plan[k], q = (p.responses[x.type] || []).find(z => z.id === r.resp); return `<li>${x.cards.map((c, j) => (j === x.target ? `<b>${esc(nm(l, c))}</b>` : esc(nm(l, c)))).join(', ')}<br><small>${esc(q ? txt(q.name, p.window) : r.resp)}. ${vsec(r)}</small></li>`; }).join('')}</ol></details>`}${s.stopped ? '' : btn('exs', t(s.excluded ? 'ss.in' : 'ss.x'), 'plain', i)}</div>`).reverse().join('')}`;
}
function vItems() {
  const l = cur(), p = P(l.proto), x = E.itemStats(p, live(l)), bar = v => `<div class="meter t"><i style="width:${v}%"></i></div>`; return `<h1>${t('s.items')}</h1><p>${t('it.lead')}</p>${whoSel()}${!live(l).length ? none() : !x.cards.length ? `<p>${t('it.none')}</p>` : `<table><thead><tr><th>${t('s.cards')}</th><th>${t('it.shown')}</th><th>${t('it.ok')}</th><th>${t('it.named')}</th></tr></thead><tbody>${x.cards.map(c => `<tr><td><b lang="${l.lang}">${esc(nm(l, c.id))}</b>${c.last ? `<br><small class="good">${t('it.learned')}</small>` : ''}</td><td>${c.n}</td><td>${pc(c.ok / c.n * 100)}${bar(c.ok / c.n * 100)}</td><td>${c.named}</td></tr>`).join('')}</tbody></table>${x.places.length > 1 ? `<h2 style="margin-top:28px">${t('it.place')}</h2><p>${t('it.placeN')}</p><table><tbody>${x.places.map(c => `<tr><td style="width:3em"><b>${c.place}</b></td><td>${pc(c.ok / c.n * 100)} <small>(${c.ok}/${c.n})</small>${bar(c.ok / c.n * 100)}</td></tr>`).join('')}</tbody></table>` : ''}`}`;
}
const vw = { who: 'adult', a: [] };
function vViews() {
  const l = cur(), ad = vw.who === 'adult', qs = ad ? [1, 2, 3, 4, 5].map(i => 'vw.a' + i) : ['vw.c1', 'vw.c2'], full = qs.every((_, i) => vw.a[i] != null), old = l.views || [];
  return `<h1>${t('s.views')}</h1><p>${t('vw.lead')}</p>${whoSel()}<div class="chips" style="margin-bottom:20px">${['adult', 'child'].map(w => `<button class="chip" data-a="vwo" data-v="${w}" aria-pressed="${vw.who === w}">${t('vw.' + w)}</button>`).join('')}</div>${qs.map((q, i) => `<div class="item"><p><b>${t(q)}</b></p>${ad ? `<div class="chips">${[1, 2, 3, 4, 5].map(v => `<button class="chip" data-a="vwa" data-k="${i}" data-v="${v}" aria-pressed="${vw.a[i] === v}">${t('vw.' + v)}</button>`).join('')}</div>` : `<div class="faces">${['y', 'm', 'n'].map(v => `<button data-a="vwa" data-k="${i}" data-v="${v}" aria-pressed="${vw.a[i] === v}">${FACE(v)}<span>${t('vw.' + v)}</span></button>`).join('')}</div>`}</div>`).join('')}<button class="btn go big" data-a="vws" ${full ? '' : 'disabled'}>${t('save')}</button>
  ${old.length ? `<div class="list" style="margin-top:24px">${old.slice().reverse().map(o => `<div><span class="grow">${t('vw.' + o.who)}<br><small>${dstr(dt(o.date))}</small></span><b>${o.who === 'adult' ? n2(E.mean(o.a)) + ' / 5' : o.a.map(v => t('vw.' + v)).join(', ')}</b></div>`).join('')}</div>${btn('vwc', t('vw.csv'))}` : ''}`;
}
const csvViews = () => toCsv([['learner', 'sample_learner', 'date', 'respondent', 'completed_sessions', 'item', 'question_en', 'answer'], ...S.learners.flatMap(l => (l.views || []).flatMap(o => o.a.map((v, i) => { const k = 'vw.' + (o.who === 'adult' ? 'a' : 'c') + (i + 1); return [l.code, +l.demo, o.date, o.who, o.n, k.slice(3), I.M[k][0], o.who === 'adult' ? v : { y: 'good', m: 'so-so', n: 'not good' }[v]]; })))]);
function vTerms() { const g = [[phN('baseline'), 'gl.base'], [phN('generalization'), 'gl.gen'], [phN('maintenance'), 'gl.mnt'], [t('gl.prompt.t'), 'gl.prompt'], ['Mand', 'gl.mand'], ['Tact', 'gl.tact'], [t('gl.eo.t'), 'gl.eo'], [t('rl.agree'), 'gl.ioa'], [t('rl.ti'), 'gl.ti'], ['NAP', 'gl.nap']]; return `<h1>${t('s.terms')}</h1><dl class="nar">${g.map(([a, b]) => `<dt style="font-weight:700;margin-top:16px">${a}</dt><dd style="margin:2px 0 0">${t(b)}</dd>`).join('')}</dl>`; }

/* ---------- study ---------- */
function vPlan() {
  const u = S.study, any = S.learners.some(l => !l.demo && l.sessions.length), f = plan(), ls = S.learners.filter(l => !l.demo);
  return `<h1>${esc(u.name || t('n.study'))}</h1><div class="two" style="margin-top:14px"><div><div class="form"><label class="f">${t('pl.name')}<input class="in" id="pn" value="${esc(u.name)}" maxlength="120"></label>${sel('pr', [[3, 3], [4, 4]], u.run, `${t('pl.run')}: ${t('p.rt')}`)}${sel('ps', [20, 30, 50, 100].map(n => [n, pc(n)]), u.share, t('pl.share'))}</div><div class="list">${sw('stg', t('pl.stagger'), u.stagger, t('pl.staggerN'))}</div></div>
  <div><h2>${t('pl.order')}</h2><div class="list">${ls.length ? ls.map((l, i) => `<div><span>${i + 1}. ${esc(l.code)}</span><small style="text-align:end">${esc(pN(l.proto))}</small></div>`).join('') : `<a class="li" href="#home-learners">${t('le.new')}</a>`}</div>${ls.length > 1 ? (any ? `<p class="s">${t('pl.randNo')}</p>` : btn('rand', t('pl.rand'))) : ''}</div></div>
  <div class="sheet" style="margin-top:22px"><h2>${u.reg ? t('pl.on', { d: dstr(new Date(u.reg.at)) }) : t('pl.none')}</h2><p>${u.reg ? `<span class="${f === u.reg.fp ? 'good' : 'note'}">${t(f === u.reg.fp ? 'pl.same' : 'pl.changed')}</span>` : t('pl.regN')}</p><p><code>${u.reg ? u.reg.fp : f}</code></p>${u.reg ? '' : btn('reg', t('pl.reg'), 'go')}</div>`;
}
function vCriterion() {
  const o = (p, r) => E.criterionOdds(p, 5, 80, r, 20).pass * 100; return `<h1>${t('cr.title')}</h1><p>${t('cr.lead')}</p><p><b>${t('cr.take', { a: pc(o(.6, 3)), b: pc(o(.6, 4)) })}</b></p><div class="sheet"><table><thead><tr><th>${t('cr.p')}</th><th>${t('cr.n', { n: 3 })}</th><th>${t('cr.n', { n: 4 })}</th></tr></thead><tbody>${[.4, .5, .6, .7, .8, .9].map(p => `<tr><td>${pc(p * 100)}</td>${[3, 4].map(r => `<td>${pc(o(p, r))}<div class="meter t"><i style="width:${o(p, r)}%"></i></div></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="s">${t('cr.note')}</p>`;
}
let wl = null;
function vWording() {
  wl = wl || cur().lang; const w = { ...I.SCRIPT[wl], ...(S.study.words[wl] || {}) }; return `<h1>${t('s.wording')}</h1><p>${t('wd.lead')}</p><div class="nar"><div class="form">${sel('wl', I.LANGS.map((g, i) => [g, I.NAMES[i]]), wl, t('le.lang'))}</div><div class="list">${sw('wr', t('wd.rev'), !!S.study.reviewed[wl])}</div><div class="form">${['sd', 'ask', 'info', 'infoPl', 'praise', 'see', 'q', 'full', 'part'].map(k => `<label class="f">${t('wd.' + k)}<input class="in" lang="${wl}" id="w_${k}" data-w="${k}" value="${esc(w[k])}"></label>`).join('')}</div>${S.study.words[wl] ? btn('wreset', t('wd.reset')) : ''}</div>`;
}
function vRecords() {
  return `<h1>${t('s.records')}</h1><p>${t('rc.priv')}</p><div class="list">${[['csvt', 'rc.trials'], ['csvs', 'rc.sessions'], ['method', 'method'], ['rsc', 'rc.r'], ['exp', 'rc.backup'], ['imp', 'rc.restore']].map(([a, k]) => `<button class="li" data-a="${a}">${t(k)}</button>`).join('')}</div><h2>${t('rc.log')}</h2>${S.log.length ? `<div class="list">${S.log.slice().reverse().slice(0, 100).map(x => `<div><span class="grow">${t('lg.' + x.k)}${x.x ? `<br><small>${esc(x.x)}</small>` : ''}</span><small>${new Date(x.at).toLocaleString(S.ui, { dateStyle: 'medium', timeStyle: 'short' })}</small></div>`).join('')}</div>` : `<p>${t('rc.nolog')}</p>`}`;
}
const REFS = [['Koldas, Sahin & Lechago (2024). Teaching Turkish children to mand for information in the context of tact instruction.', '10.1002/bin.2046'], ['Koldas, Connolly, Sequeira Cesar de Oliveira, Trapp & Shillingsburg (2024). Teaching reciprocal tacting to children with autism.', '10.1002/bin.2069'], ['Özdemir, Sönmez & Koldas (2026). Assessing pre-service special education teachers’ skills in defining and recording target behaviors.', '10.1007/s10864-026-09626-x']];
const REFS2 = [['Fisher, Kelley & Lomas (2003). Visual aids and structured criteria for improving visual inspection and interpretation of single-case designs. JABA.', '10.1901/jaba.2003.36-387'], ['Sundberg, Loeb, Hale & Eigenheer (2002). Contriving establishing operations to teach mands for information.', '10.1007/BF03392968'], ['Powell, Martindale & Kulp (1975). An evaluation of time-sample measures of behavior.', '10.1901/jaba.1975.8-463'], ['Kratochwill et al. (2010). Single-case designs technical documentation. What Works Clearinghouse.', ''], ['Parker & Vannest (2009). Nonoverlap of all pairs (NAP). Behavior Therapy.', ''], ['Parker, Vannest, Davis & Sauber (2011). Combining nonoverlap and trend for single-case research: Tau-U. Behavior Therapy.', '']];
function vSources() { const li = a => a.map(([x, d]) => `<li>${x}${d ? ` <a href="https://doi.org/${d}">doi:${d}</a>` : ''}</li>`).join(''); return `<h1>${t('s.sources')}</h1><p>${t('so.status')}</p><div class="two" style="margin-top:20px"><div><ul>${li(REFS)}</ul><h2>${t('so.methods')}</h2><ul>${li(REFS2)}</ul></div><div><h2>${t('so.open')}</h2><ol>${[1, 2, 3, 4, 5, 6].map(i => `<li>${t('o.' + i)}</li>`).join('')}</ol></div></div>`; }


/* ---------- learners and cards ---------- */
function vLearners() {
  return `<h1>${t('n.people')}</h1><div class="list" style="margin-top:14px">${S.learners.map(l => `<div>${art(avOf(l), 'face')}<span class="grow"><b>${esc(l.code)}</b><br><small>${esc(pN(l.proto))}<br>${I.NAMES[I.LANGS.indexOf(l.lang)]}, ${t('le.n', { n: l.sessions.length })}<br>${t('next')}: ${head(P(l.proto), sug(l))}${l.demo ? '<br>' + t('le.demo') : ''}</small></span><span class="row" style="justify-content:flex-end">${l.id === cur().id ? `<b class="good">${t('le.sel')}</b>` : btn('pick', t('le.pick'), '', l.id)}${S.learners.length > 1 ? btn('del', t('le.del'), 'plain del', l.id) : ''}</span></div>`).join('')}</div>
  <h2>${t('le.new')}</h2><div class="nar form"><label class="f">${t('le.code')}<input class="in" id="nc" maxlength="20" autocomplete="off"></label>${sel('np', okP().map(p => [p.id, txt(p.name)]), 'rt', t('protocol'))}${sel('nl', I.LANGS.map((g, i) => [g, I.NAMES[i]]), S.ui, t('le.lang'))}<div>${btn('addl', t('le.add'), 'go')}</div></div>`;
}
function vCards() {
  const l = cur(), all = cardsOf(l), n = k => all.filter(c => status(l, c.id) === k).length, needU = P(l.proto).session.trials.some(x => P(l.proto).types[x.type].unknown);
  return `<h1>${t('ca.count', { k: n('known'), u: n('unknown') })}</h1><p>${t('ca.how')} ${t(needU ? 'ca.need.mfi' : 'ca.need.rt')}</p>${whoSel()}
  <div class="pg">${all.map(c => `<div class="pc"><div class="e" aria-hidden="true">${pic(c)}</div><b lang="${l.lang}">${esc(nm(l, c.id))}</b><small>${t('ca.' + status(l, c.id))}</small><div class="pr">${mark(l, c.id).map((v, k) => `<button data-a="pb" data-v="${esc(c.id)}" data-k="${k}" class="${v == null ? '' : v ? 'y' : 'x'}" aria-label="${esc(nm(l, c.id))}. ${t('probe', { i: k + 1, v: v == null ? '–' : v ? '✓' : '✗' })}">${v == null ? '' : v ? '✓' : '✗'}</button>`).join('')}</div>${btn('fw', t('fw.b'), 'plain', c.id)}</div>`).join('')}</div>${window.self === window.top ? `<p style="margin-top:20px">${btn('prt', t('print'))}</p>` : ''}
  <h2 style="margin-top:28px">${t('ca.add')}</h2><div class="nar form"><label class="f">${t('ca.name')}<input class="in" id="cn" lang="${l.lang}"></label><label class="f">${t('ca.see')}<input class="in" id="cs" lang="${l.lang}"></label><label class="f">${t('ca.photo')}<input type="file" id="cph" accept="image/png,image/jpeg,image/webp"></label><div>${btn('addc', t('ca.add'), 'go')}</div></div>`;
}

/* ---------- export ---------- */
function toCsv(rs) { const q = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s) && isNaN(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; return rs.map(r => r.map(q).join(',')).join('\n'); }
const real = () => { const r = S.learners.filter(l => !l.demo); return r.some(l => l.sessions.length) ? r : S.learners; };
const pcols = l => { const p = P(l.proto); return [l.code, +l.demo, l.proto, txtEn(p.name)]; };
function csvSessions() { const o = [['learner', 'sample_learner', 'protocol_id', 'protocol_name', 'language', 'session', 'date', 'start', 'end', 'phase', 'step', 'stopped', 'percent_correct', 'percent_with_partial', 'counted_trials', 'response_counts', 'incorrect_in_uncounted_trials', 'agreement_percent', 'integrity_percent', 'departure_reason', 'seed', 'protocol_fingerprint', 'plan_fingerprint', 'answer_mode', 'sound_and_movement', 'entered_from_paper', 'warmup_done', 'excluded_reason', 'note']]; real().forEach(l => l.sessions.forEach((s, i) => { const q = E.score(P(l.proto), s.plan, s.rec); o.push([...pcols(l), s.lang || l.lang, i + 1, s.date, s.start, s.end, s.phase, s.step, +!!s.stopped, s.pct, q.fn, q.n, Object.entries(q.by).map(e => e.join('=')).join('; '), q.offBad, s.obs ? E.ioa(s.rec, s.obs).pct : '', s.obs ? E.integrity(s.obs).pct : '', s.dev ? s.dev.reason : '', s.seed, s.pfp, s.fp, s.mode, s.fx, s.paper ? 1 : 0, s.warm == null ? '' : +s.warm, s.excluded, s.note]); })); return toCsv(o); }
function csvTrials() { const o = [['learner', 'sample_learner', 'protocol_id', 'protocol_name', 'session', 'phase', 'step', 'stopped', 'trial', 'trial_type', 'cards', 'target_position', 'response', 'asked_about_known_card', 'seconds_to_record', 'child_tap_ms', 'observer_response', 'ti_cards', 'ti_instruction', 'ti_prompt', 'ti_consequence']]; real().forEach(l => l.sessions.forEach((s, i) => s.rec.forEach((r, k) => { const x = s.plan[k], b = s.obs && s.obs[k]; o.push([...pcols(l), i + 1, s.phase, s.step, +!!s.stopped, k + 1, x.type, x.cards.map(c => D.word(card(l, c), 'en').word).join(' / '), x.target + 1, r.resp, +!!r.knownMfi, r.sec, r.tapMs, b ? b.resp : '', ...(b ? b.ti : ['', '', '', ''])]); }))); return toCsv(o); }
function methodText() {
  const u = S.study, out = [], join = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  [...new Set(S.learners.map(l => l.proto))].forEach(id => {
    const p = P(id), ls = tiers(id).filter(l => l.sessions.length); if (!ls.length) return; const Q = { ...p.rules, ...opt(id) }, H = p.phases, all = ls.flatMap(l => live(l)), sc = all.filter(s => s.obs), st = ls.flatMap(l => l.sessions).filter(s => s.stopped).length, dv = all.filter(s => s.dev).length, a = sc.map(s => E.ioa(s.rec, s.obs).pct), q = sc.map(s => E.integrity(s.obs).pct).filter(v => v != null), rg = v => `${Math.round(E.mean(v))}% (range ${Math.min(...v)}–${Math.max(...v)}%)`, k = E.kappa(sc.flatMap(s => s.rec), sc.flatMap(s => s.obs)), src = (p.source || []).map(x => x.text + (x.doi ? ` doi:${x.doi}` : '')).join('; '), days = H.maintDays[0] === H.maintDays[1] ? H.maintDays[0] : H.maintDays.join('–');
    out.push(`Protocol: ${txtEn(p.name)}${src ? `. ${p.based_on ? 'Adapted from' : 'Source'}: ${src.replace(/\.$/, '')}` : ''}. Protocol file fingerprint (SHA-256): ${pfp(p)}.
Participants with data: ${ls.length}. Sessions were run with Sira Sende ${E.VERSION}, which generated each trial sequence from a stored random seed, displayed the script and the ${p.window}-s response window, and determined the prompt step from the rules in the protocol file.
Each session had ${p.session.trials.reduce((n, x) => n + x.n, 0)} trials: ${join(p.session.trials.filter(x => x.n).map(x => { const y = p.types[x.type]; return `${x.n} of the kind "${txtEn(y.name)}" (${y.known} known and ${y.unknown} unknown cards${y.counted ? '' : ', not counted in the percentage'}${(p.session.apart || []).includes(x.type) ? ', never consecutive' : ''})`; }))}.
Prompt steps, from most to least help: ${join(p.steps.map(s => txtEn(s.name)))}. The prompt was faded after one session at or above ${Q.fadeAt}%${Q.dropAt == null ? '' : ` and intensified after ${Q.dropRun} consecutive session(s) at or below ${Q.dropAt}%`}. Mastery was ${Q.masteryRun} consecutive session(s) at the final step at or above ${Q.masteryPct}%. At least ${H.baselineMin} baseline sessions were required; follow-up was planned after ${days} days.
Answers counted as correct: ${join([...new Set(p.session.trials.filter(x => p.types[x.type].counted).flatMap(x => p.responses[x.type].filter(r => r.counts).map(r => `"${txtEn(r.name)}"`)))])}.
${u.stagger ? 'Training was staggered: each participant began after the previous participant met mastery.' : 'Staggered introduction of training was not enforced by the software.'} ${S.log.some(x => x.k === 'order') ? 'Participant order was randomized in the software.' : 'Participant order was not randomized in the software.'} ${u.reg ? `The plan was registered in the software on ${ymd(new Date(u.reg.at))} (SHA-256 ${u.reg.fp})${plan() === u.reg.fp ? ' and was not changed.' : ' and was later amended; see the change log.'}` : 'The plan was not registered in the software.'}
${p.warmup ? `Before each session the software asked for ${p.warmup} mastered task(s); this was confirmed in ${all.filter(s => s.warm).length} of ${all.length} sessions.\n` : ''}Response mode: ${[...new Set(all.map(s => ({ speech: 'speech', other: 'own device, signs or picture cards', buttons: 'talk buttons in the software' }[s.mode || 'speech'])))].join(', ')}.
Sound and movement setting: ${[...new Set(all.filter(s => !s.paper).map(s => s.fx || 'calm'))].join(', ') || 'none'} (reactions followed only the consequences that include praise). Sessions entered from paper: ${all.filter(s => s.paper).length}.
Completed sessions: ${all.length}; sessions excluded with a logged reason: ${ls.flatMap(l => l.sessions).filter(s => s.excluded).length}; sessions stopped at the child's wish: ${st}; sessions that departed from the rule-based step: ${dv}.
${sc.length ? `Sessions scored by a second observer: ${sc.length} (${Math.round(sc.length / all.length * 100)}%). Trial-by-trial agreement averaged ${rg(a)}${k == null ? '' : `, Cohen's kappa ${k.toFixed(2)}`}.${q.length ? ` Treatment integrity averaged ${rg(q)}.` : ''}` : 'No sessions have been scored by a second observer.'}
Teaching language: ${[...new Set(ls.map(l => I.NAMES[I.LANGS.indexOf(l.lang)] + (reviewed(l) ? '' : ' (wording not reviewed)')))].join(', ')}.`);
  });
  return out.length ? out.join('\n\n') : t('empty');
}

/* ---------- shell ---------- */
const ICON = { home: 1, protocols: 1, practice: 1, results: 1, study: 1 };
let ED = null;
const TABS = { home: { today: vToday, learners: vLearners, cards: vCards }, protocols: { library: () => ED.view() }, practice: { rehearse: vRehearse, terms: vTerms, choose: vChoose, measure: vMeasure }, results: { graph: vGraph, case: () => PRO.vCase(), sessions: vSessions, items: vItems, analysis: vAnalysis, reliability: vReliability, views: vViews }, study: { team: () => PRO.vTeam(), plan: vPlan, criterion: vCriterion, wording: vWording, blind: () => PRO.vBlind(), records: vRecords, sources: vSources }, session: { run: vSession }, welcome: { page: () => Welcome.view({ t, esc, S, D, words: g => words(g, R.BUILTIN.rt), w: id => D.word(D.LIB.find(c => c.id === id), S.ui), protos: R.BUILTIN }) } };
function where() { let [a, b] = location.hash.slice(1).split('-'); if (!a && !S.seen && !S.learners.some(l => l.sessions.length)) a = 'welcome'; if (a === 'people') a = 'home'; if (!TABS[a]) a = 'home'; if (!TABS[a][b]) b = Object.keys(TABS[a])[0]; return [a, b]; }
function render() {
  cancelAnimationFrame(raf); let [a, b] = where(); if (a === 'session' && !S.draft) { history.replaceState(null, '', '#home'); [a, b] = where(); } const run = a === 'session'; document.documentElement.lang = S.ui; document.body.classList.toggle('sess', run); const wel = a === 'welcome'; document.body.classList.toggle('welc', wel); if (!wel && window.Welcome) Welcome.unmount(); if (a === 'home') S.seen = 1; if (!run) document.body.classList.remove('only');
  $('#top').innerHTML = `<a class="brand" href="#welcome" aria-label="${t('app')}. ${t('w.about')}">${art('icon', 'logo')}<span>${t('app')}</span></a><select id="ui" aria-label="${t('lang')}">${I.LANGS.map((g, i) => `<option value="${g}" ${g === S.ui ? 'selected' : ''}>${I.NAMES[i]}</option>`).join('')}</select>${wel ? `<a class="btn go cta" href="#home">${t('w.open')}</a>` : ''}`;
  $('#nav').innerHTML = Object.keys(ICON).filter(k => !S.simple || k === a || !/protocols|study/.test(k)).map(k => `<a href="#${k}" ${k === a ? 'aria-current="page"' : ''}>${art('i_' + k, 'ico')}<span>${t('n.' + k)}</span></a>`).join('');
  const v = TABS[a][b](), subs = Object.keys(TABS[a]).filter(k => !S.simple || k === b || !/choose|measure|analysis|reliability|items|case/.test(k)), seg = subs.length > 1 ? `<div class="segs"><nav class="seg" aria-label="${t('n.' + a)}">${subs.map(k => `<a href="#${a}-${k}" ${k === b ? 'aria-current="page"' : ''}>${t('s.' + k)}</a>`).join('')}</nav></div>` : '';
  main.innerHTML = run || wel ? v : b === 'today' ? `<div class="wrap" style="padding-block:0">${seg.replace('0 0 20px', '0')}</div>${v}` : `<div class="wrap">${seg}${v}</div>`; if (b === 'graph') drawGraph(); const on = main.querySelector('.segs [aria-current],.segs [aria-pressed=true]'); if (on) { const box = on.closest('.segs'); box.scrollLeft = on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2; }
  if (wel) Welcome.mount(main);
  if (run) react(); else fxKey = '';
  if (run && S.draft && S.draft.said && !S.draft.rec[S.draft.i]) tickTimer();
}
function tickTimer() { if (!t0) t0 = performance.now(); const l = S.learners.find(x => x.id === S.draft.lid), ms = P(l.proto).window * 1000, f = n => { const b = $('#tb'); if (!b) return; const p = Math.min(1, Math.max(0, (n - t0) / ms)); b.style.width = p * 100 + '%'; if (p < 1) raf = requestAnimationFrame(f); else if (!b.dataset.up) { b.dataset.up = 1; b.parentNode.insertAdjacentHTML('afterend', `<p role="status">${t('timeUp')}. ${t('lateN')}</p>`); FX.buzz(); document.querySelectorAll('[data-wait]').forEach(q => { q.disabled = false; }); } }; raf = requestAnimationFrame(f); }
const ask = (html, on) => { dlg.innerHTML = html; dlg.onclick = e => { const b = e.target.closest('[data-d]'); if (b && on(b.dataset.d, b) !== false) (dlg.close ? dlg.close() : dlg.removeAttribute('open')); }; if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); };
const dbtn = (d, n, c) => `<button class="btn ${c || ''}" data-d="${d}">${n}</button>`;
const sure = (q, yes, go) => ask(`<h2>${q}</h2><div class="row">${dbtn('y', yes, 'go')}${go ? dbtn('n', t('cancel')) : ''}</div>`, d => { if (d === 'y' && go) go(); });
const tell = q => sure(q, t('ok'), null);
function loadBox(title, note, read) { ask(`<h2>${title}</h2><p>${note}</p><input type="file" id="inf" accept=".json,.txt,application/json,text/plain"><textarea id="inp" style="margin-top:12px"></textarea><p class="bad" id="ie" role="alert"></p><div class="row">${dbtn('y', title, 'go')}${dbtn('n', t('cancel'))}</div>`, d => { if (d === 'n') return; let o = null; try { o = JSON.parse($('#inp').value); } catch (e) {} const er = read(o); if (er) { $('#ie').textContent = er; return false; } }); $('#inf').onchange = async e => { if (e.target.files[0]) $('#inp').value = await e.target.files[0].text(); }; }
const sendable = (text, name, type) => new File([text], name.replace(/\.(json|R)$/, m => m + '.txt'), { type: /csv/.test(type) ? 'text/csv' : 'text/plain' }), canSend = (n, y) => { try { return window.self === window.top && !!navigator.canShare && navigator.canShare({ files: [sendable('x', n, y)] }); } catch (e) { return false; } };
function share(title, text, name, type) {
  ask(`<h2>${title}</h2><textarea id="out" readonly></textarea><div class="row" style="margin-top:14px">${dbtn('c', t('copy'), 'go')}${window.self === window.top ? dbtn('f', t('download')) : ''}${canSend(name, type) ? dbtn('s', t('ex.share')) : ''}${dbtn('x', t('close'))}</div>`, (d, b) => {
    if (d === 'c') { const no = () => $('#out').select(); if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { b.textContent = t('copied'); }, no); else no(); return false; }
    if (d === 's') { navigator.share({ files: [sendable(text, name, type)], title }).catch(() => {}); return false; }
    if (d === 'f') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([(/csv/.test(type) ? '\ufeff' : '') + text], { type })); a.download = name; a.click(); return false; } }); $('#out').value = text;
}

const K = true, A = { /* a handler returning K keeps the page as it is */
  start() { begin(cur()); setup = null; t0 = 0; save(); location.hash = '#session'; return K; }, only() { document.body.classList.toggle('only'); return K; }, tone(v) { cur().tone = v; },
  said() { S.draft.said = true; t0 = performance.now(); },
  warm(v) { S.draft.warm = v === '1'; }, fx(v) { const l = cur(); l.fx = v; if (v !== 'calm') snd(l, 'win'); }, try() { snd(cur(), 'win'); return K; }, voc() { const l = cur(); if (FX.recording()) { FX.stop(); return K; } FX.record(u => { l.clip = u; l.win = 4; save(); const y = scrollY; render(); scrollTo(0, y); snd(l, 'win'); }, () => tell(t('fx.recNo'))); setTimeout(() => { const y = scrollY; render(); scrollTo(0, y); }, 500); return K; }, poke() { const b = $('.home3'), l = cur(); if (!lvl(l)) return K; let c = b.querySelector('canvas'); if (!c) { b.querySelector('button').insertAdjacentHTML('beforeend', FX.canvas('hello', 'hero3')); c = b.querySelector('canvas'); b.classList.add('poked'); } snd(l, 'giggle'); FX.act(c, 'hello', 2); return K; }, seen() { delete cur().unread; }, listen(v) { const d = S.draft, l = S.learners.find(x => x.id === d.lid), p = P(l.proto); if (!talk(script(l, p, d, d.plan[d.i]).say[+v], l.lang)) tell(t('noVoice')); return K; },
  kid(v) { const d = S.draft, l = S.learners.find(x => x.id === d.lid), p = P(l.proto), x = d.plan[d.i], rs = p.responses[x.type], want = v === 'ask' ? 'ask' : +v === x.target ? 'same' : 'other', r = rs.find(q => q.tap === want) || rs.find(q => q.id === 'other') || rs[rs.length - 1], ms = Math.round(performance.now() - t0); if (l.voice) talk(v === 'ask' ? words(l.lang, p).ask : line(l, p, 'see', x.cards[+v]), l.lang); d.rec[d.i] = { resp: r.id, knownMfi: false, sec: Math.round(ms / 100) / 10, tapMs: ms, tap: v }; t0 = 0; snd(l, 'tap'); },
  exs(v) { const l = cur(), s = l.sessions[+v]; if (s.excluded) { delete s.excluded; log('included', `${l.code}, ${+v + 1}`); return; } ask(`<h2>${t('ss.x')}</h2><p>${t('ss.why')}</p><label class="f">${t('reason')}<input class="in" id="xr" maxlength="200"></label><div class="row" style="margin-top:14px">${dbtn('y', t('ss.x'), 'go')}${dbtn('n', t('cancel'))}</div>`, d => { if (d === 'n') return; const r = $('#xr').value.trim(); if (!r) { $('#xr').focus(); return false; } s.excluded = r; log('excluded', `${l.code}, ${+v + 1}: ${r}`); save(); render(); }); return K; },
  fw(v) { const l = cur(), w = W(l, v); ask(`<h2>${t('fw.t')}</h2><div class="form"><label class="f">${t('ca.name')}<input class="in" id="fn" lang="${l.lang}" maxlength="60" value="${esc(w.n)}"></label><label class="f">${t('ca.see')}<input class="in" id="fa" lang="${l.lang}" maxlength="60" value="${esc(w.a)}"></label></div><div class="row">${dbtn('y', t('save'), 'go')}${l.names && l.names[v] ? dbtn('r', t('wd.reset')) : ''}${dbtn('n', t('cancel'))}</div>`, d => { if (d === 'n') return; l.names = l.names || {}; if (d === 'r') delete l.names[v]; else { const n = $('#fn').value.trim(); if (!n) return false; l.names[v] = { n, a: $('#fa').value.trim() || n }; } save(); const y = scrollY; render(); scrollTo(0, y); }); return K; },
  vwo(v) { vw.who = v; vw.a = []; }, vwa(v, b) { vw.a[+b.dataset.k] = isNaN(v) ? v : +v; }, vws() { const l = cur(); (l.views = l.views || []).push({ date: today(), who: vw.who, n: live(l).length, a: vw.a.slice() }); vw.a = []; }, vwc() { share(t('vw.csv'), csvViews(), 'opinions.csv', 'text/csv'); return K; },
  prt() { let q = $('#print'); if (!q) { q = document.createElement('div'); q.id = 'print'; document.body.append(q); } const l = cur(); q.innerHTML = cardsOf(l).map(c => `<figure>${c.img ? `<img alt="" src="${esc(c.img)}">` : `<span>${esc(c.pic)}</span>`}</figure>`).join(''); Promise.all([...q.querySelectorAll('img')].map(i => (i.decode ? i.decode().catch(() => {}) : 0))).then(() => print()); return K; },
  resp(v) { const d = S.draft; d.rec[d.i] = { resp: v, knownMfi: !!($('#km') && $('#km').checked), sec: t0 ? Math.round((performance.now() - t0) / 100) / 10 : null }; t0 = 0; }, done() { S.draft.i++; S.draft.said = false; },
  undo() { const d = S.draft; t0 = 0; if (d.rec[d.i]) { d.rec.length = d.i; d.said = true; } else if (d.said) d.said = false; else if (d.i) { d.i--; d.rec.length = d.i; d.said = true; } else if (d.warm != null) d.warm = null; }, save() { const l = S.learners.find(x => x.id === S.draft.lid); finish(l); S.cur = l.id; if (S.learners.some(x => !x.demo) && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); save(); location.hash = '#home'; return K; },
  more() { ask(`<h2>${t('more')}</h2><div class="form">${dbtn('o', t('only'))}${dbtn('s', t('stop'))}${dbtn('h', t('n.home'))}${dbtn('x', t('close'), 'plain')}</div>`, d => { if (d === 'o') document.body.classList.add('only'); if (d === 'h') location.hash = '#home'; if (d === 's') { A.stop(); return false; } }); return K; },
  stop() { sure(t('stopQ'), t('stopY'), () => { finish(S.learners.find(x => x.id === S.draft.lid), true); save(); location.hash = '#home'; }); return K; }, discard() { sure(t('discardQ'), t('discard'), () => { log('discarded', S.learners.find(x => x.id === S.draft.lid).code); S.draft = null; save(); location.hash = '#home'; }); return K; },
  ra(v) { reh.a = v; if (v === reh.q.right) reh.ok++; }, rn() { reh.n++; reh.a = null; if (reh.n >= 10) rnd(reh.p).push({ at: today(), k: reh.ok }); else reh.q = newQ(reh.p); }, again() { reh = newReh(reh.p); },
  ca(v) { cho.a = v; if (v === cho.o[cho.i]) cho.ok++; }, cn() { cho.i++; cho.a = null; if (cho.i >= 7) rnd('choose').push({ at: today(), k: cho.ok }); }, cagain() { cho = newCho(); }, lnew() { lab.seed = Math.floor(Math.random() * 1e9); },
  svg() { let x = $('#g svg').outerHTML; const m = { '--ink2': '#555', '--ink': '#111', '--paper': '#fff', '--line': '#ccc', '--red': '#96301f', '--act': '#6e2f52' }; for (const k in m) x = x.split(`var(${k})`).join(m[k]); share('SVG', x.replace('<svg ', '<svg font-family="Helvetica, Arial, sans-serif" '), 'sira-sende.svg', 'image/svg+xml'); return K; },
  method() { share(t('method'), methodText(), 'method.txt', 'text/plain'); return K; }, csvt() { share(t('rc.trials'), csvTrials(), 'trials.csv', 'text/csv'); return K; }, csvs() { share(t('rc.sessions'), csvSessions(), 'sessions.csv', 'text/csv'); return K; }, exp() { S.backed = S.learners.filter(x => !x.demo).reduce((q, x) => q + x.sessions.length, 0); save(); share(t('rc.backup'), JSON.stringify(S), 'sira-sende-backup.json', 'application/json'); return K; },
  imp() { loadBox(t('rc.restore'), t('rc.restoreN'), o => { try { if (!valid(o)) o = migrate(o); } catch (e) { o = null; } if (!valid(o)) return t('rc.bad'); S = complete(o); ob = setup = reh = null; save(); render(); }); return K; },
  draw() { const l = cur(); PHASES.forEach(p => { const a = live(l).filter(s => s.phase === p); if (!a.length) return; let need = Math.ceil(a.length * S.study.share / 100) - a.filter(s => s.picked || s.obs).length; E.shuffle(a.filter(s => !s.picked && !s.obs), Math.random).forEach(s => { if (!s.paper && need-- > 0) s.picked = true; }); }); log('picked', l.code); },
  ob(v) { ob = { si: +v, i: 0, obs: [] }; }, or(v) { ob.obs[ob.i].resp = v; }, ti(v, b) { ob.obs[ob.i].ti[+b.dataset.k] = v === 'x' ? 'x' : +v; }, oq() { ob = null; }, on() { const s = cur().sessions[ob.si]; if (++ob.i >= s.rec.length) { s.obs = ob.obs; ob = null; } },
  rand() { const d = S.learners.filter(l => l.demo), r = E.shuffle(S.learners.filter(l => !l.demo), Math.random); S.learners = [...d, ...r]; log('order', r.map(l => l.code).join(', ')); }, reg() { const f = plan(); S.study.reg = { at: new Date().toISOString(), fp: f, last: f }; log('registered', f.slice(0, 12)); }, wreset() { delete S.study.words[wl]; delete S.study.reviewed[wl]; },
  pick(v) { S.cur = v; ob = reh = setup = null; }, del(v) { const l = S.learners.find(x => x.id === v); sure(t('le.delQ', { x: esc(l.code) }), t('le.del'), () => { S.learners = S.learners.filter(x => x.id !== v); if (S.cur === v) S.cur = S.learners[0].id; if (S.draft && S.draft.lid === v) S.draft = null; log('deleted', l.code); ob = null; save(); render(); }); return K; },
  addl() { const c = $('#nc').value.trim(); if (!c) { $('#nc').focus(); return K; } const id = $('#np').value, g = $('#nl').value, p = P(id), l = learner(c, id, p.lines[g] ? g : Object.keys(p.lines)[0]); S.learners.push(l); S.cur = l.id; ob = reh = setup = null; save(); location.hash = '#home-cards'; return K; },
  pb(v, b) { const l = cur(), m = mark(l, v).slice(), k = +b.dataset.k; m[k] = m[k] == null ? 1 : m[k] ? 0 : null; l.marks[v] = m; const y = scrollY; save(); render(); scrollTo(0, y); const n = document.querySelector(`[data-a=pb][data-v="${CSS.escape(v)}"][data-k="${k}"]`); if (n) n.focus({ preventScroll: true }); return K; },
  addc() { const n = $('#cn').value.trim(), a = $('#cs').value.trim(), f = $('#cph').files[0]; if (!n) { $('#cn').focus(); return K; } const put = img => { cur().own.push({ id: 'c' + uid(), pic: n.slice(0, 2), img, own: { n, a: a || n } }); save(); render(); if (!saveOk) tell(t('noSave')); }; if (!f) { put(null); return K; }
    const im = new Image(); im.onload = () => { const s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 280; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 280, 280); URL.revokeObjectURL(im.src); put(c.toDataURL('image/jpeg', .8)); }; im.onerror = () => tell(t('ca.badimg')); im.src = URL.createObjectURL(f); return K; }
};
ED = window.makeEditor({ E, R, I, $, t, txt, esc, btn, sel, sw, board, P, allP, pfp, uid, demoFor, pools, script, share, sure, loadBox, log, pc, okP, S: () => S, done() { save(); render(); } }); Object.assign(A, ED.actions);
const PRO = window.makePro({ t, esc, E, D, P, S: () => S, cur, live, pc, n2, head, sug, btn, sel, none, whoSel, dstr, dt, phN, stN, svgGraph, sharebox: share, loadBox, log, save, render, today, valid, ask, dbtn, pfp, pN, enName: id => txtEn(P(id).name), face: l => art(avOf(l), 'face') }); Object.assign(A, PRO.A);
main.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const k = b.dataset.a; if (A[k](b.dataset.v, b) === K) return; save(); const y = scrollY; render(); if (/^(said|done|resp|ob|on|oq|again|rn|cn|cagain|edo|edb|eds|edc)$/.test(k)) { scrollTo(0, 0); const f = main.querySelector(k === 'said' ? '.ans' : '.btn.go:not(:disabled)'); if (f) f.focus({ preventScroll: true }); } else { scrollTo(0, y); const n = [...main.querySelectorAll(`[data-a="${k}"]`)].find(q => q.dataset.v === b.dataset.v); if (n) n.focus({ preventScroll: true }); } });
document.addEventListener('change', e => {
  const x = e.target, v = x.value, u = S.study; if (x.id === 'ui') { S.ui = v; reh = null; save(); render(); $('#ui').focus(); return; }
  const f = { who() { S.cur = v; ob = setup = null; }, ph() { setup.phase = v; }, st() { setup.step = v; }, assent() { setup.ok = x.checked; }, mode() { cur().mode = v; }, win() { cur().win = +v; snd(cur(), 'win'); }, vol() { cur().vol = +v; snd(cur(), 'win'); }, voice() { cur().voice = x.checked; if (x.checked && !talk(words(cur().lang, P(cur().proto)).praise || 'OK', cur().lang)) { cur().voice = false; tell(t('noVoice')); } }, likes() { cur().likes = v.trim(); }, simple() { S.simple = x.checked; }, note() { S.draft.note = v.trim(); }, gs() { gsrc = v; }, rp() { reh = newReh(v); }, okm() { ob.obs[ob.i].knownMfi = x.checked; }, stg() { u.stagger = x.checked; }, pn() { u.name = v.trim(); }, pr() { u.run = +v; }, ps() { u.share = +v; }, wl() { wl = v; }, wr() { u.reviewed[wl] = x.checked; } }[x.id];
  if (PRO.change(x)) { save(); if (x.id === 'rater') render(); return; }
  if (x.dataset.w) { u.words[wl] = { ...(u.words[wl] || {}), [x.dataset.w]: v }; delete u.reviewed[wl]; save(); return; }
  if (x.dataset.p || x.dataset.e) ED.change(x); else if (f) f(); else return; save(); const y = scrollY; render(); scrollTo(0, y); const n = x.id && document.getElementById(x.id); if (n) n.focus({ preventScroll: true });
});
main.addEventListener('input', e => { const x = e.target; if (x.id === 'rs') { setup.reason = x.value; const b = $('[data-a=start]'), l = cur(); b.disabled = !setup.reason.trim() || !setup.ok || pools(l, setup.phase).short; } const k = { lon: 'on', loff: 'off', lw: 'w' }[x.id]; if (k) { lab[k] = +x.value; const h = document.createElement('div'); h.innerHTML = vMeasure(); for (const i of ['m1', 'm2', x.id + 'n']) $('#' + i).innerHTML = h.querySelector('#' + i).innerHTML; } });
addEventListener('hashchange', () => { if (dlg.open) (dlg.close ? dlg.close() : dlg.removeAttribute('open')); render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
let lastW = 0; const ro = new ResizeObserver(() => { if (main.clientWidth !== lastW) { lastW = main.clientWidth; drawGraph(); } }); ro.observe(main);
save(); render();
if (window.self === window.top && location.protocol === 'https:') { const m = document.createElement('link'); m.rel = 'manifest'; m.href = 'manifest.webmanifest'; document.head.append(m); if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); }
}
