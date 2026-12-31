/* Protocol library and editor. Every field writes straight into the protocol file; engine.validate says what is missing. */
window.makeEditor = function (c) {
  'use strict';
  const { E, R, I, $, t, txt, esc, btn, sel, sw, board, P, pfp, uid, demoFor, pools, script, share, sure, loadBox, log, pc, okP } = c, S = c.S, SEC = ['basics', 'trials', 'words', 'steps', 'answers', 'rules'];
  let ed = null, seed = 1; const clone = o => JSON.parse(JSON.stringify(o)), cur = () => P(ed.id);
  const used = id => S().learners.some(l => l.proto === id && l.sessions.length) || (S().draft && S().learners.some(l => l.id === S().draft.lid && l.proto === id));
  const at = (o, path) => (path === 'self' ? o : path.split('.').reduce((a, k) => a[k], o));
  const fresh = (list, pre) => { let n = 1; while (list.includes(pre + n)) n++; return pre + n; };
  /* field helpers: data-p is the path, data-t the type */
  const inp = (path, label, v, extra) => `<label class="f">${label}<input class="in" id="p_${path}" data-p="${path}" value="${esc(v)}" ${extra || ''}></label>`;
  const num = (path, label, min, max) => inp(path, label, at(cur(), path), `data-t="int" type="number" inputmode="numeric" min="${min}" max="${max}"`);
  const tog = (path, label) => sw('p_' + path, label, !!at(cur(), path), '', ` data-p="${path}" data-t="bool"`);
  const nm = (path, label) => inp(path, label, txt(at(cur(), path)), 'maxlength="160"');
  const keysOf = p => R.ROLES.filter(k => Object.values(p.lines).some(l => k in l));
  const chips = (path, say, p) => `<div class="f"><span>${t('ed.says')}</span><div class="chips">${keysOf(p).map(k => `<button class="chip" data-a="edw" data-v="${path}|${k}" aria-pressed="${say.includes(k)}">${say.includes(k) ? say.indexOf(k) + 1 + '. ' : ''}${t('wd.' + k)}</button>`).join('')}</div></div>`;

  function vLibrary() {
    const row = p => `<button class="li" data-a="edo" data-v="${esc(p.id)}"><span class="grow"><b>${esc(txt(p.name))}</b><br><small>${t('trials', { n: p.session.trials.reduce((a, x) => a + (x.n || 0), 0) })}. ${t('ed.steps')}: ${p.steps.length}</small></span><span class="tag ${E.validate(p).length ? 'note' : 'good'}">${t(E.validate(p).length ? 'ed.fix' : 'ed.ready')}</span></button>`, b = Object.values(R.BUILTIN);
    return `<h1>${t('lb.title')}</h1><p>${t('lb.lead')}</p><h2 style="margin-top:24px">${t('lb.pub')}</h2><div class="list">${b.filter(p => !p.example).map(row).join('')}</div><h2>${t('lb.ex')}</h2><div class="list">${b.filter(p => p.example).map(row).join('')}</div><h2>${t('lb.mine')}</h2>${S().protos.length ? `<div class="list">${S().protos.map(row).join('')}</div>` : `<p>${t('lb.none')}</p>`}${btn('edf', t('lb.file'))}`;
  }
  const section = {
    basics: p => `<div class="form">${nm('name', t('ed.name'))}<label class="f">${t('ed.source')}<input class="in" id="srcf" data-e="src" value="${esc((p.source || []).map(x => x.text + (x.doi ? ' doi:' + x.doi : '')).join('; '))}" maxlength="280"></label>${num('window', t('ed.window'), 1, 60)}${inp('warmup', t('ed.warm'), p.warmup || 0, 'data-t="int" type="number" inputmode="numeric" min="0" max="5"')}</div><p class="s">SHA-256</p><p><code>${pfp(p)}</code></p>`,
    trials: p => `${p.session.trials.map((x, i) => { const y = p.types[x.type], b = `types.${x.type}.`; return `<div class="item"><div class="form">${nm(b + 'name', t('ed.kind'))}<div class="num">${num(`session.trials.${i}.n`, t('ed.count'), 0, 60)}${num(b + 'known', t('ed.known'), 0, 6)}${num(b + 'unknown', t('ed.unknown'), 0, 6)}</div>${sel('p_' + b + 'target', ['known', 'unknown', 'none'].map(k => [k, t('tg.' + k)]), y.target, t('ed.target'), ` data-p="${b}target"`)}</div><div class="list" style="margin:12px 0 0">${tog(b + 'counted', t('ed.counted'))}${sw('apart_' + x.type, t('ed.apart'), (p.session.apart || []).includes(x.type), '', ` data-e="apart" data-v="${x.type}"`)}</div>${p.session.trials.length > 1 ? btn('edx', t('ed.remove'), 'plain del', 'type|' + x.type) : ''}</div>`; }).join('')}${p.session.trials.length < 6 ? btn('edn', t('ed.addKind'), '', 'type') : ''}`,
    words: p => { const gs = Object.keys(p.lines); if (!gs.includes(ed.lang)) ed.lang = gs.includes(S().ui) ? S().ui : gs[0]; const free = R.ROLES.filter(k => !keysOf(p).includes(k)); return `<div class="f" style="margin-bottom:18px"><span>${t('ed.langs')}</span><div class="chips">${I.LANGS.map((g, i) => `<button class="chip" data-a="edl" data-v="${g}" aria-pressed="${gs.includes(g)}">${I.NAMES[i]}</button>`).join('')}</div></div><p>${t('ed.wordsN')}</p><div class="form">${sel('edlang', gs.map(g => [g, I.NAMES[I.LANGS.indexOf(g)]]), ed.lang, t('le.lang'), ' data-e="lang"')}${keysOf(p).map(k => `<label class="f">${t('wd.' + k)}<input class="in" lang="${ed.lang}" id="p_lines.${ed.lang}.${k}" data-p="lines.${ed.lang}.${k}" value="${esc(p.lines[ed.lang][k] || '')}" maxlength="280"></label>`).join('')}</div>${free.length ? `<div class="chips">${free.map(k => `<button class="chip" data-a="edn" data-v="line|${k}">+ ${t('wd.' + k)}</button>`).join('')}</div>` : ''}`; },
    steps: p => `<div class="item"><p><b>${t('ed.probe')}</b></p>${chips('probe.say', p.probe.say, p)}</div><p>${t('ed.stepsN')}</p>${p.steps.map((s, i) => `<div class="item"><div class="form">${nm(`steps.${i}.name`, `${t('step')} ${i + 1}`)}${chips(`steps.${i}.say`, s.say, p)}</div><div class="list" style="margin:12px 0 0">${tog(`steps.${i}.point`, t('ed.point'))}</div><div class="row">${i ? btn('edu', t('ed.up'), 'plain', i) : ''}${p.steps.length > 1 ? btn('edx', t('ed.remove'), 'plain del', 'step|' + i) : ''}</div></div>`).join('')}${p.steps.length < 10 ? btn('edn', t('ed.addStep'), '', 'step') : ''}`,
    answers: p => { const acts = R.ACTIONS.map(a => [a, t('ac.' + a)]); return p.session.trials.map(x => `<h2 style="margin-top:18px">${esc(txt(p.types[x.type].name))}</h2>${p.responses[x.type].map((r, i) => { const b = `responses.${x.type}.${i}.`; return `<div class="item"><div class="form">${inp(b + 'name', t('did'), txt(r.name, p.window), 'maxlength="160"')}${sel('p_' + b + 'does.probe', acts, r.does.probe, t('ed.inProbe'), ` data-p="${b}does.probe"`)}${sel('p_' + b + 'does.train', acts, r.does.train, t('ed.inTrain'), ` data-p="${b}does.train"`)}</div><details ${p.steps.some(s => r.does[s.id]) ? 'open' : ''}><summary>${t('ed.perStep')}</summary><div class="form">${p.steps.map(s => sel('p_' + b + 'does.' + s.id, [['', t('ed.same')], ...acts], r.does[s.id] || '', esc(txt(s.name)), ` data-p="${b}does.${s.id}" data-t="opt"`)).join('')}</div></details><div class="list" style="margin:0">${tog(b + 'counts', t('ed.correct'))}</div>${p.responses[x.type].length > 2 ? btn('edx', t('ed.remove'), 'plain del', `ans|${x.type}|${i}`) : ''}</div>`; }).join('')}${p.responses[x.type].length < 10 ? btn('edn', t('ed.addAns'), '', 'ans|' + x.type) : ''}`).join(''); },
    rules: p => { const pcs = []; for (let i = 0; i <= 100; i += 5) pcs.push([i, pc(i)]); const ps = (path, label, min, nul) => sel('p_' + path, [...(nul ? [['', t('ed.never')]] : []), ...pcs.filter(x => x[0] >= min), ...(at(p, path) != null && at(p, path) % 5 ? [[at(p, path), pc(at(p, path))]] : [])], at(p, path) ?? '', label, ` data-p="${path}" data-t="${nul ? 'nint' : 'int'}"`); const n = p.session.trials.reduce((a, x) => a + (p.types[x.type].counted ? x.n : 0), 0), Q = p.rules, od = !E.validate(p).length && E.criterionOdds(.6, n, Q.masteryPct, Q.masteryRun, 20).pass * 100;
      return `<div class="item"><div class="num">${ps('rules.fadeAt', t('ed.fade'), 5)}${ps('rules.dropAt', t('ed.drop'), 0, true)}${Q.dropAt == null ? '' : num('rules.dropRun', t('ed.dropRun'), 1, 10)}</div></div><div class="item"><div class="num">${ps('rules.masteryPct', t('ed.mast'), 5)}${num('rules.masteryRun', t('ed.mastRun'), 1, 10)}</div>${od === false ? '' : `<p class="${od > 25 ? 'note' : ''}" style="margin:14px 0 0">${t('ed.guard', { p: pc(60), x: pc(od) })}</p>`}</div><div class="item"><div class="num">${num('phases.baselineMin', t('ed.base'), 1, 20)}${ps('phases.genPct', t('ed.genPct'), 5)}${num('phases.genRun', t('ed.gen'), 1, 10)}${num('phases.maintDays.0', t('ed.m0'), 1, 730)}${num('phases.maintDays.1', t('ed.m1'), 1, 730)}${num('phases.maintSessions', t('ed.mN'), 1, 20)}</div></div>`; }
  };
  function preview(p) {
    if (E.validate(p).length) return ''; const l = demoFor(p.id); let pl; try { pl = E.plan(p, pools(l, 'training'), seed); } catch (e) { return ''; } const x = pl.find(y => p.types[y.type].counted) || pl[0], st = p.steps[Math.min(ed.step || 0, p.steps.length - 1)], sc = script(l, p, { phase: 'training', step: st.id }, x);
    return `<h2>${t('ed.try')}</h2><div class="mini">${board(l, x.cards)}</div>${p.steps.length > 1 ? `<div class="form">${sel('edstep', p.steps.map((s, i) => [i, txt(s.name)]), ed.step || 0, t('step'), ' data-e="step"')}</div>` : ''}${sc.say.map(s => `<p class="say" lang="${l.lang}" style="font-size:1.3rem">${esc(s)}</p>`).join('')}<p>${esc(sc.tip)}</p>${btn('edq', t('ed.tryNew'))}`;
  }
  function view() {
    if (!ed || !P(ed.id)) return vLibrary(); const p = cur(), er = E.validate(p), lock = p.builtin ? 'ed.lockB' : used(p.id) ? 'ed.lockS' : null, inUse = S().learners.some(l => l.proto === p.id);
    const body = section[ed.sec](p);
    return `${btn('edb', t('ed.back'), 'plain')}<h1>${esc(txt(p.name))}</h1>${p.example ? `<p class="note">${t('ed.exN')}</p>` : ''}${lock ? `<p>${t(lock)}</p>` : ''}<div class="row" style="margin-bottom:18px">${btn('edc', t('lb.copy'), lock ? 'go' : '')}${btn('edp', t('lb.share'))}${p.builtin ? '' : btn('edd', t('lb.del'), 'plain del')}</div>
    <div class="segs"><div class="seg">${SEC.map(k => `<button data-a="eds" data-v="${k}" aria-pressed="${ed.sec === k}">${t('ed.' + k)}</button>`).join('')}</div></div>
    <div class="two w"><div>${lock ? `<fieldset disabled style="border:0;padding:0;margin:0">${body}</fieldset>` : body}</div><aside><div class="sheet" role="status"><h2 class="${er.length ? 'note' : 'good'}">${t(er.length ? 'ed.fix' : 'ed.ready')}</h2>${er.length ? `<ul style="margin:0">${er.map(x => `<li>${t('er.' + x)}</li>`).join('')}</ul>` : ''}</div>${preview(p)}</aside></div>`;
  }
  const K = true, own = () => !cur().builtin && !used(cur().id);
  const actions = {
    edo(v) { ed = { id: v, sec: 'basics', step: 0 }; }, edb() { ed = null; }, eds(v) { ed.sec = v; }, edq() { seed++; },
    edc() { const s = cur(), p = clone(s); Object.assign(p, { id: 'P' + uid(), name: t('lb.copyName', { x: txt(s.name) }) }); delete p.builtin; delete p.example; p.based_on = { name: (s.name.k ? (I.M[s.name.k] || [''])[0] : s.name), fingerprint: pfp(s) }; S().protos.push(p); ed = { id: p.id, sec: 'basics', step: 0 }; },
    edp() { const p = clone(cur()); share(t('lb.share'), JSON.stringify(p, null, 2), 'protocol.json', 'application/json'); return K; },
    edd() { const id = ed.id; if (S().learners.some(l => l.proto === id)) { sure(t('lb.used'), t('ok'), null); return K; } sure(t('lb.del') + '?', t('le.del'), () => { S().protos = S().protos.filter(p => p.id !== id); ed = null; c.done(); }); return K; },
    edf() { loadBox(t('lb.file'), t('lb.fileN'), o => { const er = E.validate(o); if (er.length) return er.map(x => t('er.' + x)).join(' '); const gs = Object.keys(o.lines); if (gs.some(g => !I.LANGS.includes(g))) return t('er.file'); const p = clone(o); delete p.builtin; delete p.example; if (P(p.id) || !/^P\w+$/.test(p.id || '')) p.id = 'P' + uid(); S().protos.push(p); ed = { id: p.id, sec: 'basics', step: 0 }; c.done(); }); return K; },
    edw(v) { if (!own()) return K; const [path, k] = v.split('|'), a = at(cur(), path), i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else if (a.length < 6) a.push(k); },
    edl(g) { if (!own()) return K; const L = cur().lines; if (L[g]) { if (Object.keys(L).length > 1 && !S().learners.some(l => l.proto === ed.id && l.lang === g)) delete L[g]; } else L[g] = Object.fromEntries(keysOf(cur()).map(k => [k, (I.SCRIPT[g] || {})[k] || ''])); },
    edu(i) { if (!own()) return K; const a = cur().steps; i = +i; [a[i - 1], a[i]] = [a[i], a[i - 1]]; },
    edn(v) {
      if (!own()) return K; const p = cur(), [k, x] = v.split('|');
      if (k === 'step') p.steps.push({ id: fresh(p.steps.map(s => s.id), 'S'), name: t('ed.new'), say: p.probe.say.slice(), point: false });
      if (k === 'line') Object.entries(p.lines).forEach(([g, l]) => { l[x] = (I.SCRIPT[g] || {})[x] || ''; });
      if (k === 'ans') p.responses[x].push({ id: fresh(p.responses[x].map(r => r.id), 'R'), name: t('ed.new'), counts: false, does: { probe: 'next', train: 'next' } });
      if (k === 'type') { const id = fresh(Object.keys(p.types), 'T'), src = p.session.trials[0].type; p.types[id] = { name: t('ed.new'), known: 3, unknown: 0, target: 'known', counted: true }; p.responses[id] = clone(p.responses[src]); p.session.trials.push({ type: id, n: 1 }); }
    },
    edx(v) {
      if (!own()) return K; const p = cur(), [k, x, i] = v.split('|');
      if (k === 'step') { const [s] = p.steps.splice(+x, 1); Object.values(p.responses).flat().forEach(r => { delete r.does[s.id]; }); }
      if (k === 'ans') p.responses[x].splice(+i, 1);
      if (k === 'type') { p.session.trials = p.session.trials.filter(y => y.type !== x); p.session.apart = (p.session.apart || []).filter(y => y !== x); delete p.types[x]; delete p.responses[x]; }
    }
  };
  function change(x) {
    const e = x.dataset.e, p = cur(); if (e === 'lang') { ed.lang = x.value; return; } if (e === 'step') { ed.step = +x.value; return; } if (!own()) return;
    if (e === 'src') { p.source = x.value.trim() ? [{ text: x.value.trim() }] : []; return; }
    if (e === 'apart') { const a = (p.session.apart || []).filter(k => k !== x.dataset.v); if (x.checked) a.push(x.dataset.v); p.session.apart = a; return; }
    const path = x.dataset.p.split('.'), last = path.pop(), o = at(p, path.join('.') || 'self') , ty = x.dataset.t;
    let v = ty === 'bool' ? x.checked : ty === 'int' ? (x.value === '' ? NaN : Math.round(Number(x.value))) : ty === 'nint' ? (x.value === '' ? null : Number(x.value)) : x.value.trim();
    if (ty === 'int' && !Number.isFinite(v)) return; if (ty === 'opt' && !v) { delete o[last]; return; } o[last] = v;
  }
  return { view, actions, change };
};
