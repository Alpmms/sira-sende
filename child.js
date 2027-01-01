/* What belongs to the child: stop, break and other-card buttons, choosing the reward and some cards, and photos of real things. */
window.makeChild = x => {
  const { t, esc, I, S, btn, art, E, D, P, FX, pools, pic, card, nm, lvl, talk, save, render, ask, dbtn, tell, log, uid, GR, finish, cur } = x, RW = ['bubbles', 'music', 'ball', 'slide', 'draw', 'puzzle', 'train', 'book', 'water', 'dance', 'snack', 'bike'], MAXSWAP = 3, MAXP = 3;
  const tl = (l, k) => (I.M[k] || [k])[I.LANGS.indexOf(l.lang)], img = k => `<img alt="" src="ui/${k}.webp">`, say = (l, s) => { if (l.voice) talk(s, l.lang); };
  /* ---------- rewards ---------- */
  const rname = (l, id) => { if (RW.includes(id)) return tl(l, 'rw.' + id); const o = (l.rw || []).find(q => q.id === id); return o ? o.n : ''; }, rpic = (l, id) => (RW.includes(id) ? img('r_' + id) : `<span class="rtxt">${esc(rname(l, id).slice(0, 2))}</span>`);
  const offered = l => { const off = new Set(l.rwOff || []); return [...RW.filter(r => !off.has(r)), ...(l.rw || []).map(r => r.id)]; };
  const then = (l, id) => (id && rname(l, id) ? `<span class="then" role="img" aria-label="${esc(rname(l, id))}"><i aria-hidden="true"></i>${rpic(l, id)}</span>` : '');
  const strip = (l, id) => (id && rname(l, id) ? `<div class="ft" lang="${l.lang}"><div>${img('speak')}<b>${esc(tl(l, 'ft.first'))}</b></div><i aria-hidden="true"></i><div>${rpic(l, id)}<b>${esc(rname(l, id))}</b></div></div>` : '');
  /* ---------- the child chooses, before the session ---------- */
  let stage = 0, tmp = { r: null, c: [] };
  const canCards = () => !S().study.reg, known = l => pools(l, 'training').known, six = l => { const k = known(l), h = E.shuffle(k, E.rng(l.sessions.length * 97 + 5)); return h.slice(0, 6); };
  function vPick() {
    const l = cur(), cards = stage === 1 && canCards(), T = cards ? 'pk.cards' : 'pk.then', list = cards ? six(l).map(c => [c, pic(x.shown(l, c)), nm(l, c), tmp.c.includes(c)]) : offered(l).map(r => [r, rpic(l, r), rname(l, r), tmp.r === r]);
    return `<div class="run pick" lang="${l.lang}"><div class="rtop" data-tone="${l.tone || 'sage'}"><span style="width:64px"></span><div class="dots"></div>${btn('pkx', t('close'))}</div><section class="board" data-tone="${l.tone || 'sage'}"><h1>${esc(tl(l, T))}</h1><div class="opts">${list.map(([id, p, n, on]) => `<button data-a="${cards ? 'pkc' : 'pkr'}" data-v="${esc(id)}" aria-pressed="${on}"><span>${p}</span><b>${esc(n)}</b></button>`).join('')}</div></section><div class="foot">${cards ? btn('pkd', t('ok'), 'go big') : `<button class="btn go big" data-a="pkn" ${tmp.r ? '' : 'disabled'}>${t('ok')}</button>`}</div></div>`;
  }
  const homeBox = l => { const w = l.want; return `<div class="item pkb">${w ? strip(l, w.r) : art('duo')}<div class="grow"><h2>${t('pk.t')}</h2><p>${t('pk.d')}</p><div class="row">${btn('pko', t(w ? 'pk.again' : 'pk.go'), w ? '' : 'go')}${btn('pke', t('pk.edit'), 'plain')}</div></div></div>`; };
  /* ---------- buttons on the board, in the child's language ---------- */
  const canSwap = (l, p, d) => (d.swaps || []).length < MAXSWAP && !!E.redraw(p, d.plan[d.i], pools(l, d.phase), 1);
  const bar = (l, p, d) => (l.kbar === false || d.rec[d.i] ? '' : `<div class="kbar" lang="${l.lang}">${[['break', 'kbb'], ['done', 'kbd'], ...(canSwap(l, p, d) ? [['swap', 'kbs']] : [])].map(([k, a]) => `<button data-a="${a}">${img('k_' + k)}<b>${esc(tl(l, 'kb.' + k))}</b></button>`).join('')}</div>`);
  const who = () => S().learners.find(l => l.id === S().draft.lid);
  function vPause(l, d) {
    const end = d.pause === 'done'; return `<div class="run end brk"><section class="board" data-tone="${l.tone || 'sage'}">${art('calm', 'hero3')}<h1 lang="${l.lang}">${esc(tl(l, end ? 'kb.okdone' : 'kb.rest'))}</h1>${end ? endBox(l, d) : strip(l, d.reward)}</section><div class="mid" style="margin-top:12px"><p>${t(end ? 'br.done' : 'br.rest')}</p></div><div class="foot">${end ? btn('kbf', t('br.fin'), 'go big') + btn('kbr', t('br.slip'), 'plain') : btn('kbr', t('br.back'), 'go big') + btn('kbd', t('stop'), 'plain')}</div></div>`;
  }
  const close = d => { const b = d.breaks && d.breaks[d.breaks.length - 1]; if (b && b.sec == null) b.sec = Math.round((Date.now() - b.at) / 1000); };
  /* ---------- photos of real things; shared by all learners on this device, never sent ---------- */
  const shots = id => (S().photos && S().photos[id]) || [];
  /* training shows every photo but the last; the last one is kept for generalization, so that it is new there */
  const which = (id, phase, n) => { const k = shots(id).length; if (!k) return null; if (k === 1) return 0; return phase === 'generalization' ? k - 1 : n % (k - 1); };
  const assign = (plan, phase) => { const n = {}; plan.forEach(q => { q.ph = q.cards.map(c => { const v = which(c, phase, n[c] || 0); n[c] = (n[c] || 0) + 1; return v; }); if (q.ph.every(v => v == null)) delete q.ph; }); return plan; };
  function load(f, size, q, ok, no) { const im = new Image(); im.onload = () => { const s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, size, size); URL.revokeObjectURL(im.src); ok(c.toDataURL('image/jpeg', q)); }; im.onerror = no; im.src = URL.createObjectURL(f); }
  function album(id) {
    const l = cur(), a = shots(id); ask(`<h2 lang="${l.lang}">${esc(nm(l, id))}</h2><p>${t('ph3.d')}</p><div class="alb">${a.map((u, i) => `<figure><img alt="" src="${esc(u)}"><button type="button" class="btn plain del" data-d="x${i}">${t('le.del')}</button></figure>`).join('')}</div>${a.length < MAXP ? `<label class="f">${t('ph3.add')}<input type="file" id="alf" multiple accept="image/png,image/jpeg,image/webp"></label>` : ''}<div class="row" style="margin-top:14px">${dbtn('c', t('close'), 'go')}</div>`, d => { if (d[0] !== 'x') return; const q = shots(id).slice(); q.splice(+d.slice(1), 1); if (q.length) S().photos[id] = q; else delete S().photos[id]; save(); setTimeout(() => album(id), 0); again(); });
    const f = document.getElementById('alf'); if (f) f.onchange = async () => { for (const z of [...f.files].slice(0, MAXP - shots(id).length)) await new Promise(r => load(z, 240, .72, u => { const ph = S().photos || (S().photos = {}), old = ph[id]; ph[id] = [...(old || []), u]; save(); if (!x.saved()) { if (old) ph[id] = old; else delete ph[id]; save(); tell(t('noSave')); } r(); }, () => { tell(t('ca.badimg')); r(); })); again(); const g = document.getElementById('dlg'); if (g.open && g.close) g.close(); album(id); };
  }
  const again = () => { const y = scrollY; render(); scrollTo(0, y); };
  const K = true, A = {
    pko() { stage = 0; tmp = { r: cur().want ? cur().want.r : null, c: [] }; location.hash = '#pick'; return K; }, pkx() { location.hash = '#home'; return K; }, pkr(v) { tmp.r = v; say(cur(), rname(cur(), v)); },
    pkn() { if (canCards() && known(cur()).length >= 6) { stage = 1; return; } return A.pkd(); }, pkc(v) { tmp.c = tmp.c.includes(v) ? tmp.c.filter(q => q !== v) : [...tmp.c, v].slice(-3); say(cur(), nm(cur(), v)); }, pkd() { cur().want = { r: tmp.r, c: tmp.c.slice() }; save(); location.hash = '#home'; return K; },
    pke() { const l = cur(), off = new Set(l.rwOff || []); ask(`<h2>${t('pk.edit')}</h2><p>${t('pk.editD')}</p><div class="list rwl">${RW.map(r => `<label>${img('r_' + r)}<span class="grow">${t('rw.' + r)}</span><input type="checkbox" class="sw" role="switch" data-r="${r}"${off.has(r) ? '' : ' checked'}></label>`).join('')}${(l.rw || []).map(r => `<label><span class="grow">${esc(r.n)}</span><input type="checkbox" class="sw" role="switch" data-o="${r.id}" checked></label>`).join('')}</div><label class="f">${t('pk.own')}<input class="in" id="rwn" maxlength="40" lang="${l.lang}"></label><div class="row" style="margin-top:14px">${dbtn('y', t('save'), 'go')}${dbtn('n', t('cancel'))}</div>`, d => { if (d !== 'y') return; const q = s => [...document.querySelectorAll('#dlg ' + s)]; l.rwOff = q('[data-r]').filter(e => !e.checked).map(e => e.dataset.r); const keep = new Set(q('[data-o]').filter(e => e.checked).map(e => e.dataset.o)); l.rw = (l.rw || []).filter(r => keep.has(r.id)); const n = document.getElementById('rwn').value.trim(); if (n) l.rw.push({ id: 'o' + uid(), n }); if (l.want && !offered(l).includes(l.want.r)) l.want = null; save(); again(); }); return K; },
    kbb() { const d = S().draft; (d.breaks = d.breaks || []).push({ i: d.i, at: Date.now(), sec: null }); d.pause = 'rest'; d.said = false; say(who(), tl(who(), 'kb.break')); }, kbd() { const d = S().draft; close(d); d.pause = 'done'; d.said = false; say(who(), tl(who(), 'kb.done')); }, kbr() { const d = S().draft; close(d); d.pause = null; },
    kbf() { const d = S().draft, l = who(); d.pause = null; d.ended = 'child'; if (S().group) { const on = GR().leave(); save(); if (on) { render(); return K; } } else finish(l, true); save(); location.hash = '#home'; return K; },
    kbs() { const d = S().draft, l = who(), p = P(l.proto), old = d.plan[d.i], nw = E.redraw(p, old, pools(l, d.phase), d.seed + d.i * 31 + (d.swaps || []).length + 1); if (!nw) return; (d.swaps = d.swaps || []).push({ i: d.i, from: old.cards }); d.plan[d.i] = assign([nw], d.phase)[0]; d.said = false; say(l, tl(l, 'kb.swap')); },
    alb(v) { album(v); return K; }
  };
  /* what a new session takes over from the child's choice */
  const enter = (l, nd) => { const w = l.want; if (w && rname(l, w.r)) { nd.reward = w.r; nd.chosen = true; nd.picked = w.c; } l.want = null; assign(nd.plan, nd.phase); return nd; };
  const out = d => ({ reward: d.reward ? (RW.includes(d.reward) ? d.reward : 'own') : undefined, picked: d.picked && d.picked.length ? d.picked.length : undefined, swaps: d.swaps, breaks: d.breaks, ended: d.ended });
  const endBox = (l, d) => (d.reward && rname(l, d.reward) ? `<div class="now1" lang="${l.lang}">${rpic(l, d.reward)}<b>${esc(rname(l, d.reward))}</b></div>` : '');
  return { A, vPick, homeBox, bar, vPause, then, strip, endBox, enter, out, shots, rname, load, photoOf: (id, i) => shots(id)[i == null ? 0 : i] };
};
