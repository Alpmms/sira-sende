/* The front page: the scroll position is the timeline. Everything here is for adults; the session screens stay still.
   Films are WebP frames on a transparent ground, drawn to a canvas, so words can stand between the wall and the puppets. */
(() => {
  const FILM = { a: 24, b: 36 }, clamp = x => Math.max(0, Math.min(1, x)), seg = (p, a, b) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
  const frames = {}, src = (k, i) => `film/${k}${String(i).padStart(2, '0')}.webp`;
  let stop = null;
  function load(k, on) { /* first, last and middle frames first, then the gaps: scrubbing works before everything has arrived */
    const n = FILM[k]; if (frames[k]) { on(); return; } const f = frames[k] = Array(n).fill(null), order = [], seen = new Set(); for (const s of [n - 1, 8, 4, 2, 1]) for (let i = 0; i < n; i += s) if (!seen.has(i)) { seen.add(i); order.push(i); }
    let busy = 0; const next = () => { while (busy < 5 && order.length) { const i = order.shift(), m = new Image(); busy++; const end = ok => { busy--; if (ok) { f[i] = m; on(); } next(); }; m.onload = () => end(true); m.onerror = () => end(false); m.src = src(k, i); } }; next();
  }
  const near = (k, i) => { const f = frames[k] || []; for (let d = 0; d < f.length; d++) { if (f[i - d]) return f[i - d]; if (f[i + d]) return f[i + d]; } return null; };

  function view({ t, esc, S, D, words, w, protos }) {
    const p = protos.rt, see = words(S.ui).see, say = id => see.replace('{a}', w(id).a), bits = say('k2').split(' '), keep = see.split('{a}')[0].trim().split(' ').length;
    const steps = p.steps.map(s => t(s.name.k)), ring = (ids, r, y, d) => ids.map((c, i) => `<i style="transform:rotateY(${i * 360 / ids.length + d}deg) translate3d(0,calc(var(--gap)*${y}),calc(var(--r)*${r}))"><img alt="" loading="lazy" src="${c.img}"></i>`).join('');
    const L = D.LIB, A = L.filter((_, i) => i % 2 === 0).slice(0, 16), B = L.filter((_, i) => i % 2 === 1).slice(0, 16), words3 = t('app').split(' '), name = words3.length > 2 ? [words3.slice(0, -1).join('\u00a0'), words3[words3.length - 1]] : words3;
    const open = `<a class="btn go big3" href="#home">${t('w.open')}</a>`;
    return `<div class="wl"><button class="sndb" aria-pressed="false" aria-label="${t('fx.on')}" data-on="${t('fx.off')}" data-off="${t('fx.on')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10z"/><path class="w" d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/><path class="m" d="M17 9.500l5 5M22 9.500l-5 5"/></svg></button>
    <section class="act hero" data-act="hero"><div class="pin"><h1 class="mega" aria-label="${t('app')}">${name.map(x => `<span aria-hidden="true">${esc(x)}</span>`).join(' ')}</h1><canvas class="film" data-film="a" width="840" height="760" aria-hidden="true"></canvas><div class="hcopy"><p>${t('w.lead')}</p>${open}</div></div></section>
    <section class="act turns" data-act="turns"><div class="pin"><canvas class="film" data-film="b" width="840" height="760" aria-hidden="true"></canvas><div class="caps">${[1, 2, 3].map(i => `<div class="cap" data-cap="${i}"><h2>${t(`hm.${i}t`)}</h2><p>${t(`hm.${i}d`)}</p></div>`).join('')}</div></div></section>
    <section class="act tbl" data-act="tbl"><div class="pin"><div class="ttxt"><h2>${t('w.table')}</h2><p>${t('w.tableD')}</p></div><div class="desk"><img class="tk" alt="" src="ui/avpine.webp"><img class="ta" alt="" src="ui/avadult.webp"><div class="phone"><div class="ps"><div class="pc3">${['k1', 'k2', 'k15'].map(i => `<i><img alt="" src="img/${i}.webp"></i>`).join('')}</div><p lang="${S.ui}">${esc(say('k2'))}</p></div></div></div></div></section>
    <section class="act fade" data-act="fade"><div class="pin"><div class="ftxt"><h2>${t('w.help')}</h2><p>${t('w.helpD')}</p></div><div class="slab" lang="${S.ui}"><p>${bits.map((b, i) => `<span class="${i < keep ? 'keep' : 'drop'}">${esc(b)}</span>`).join(' ')}</p><b class="hand"><img alt="" src="img/k2.webp"></b><div class="kidsay"><img alt="" src="ui/avpine.webp"><p>${esc(say('k1'))}</p></div></div><ol class="stairs">${steps.map((s, i) => `<li data-st="${i}"><span>${esc(s)}</span></li>`).join('')}</ol></div></section>
    <section class="act drum" data-act="drum"><div class="dtxt"><h2>${t('w.cards')}</h2><p>${t('w.cardsD')}</p></div><div class="space" aria-hidden="true"><div class="wheel">${ring(A, 1, -1, 0)}${ring(B, 1, 1, 11.25)}</div></div></section>
    <section class="act line" data-act="line"><div class="ltxt"><h2>${t('w.data')}</h2><p>${t('w.dataD')}</p></div><div class="tilt">${plot(D.published[0], t)}</div></section>
    <section class="act doors"><div><img alt="" src="ui/duo.webp"><h2>${t('w.fam')}</h2><p>${t('w.famD')}</p></div><div><img alt="" src="ui/tools.webp"><h2>${t('w.pro')}</h2><p>${t('w.proD')}</p></div></section>
    <section class="act endw"><h2 class="mega2">${t('w.end')}</h2>${FX.canvas('cheer', 'endc')}${open}<p class="s">${t('w.honest')}</p><p class="s">${t('w.priv')}</p><p class="s"><a href="https://github.com/Alpmms/sira-sende/issues/new" target="_blank" rel="noopener">${t('w.fb')}</a>. ${t('w.fbN')}<br><a href="https://github.com/Alpmms/sira-sende" target="_blank" rel="noopener">${t('w.code')}</a>, Metehan Alp Memiş</p></section></div>`;
  }
  function plot(c, t) { /* its own drawing for narrow screens, so numbers stay readable */
    const s = c.sessions, slim = innerWidth < 700, wd = slim ? 380 : 760, ht = slim ? 300 : 330, last = Math.max(...s.map(x => x.x)), X = x => 48 + (x - 1) / (last - 1) * (wd - 72), Y = v => ht - 26 - v * (ht - 52) / 100;
    const col = { baseline: '#56655f', training: '#8a3a67', generalization: '#2c8069', maintenance: '#b06f00' }, ph = Object.keys(col), pts = s.map(x => ({ x: X(x.x), y: Y(x.pct), p: x.phase }));
    return `<div class="bx"><svg viewBox="0 0 ${wd} ${ht}" role="img" aria-label="${t('w.data')}">${[0, 50, 100].map(v => `<path d="M44 ${Y(v)}H${wd - 16}" class="grid"/><text x="38" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}${ph.map(q => { const g = pts.filter(z => z.p === q); return `<path class="ink" pathLength="1" data-from="${g[0].x / wd}" data-to="${g[g.length - 1].x / wd}" style="stroke:${col[q]}" d="M${g.map(z => `${z.x.toFixed(1)} ${z.y.toFixed(1)}`).join('L')}"/>${g.map(z => `<circle data-x="${(z.x / wd).toFixed(3)}" cx="${z.x.toFixed(1)}" cy="${z.y.toFixed(1)}" r="${slim ? 5.5 : 7.5}" style="fill:${col[q]}"/>`).join('')}`; }).join('')}</svg></div><p class="key">${ph.map(q => `<span><i style="background:${col[q]}"></i>${t('ph.' + q)}</span>`).join('')}</p>`;
  }
  function mount(root) {
    unmount(); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, acts = [...root.querySelectorAll('.act[data-act]')], q = s => root.querySelector(s), wheel = q('.wheel'); let id = 0, spin = 0, vel = 0, drag = null, dead = false; const pos = {}; root.firstElementChild.classList.toggle('still', calm);
    const paint = (cv, k, p) => { const i = Math.round(p * (FILM[k] - 1)), m = near(k, i); if (!m || cv._i === m) return; cv._i = m; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(m, 0, 0, cv.width, cv.height); };
    const draw = {
      hero(el, p) { paint(el.querySelector('canvas'), 'a', calm ? 1 : p); el.style.setProperty('--p', calm ? 0 : p); },
      turns(el, p) { if (calm) p = .4; paint(el.querySelector('canvas'), 'b', p); const on = p < .4 ? 1 : p < .74 ? 2 : 3; el.dataset.on = on; el.querySelectorAll('.cap').forEach(c => c.classList.toggle('on', calm || +c.dataset.cap === on)); },
      tbl(el, p) { if (calm) p = 0; const k = seg(p, .18, .36) - seg(p, .52, .68) + seg(p, .84, .97); el.style.setProperty('--k', k.toFixed(3)); el.dataset.to = k > .5 ? 'child' : 'adult'; },
      fade(el, p) { if (calm) p = 0; const n = 5, at = Math.min(n - 1, Math.floor(p * n * .999)); el.querySelectorAll('.stairs li').forEach((x, i) => x.classList.toggle('on', i === at)); const drops = [...el.querySelectorAll('.drop')], keeps = [...el.querySelectorAll('.keep')];
        drops.forEach((x, i) => { const k = seg(p, .12 + .04 * i, .26 + .04 * i); fall(x, k, i); }); keeps.forEach((x, i) => { const k = seg(p, .34 + .04 * i, .48 + .04 * i); fall(x, k, i + 2); }); const h = seg(p, .54, .7), z = seg(p, .78, .92); el.querySelector('.kidsay').style.cssText = `transform:translateY(${(1 - z) * 60}px) scale(${.8 + .2 * z});opacity:${z}`; el.querySelector('.hand').style.cssText = `transform:translate3d(0,${h * 160}px,${h * 80}px) rotateX(${-h * 70}deg) rotateZ(${h * 24}deg);opacity:${1 - h}`; },
      drum(el, p) { el._p = p; },
      line(el, p) { if (calm) p = 1; const k = clamp((p - .16) / .36); el.style.setProperty('--tilt', (1 - seg(p, .05, .42)) * 38 + 'deg'); el.querySelectorAll('.ink').forEach(x => { x.style.strokeDashoffset = 1 - clamp((k - x.dataset.from) / (x.dataset.to - x.dataset.from)); }); el.querySelectorAll('[data-x]').forEach(x => { x.style.opacity = +x.dataset.x <= k * 1.02 + .02 ? 1 : 0; }); }
    };
    let on = false; const sb = q('.sndb'), say = n => { if (on) FX.play(n, .45); }, mark = {}, cross = (n, p, at, s) => { const k = n + at; if (p >= at && mark[k] === 0) say(s); mark[k] = p >= at ? 1 : 0; };
    sb.onclick = () => { on = !on; sb.setAttribute('aria-pressed', on); sb.setAttribute('aria-label', on ? sb.dataset.on : sb.dataset.off); if (on) FX.play('pop', .45); };
    const noise = { hero: p => [.66, .79, .92].forEach(a => cross('h', p, a, 'tok')), turns: p => { cross('t', p, .13, 'pop'); cross('t', p, .5, 'pop'); cross('t', p, .8, 'win'); }, tbl: p => { cross('b', p, .27, 'card'); cross('b', p, .6, 'card'); cross('b', p, .9, 'card'); }, fade: p => { [.16, .22].forEach(a => cross('f', p, a, 'fall')); [.38, .44].forEach(a => cross('f', p, a, 'fall')); cross('f', p, .58, 'tok'); cross('f', p, .82, 'pop'); }, drum: () => {}, line: p => cross('l', p, .5, 'tok') };
    const endc = q('.endc'), seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) FX.act(endc, 'cheer', 2, 10); }), { threshold: .5 }); seen.observe(endc); endc.addEventListener('click', () => { say('giggle'); FX.act(endc, 'cheer', 2, 11); });
    root.querySelectorAll('.film').forEach(c => c.addEventListener('click', () => { say('giggle'); c.classList.remove('boing'); void c.offsetWidth; c.classList.add('boing'); }));
    const tilt = e => { if (e.pointerType === 'mouse' && !calm) { root.firstElementChild.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); root.firstElementChild.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); } }; root.addEventListener('pointermove', tilt);
    let notch = null; const fall = (x, k, i) => { x.style.cssText = `transform:translate3d(${(i % 2 ? 1 : -1) * k * 26}px,${k * 150}px,${k * 60}px) rotateX(${-k * 80}deg) rotateZ(${(i % 2 ? 1 : -1) * k * 16}deg);opacity:${1 - k}`; };
    const tick = () => {
      if (dead) return; const vh = innerHeight;
      for (const el of acts) { const r = el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue; const pin = r.height > vh * 1.4, goal = pin ? clamp(-r.top / (r.height - vh)) : clamp((vh - r.top) / (vh + r.height)), n = el.dataset.act, was = pos[n] ?? goal; const now = pos[n] = Math.abs(goal - was) < .0008 ? goal : was + (goal - was) * .22; draw[n](el, now); noise[n](now); }
      if (wheel) { if (!drag) { spin += vel; vel *= .95; } const nk = Math.round(spin / 22.5); if (notch != null && nk !== notch) say('tick'); notch = nk; wheel.style.transform = `translateZ(calc(var(--r)*-1)) rotateY(${spin + (calm ? 0 : (wheel.closest('.act')._p || 0) * 150)}deg)`; }
      id = requestAnimationFrame(tick);
    };
    const space = q('.space'), down = e => { drag = { x: e.clientX, s: spin }; vel = 0; space.setPointerCapture(e.pointerId); }, move = e => { if (!drag) return; const s = drag.s + (e.clientX - drag.x) * .3; vel = (s - spin) * .6; spin = s; }, up = () => { drag = null; };
    space.addEventListener('pointerdown', down); space.addEventListener('pointermove', move); space.addEventListener('pointerup', up); space.addEventListener('pointercancel', up);
    const fit = () => { const m = q('.mega'); if (!m || dead) return; m.style.fontSize = '100px'; const wide = innerWidth >= 860, sp = [...m.children].map(s => { const r = document.createRange(); r.selectNodeContents(s); return r.getBoundingClientRect().width / (1 + (pos.hero || 0) * .05); }), need = wide ? sp.reduce((a, b) => a + b, 0) + 26 * (sp.length - 1) : Math.max(...sp); m.style.fontSize = Math.min(innerWidth * (wide ? .9 : .88) / need * 100, innerHeight * (wide ? .32 : .135)) + 'px'; };
    fit(); if (document.fonts) document.fonts.ready.then(fit); addEventListener('resize', fit);
    root.querySelectorAll('canvas').forEach(c => { c._i = null; }); const redo = k => () => { const c = q(`[data-film=${k}]`); if (c) c._i = null; }; load('a', redo('a')); const late = setTimeout(() => load('b', redo('b')), 500); id = requestAnimationFrame(tick);
    stop = () => { dead = true; cancelAnimationFrame(id); clearTimeout(late); removeEventListener('resize', fit); seen.disconnect(); root.removeEventListener('pointermove', tilt); };
  }
  function unmount() { if (stop) stop(); stop = null; }
  window.Welcome = { view, mount, unmount };
})();
