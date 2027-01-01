/* Sounds that come with the app: every card's name in six languages, and the real sound of some things.
   Order when the app speaks: the family's own recording, then this file, then the phone's voice.
   The listening page is play, never teaching: it shows only cards the child already knows, and it counts what was played. */
window.makeSounds = x => {
  const { t, esc, S, cur, btn } = x, OBJ = { k9: 1, k10: 1, k12: 1, k15: 1, k17: 1, k18: 1, k20: 1, k21: 1, k53: 1, k55: 1, k60: 1, k63: 1, k74: 1, k75: 1, u5: 1, u9: 1, u13: 1, u17: 1, u25: 1, u62: 1, u63: 1 };
  const packs = {}, low = (g, s) => String(s).trim().toLocaleLowerCase(g); let au = null, run = 0, on = null, only = false;
  /* one file per language, loaded the first time it is needed and then kept by the offline copy */
  const load = g => packs[g] || (packs[g] = (async () => { const r = await fetch(`snd/${g}.bin`); if (!r.ok) throw new Error('snd'); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), i = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), m = new Map(Object.entries(i).map(([k, v]) => [low(g, k), v])); return { has: s => m.has(low(g, s)), url: s => { const v = m.get(low(g, s)); return v ? URL.createObjectURL(new Blob([b.slice(4 + n + v[0], 4 + n + v[0] + v[1])], { type: 'audio/mpeg' })) : null; } }; })().catch(e => { delete packs[g]; throw e; }));
  const stop = () => { run++; if (au) { au.onended = au.onerror = null; au.pause(); } try { speechSynthesis.cancel(); } catch (e) {} };
  /* one <audio> element is unlocked by the first touch and used again; iPhones ask for that */
  const SIL = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=', unlock = () => { if (!au) { au = new Audio(SIL); au.play().catch(() => {}); } }, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const sound = (src, vol, own) => new Promise(ok => { unlock(); au.onended = au.onerror = () => { if (own) URL.revokeObjectURL(src); ok(); }; au.src = src; au.volume = vol; au.play().catch(() => ok()); });
  const vol = l => Math.min(1, .25 + (l.vol == null ? 50 : l.vol) / 100 * .75);
  async function word(g, s, v, more) { const my = run; let p = null; try { p = await load(g); } catch (e) {} if (my !== run) return true; const u = p && p.url(s); if (u) { await sound(u, v, true); return true; } if (x.device(s, g)) return true; const w = more && p && p.url(more); if (w) await sound(w, v, true); return !!w; }
  const say = (s, g) => { stop(); unlock(); word(g, s, vol(cur())); return true; };
  async function play(id) {
    const l = cur(), s = x.nm(l, id); stop(); unlock(); const my = run; l.heard = l.heard || {}; l.heard[id] = (l.heard[id] || 0) + 1; x.save(); mark(id); const own = x.own(l.lang, s);
    if (own) await sound(own, vol(l)); else await word(l.lang, s, vol(l), x.see(l, id)); if (my !== run) return; if (OBJ[id] && l.objs !== false) { await new Promise(r => setTimeout(r, 350)); const u = await thing(id); if (u && my === run) await sound(u, vol(l) * .9); } if (my === run) mark(null);
  }
  /* fetched whole, because iPhones cannot play a file in pieces from the offline copy */
  const things = {}, thing = id => things[id] || (things[id] = fetch(`snd/${id}.mp3`).then(r => (r.ok ? r.blob() : null)).then(b => b && URL.createObjectURL(b)).catch(() => { delete things[id]; return null; }));
  const mark = id => { on = id; document.querySelectorAll('.lis [data-a=lip]').forEach(b => b.classList.toggle('on', b.dataset.v === id)); };
  function view() {
    const l = cur(), known = x.cardsOf(l).map(c => c.id).filter(id => x.status(l, id) === 'known'), list = known.filter(id => !only || OBJ[id]); load(l.lang).then(() => { for (const id of known) if (OBJ[id]) thing(id); }).catch(() => {});
    return `<h1>${t('li.t')}</h1><p>${t('li.d')}</p>${x.whoSel()}<div class="nar"><div class="list">${x.sw('liobj', t('li.obj'), l.objs !== false, t('li.objD'))}</div>${ios ? '' : `<label class="f">${t('fx.vol')}<input type="range" id="livol" min="0" max="100" step="5" value="${l.vol == null ? 50 : l.vol}"></label>`}<div class="chips" style="margin:12px 0">${[['', 'li.all'], ['1', 'li.only']].map(([v, k]) => `<button class="chip" data-a="lio" data-v="${v}" aria-pressed="${!!v === only}">${t(k)}</button>`).join('')}</div></div>
    ${list.length ? `<div class="lis" data-tone="${l.tone || 'sage'}" lang="${l.lang}">${list.map(id => `<button data-a="lip" data-v="${esc(id)}"${on === id ? ' class="on"' : ''}><span>${x.picOf(l, id)}</span><b>${esc(x.nm(l, id))}</b>${OBJ[id] ? '<i aria-hidden="true">♪</i>' : ''}</button>`).join('')}</div>` : `<p class="note">${t('li.none')} <a href="#check">${t('qc.go')}</a></p>`}<p class="s" style="margin-top:16px">${t('li.why')} ${t('li.tts')}</p>`;
  }
  addEventListener('hashchange', () => { if (on) { stop(); on = null; } });
  const A = { lip(v) { play(v); return true; }, lio(v) { only = !!v; }, hdcsv() { x.share(t('li.csv'), x.toCsv([['learner', 'sample_learner', 'card', 'name', 'times_played_outside_sessions', 'sessions_done'], ...S().learners.flatMap(l => Object.entries(l.heard || {}).map(([id, n]) => [l.code, +l.demo, id, x.nm(l, id), n, l.sessions.length]))]), 'listening.csv', 'text/csv'); return true; } };
  return { A, view, say, stop, load, OBJ, change: e => { if (e.id === 'liobj') { cur().objs = e.checked; return true; } if (e.id === 'livol') { cur().vol = +e.value; return true; } return false; } };
};
