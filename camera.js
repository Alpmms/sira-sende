/* The camera inside the app: live picture with a square frame, front and back lens, light, zoom, then crop, turn and brighten.
   It starts only when someone presses a photo button, stops when the screen is left, and nothing is uploaded.
   g (given by the caller): info() -> { title, pic, hint, n, max } , save(url) -> Promise<bool>, next(), close(), last */
window.makeCamera = x => {
  const { t, esc } = x, Q = (s, r) => (r || box).querySelector(s);
  let box = null, g = null, stream = null, lens = 'environment', req = 0, tick = 0, shot = null, v = null, queue = [], busy = false, torch = false, many = false, err = '';
  const ICO = { flip: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 3v5h-5M4 21v-5h5"/>', light: '<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>', turn: '<path d="M5 12a7 7 0 1 0 3-5.700M8 2v5h5"/>', file: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 5-5 4 4 3-3 6 5M15 9h.01"/>' };
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>`, tool = (a, k, on) => `<button type="button" class="ctool" data-c="${a}"${on == null ? '' : ` aria-pressed="${on}"`}>${ico(k)}<span>${t('cm.' + a)}</span></button>`;
  const stop = () => { req++; clearInterval(tick); if (stream) stream.getTracks().forEach(q => q.stop()); stream = null; torch = false; };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  /* ---------- live picture ---------- */
  async function start() {
    stop(); const my = req; err = ''; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { err = 'none'; draw(); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: lens }, width: { ideal: 1920 }, height: { ideal: 1440 } } }); if (my !== req || !box || shot) { s.getTracks().forEach(q => q.stop()); return; }
      stream = s; s.getVideoTracks()[0].onended = () => { if (stream === s && !shot) { stop(); err = 'busy'; draw(); } }; draw(); tick = setInterval(light, 900);
      const n = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').length, f = box && Q('[data-c=flip]'); many = n > 1; if (f) f.hidden = !many;
    } catch (e) { if (my !== req) return; err = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'no' : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 'none' : 'busy'; draw(); }
  }
  const small = (src, w, h) => { const c = document.createElement('canvas'), n = 96, s = Math.min(w, h); c.width = c.height = n; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, n, n); const d = k.getImageData(0, 0, n, n).data, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114; return a; };
  /* hints only: dark, too bright, perhaps blurred (variance of the Laplacian) */
  const judge = a => { const n = 96, m = a.reduce((p, q) => p + q, 0) / a.length; if (m < 55) return 'dark'; if (m > 232) return 'bright'; let s = 0, s2 = 0, c = 0; for (let y = 1; y < n - 1; y++) for (let i = y * n + 1; i < y * n + n - 1; i++) { const l = 4 * a[i] - a[i - 1] - a[i + 1] - a[i - n] - a[i + n]; s += l; s2 += l * l; c++; } return s2 / c - (s / c) ** 2 < 12 ? 'blur' : ''; };
  function light() { const el = box && Q('video'), h = box && Q('#chint'); if (!el || !h || !el.videoWidth) return; const j = judge(small(el, el.videoWidth, el.videoHeight)); h.textContent = j === 'dark' || j === 'bright' ? t('cm.q.' + j) : ''; }
  /* ---------- crop: the picture always covers the frame ---------- */
  const fresh = (src, w, h) => { shot = { src, w, h }; v = { z: 1, x: 0, y: 0, r: 0, b: 1 }; shot.note = judge(small(src, w, h)); };
  const size = () => (v.r % 2 ? [shot.h, shot.w] : [shot.w, shot.h]);
  const hold = () => { const [w, h] = size(), k = v.z / Math.min(w, h), mx = Math.max(0, (w * k - 1) / 2), my = Math.max(0, (h * k - 1) / 2); v.x = clamp(v.x, -mx, mx); v.y = clamp(v.y, -my, my); };
  function paint(c) { const n = c.width, k = c.getContext('2d', { willReadFrequently: true }), f = n * v.z / Math.min(shot.w, shot.h); k.setTransform(1, 0, 0, 1, 0, 0); k.fillStyle = '#fff'; k.fillRect(0, 0, n, n); k.translate(n / 2 + v.x * n, n / 2 + v.y * n); k.rotate(v.r * Math.PI / 2); k.imageSmoothingQuality = 'high'; k.drawImage(shot.src, -shot.w * f / 2, -shot.h * f / 2, shot.w * f, shot.h * f); k.setTransform(1, 0, 0, 1, 0, 0); }
  const show = () => { const c = box && Q('#ccan'); if (c && shot) { hold(); paint(c); c.style.filter = v.b === 1 ? '' : `brightness(${v.b})`; } };
  function out() { const n = x.big() ? 480 : 240, c = document.createElement('canvas'); c.width = c.height = n; hold(); paint(c); if (v.b !== 1) { const k = c.getContext('2d'), d = k.getImageData(0, 0, n, n), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i] *= v.b; p[i + 1] *= v.b; p[i + 2] *= v.b; } k.putImageData(d, 0, 0); } return c.toDataURL('image/jpeg', x.big() ? .84 : .72); }
  /* ---------- screen ---------- */
  function draw() {
    if (!box) return; const o = g.info(), cap = stream ? (q => { try { return q.getCapabilities ? q.getCapabilities() : {}; } catch (e) { return {}; } })(stream.getVideoTracks()[0]) : {}, file = k => `<label class="${k}">${k === 'ctool' ? ico('file') : ''}<span>${t('sr.file')}</span><input type="file" id="cfile" multiple accept="image/*"></label>`;
    const head = `<div class="ctop"><span class="cob" aria-hidden="true">${o.pic || ''}</span><div><h2 id="ctitle"${o.lang ? ` lang="${o.lang}"` : ''}>${esc(o.title)}</h2><p>${Array.from({ length: o.max }, (_, i) => `<i class="${i < o.n ? 'd' : ''}"></i>`).join('')}<span class="vh">${t('ca.photo')} ${o.n} / ${o.max}</span></p></div><button type="button" class="btn plain" data-c="close">${t('close')}</button></div>`;
    let mid, low;
    if (shot) {
      mid = `<div class="cview"><canvas id="ccan" width="720" height="720" role="img" aria-label="${t('ca.photo')}"></canvas><i class="cgrid" aria-hidden="true"></i></div>`;
      low = `<p class="chint" role="status">${shot.note ? t('cm.q.' + shot.note) : t('cm.drag')}</p><div class="csl"><label><span>${t('cm.zoom')}</span><input type="range" id="cz" min="1" max="4" step="0.02" value="${v.z}"></label><label><span>${t('cm.bright')}</span><input type="range" id="cb" min="0.6" max="1.8" step="0.02" value="${v.b}"></label></div><div class="cact"><button type="button" class="ctool" data-c="turn">${ico('turn')}<span>${t('cm.turn')}</span></button><button type="button" class="btn go big" data-c="use">${t('cm.use')}</button><button type="button" class="btn" data-c="again">${t('cm.again')}</button></div>`;
    } else if (err) { mid = `<div class="cview off"><div><p><b>${t('cm.e.' + err)}</b></p>${err === 'no' ? `<p>${t('cm.e.how')}</p>` : ''}</div></div>`; low = `<div class="cact col"><label class="btn go big"><span>${t('cm.own')}</span><input type="file" id="cown" capture="environment" accept="image/*"></label>${file('btn')}<button type="button" class="btn" data-c="retry">${t('cm.retry')}</button></div>`; } else {
      const z = cap.zoom && cap.zoom.max > cap.zoom.min ? cap.zoom : null; mid = `<div class="cview"><video playsinline muted autoplay></video><i class="cframe" aria-hidden="true"></i>${stream ? '' : `<p class="cwait">${t('cm.wait')}</p>`}</div>`;
      low = `<p class="ctip">${esc(o.hint)}</p><p class="chint" id="chint" role="status"></p>${z ? `<div class="csl one"><label><span>${t('cm.zoom')}</span><input type="range" id="clz" min="${z.min}" max="${Math.min(z.max, z.min * 6)}" step="${z.step || .1}" value="${stream.getVideoTracks()[0].getSettings().zoom || z.min}"></label></div>` : ''}<div class="cact"><div class="cside">${file('ctool')}${cap.torch ? tool('light', 'light', torch) : ''}</div><button type="button" class="cshut" data-c="shoot" aria-label="${t('sr.take')}" disabled><i></i></button><div class="cside">${tool('flip', 'flip').replace('data-c', many ? 'data-c' : 'hidden data-c')}</div></div>${g.next ? `<div class="cnext"><button type="button" class="btn plain" data-c="next">${g.last ? g.last(o.n) : t(o.n ? 'sr.next' : 'sr.skip')}</button></div>` : ''}`;
    }
    const was = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.c : ''; box.innerHTML = `${head}<div class="cmid">${mid}</div><div class="clow">${low}</div>`; const el = Q('video'); if (el && stream) { el.onloadeddata = () => { const b = box && Q('[data-c=shoot]'); if (b && el.isConnected) { b.disabled = false; const a = document.activeElement; if (!a || a === document.body || a === box || a.dataset.c === 'close') b.focus({ preventScroll: true }); } }; el.srcObject = stream; el.play().catch(() => {}); } if (shot) { show(); grab(Q('.cview')); }
    const f = (was && Q(`[data-c="${was}"]`)) || Q('[data-c=use],[data-c=shoot]:not(:disabled),[data-c=close]'); if (f) f.focus({ preventScroll: true });
  }
  /* one finger moves, two fingers zoom; the sliders and arrow keys do the same */
  function grab(el) {
    const p = new Map(); let d0 = 0, z0 = 1; const gap = () => { const [a, b] = [...p.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); p.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (p.size === 2) { d0 = gap(); z0 = v.z; } });
    el.addEventListener('pointermove', e => { const o = p.get(e.pointerId); if (!o || !shot) return; if (p.size === 1) { v.x += (e.clientX - o.x) / el.clientWidth; v.y += (e.clientY - o.y) / el.clientWidth; } o.x = e.clientX; o.y = e.clientY; if (p.size === 2) { v.z = clamp(z0 * gap() / d0, 1, 4); Q('#cz').value = v.z; } show(); });
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, e => p.delete(e.pointerId)); el.addEventListener('wheel', e => { e.preventDefault(); v.z = clamp(v.z * (e.deltaY < 0 ? 1.08 : .93), 1, 4); Q('#cz').value = v.z; show(); }, { passive: false });
    el.tabIndex = 0; el.addEventListener('keydown', e => { const m = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (m) { e.preventDefault(); v.x += m[0]; v.y += m[1]; show(); } });
  }
  const note = s => { const h = Q('#chint,.chint'); if (h) h.textContent = s; };
  const load = f => new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(f); im.onload = () => { const m = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * m); c.height = Math.round(im.naturalHeight * m); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')); }; im.src = u; });
  /* chosen files go through the same crop screen, one after another */
  async function pull() { let bad = false; while (queue.length) { try { const c = await load(queue.shift()); if (!box) return true; stop(); fresh(c, c.width, c.height); draw(); return true; } catch (e) { bad = true; } } if (bad && box) { shot = null; if (!stream && !err) await start(); note(t('ca.badimg')); } return false; }
  const C = {
    close, retry: start, again() { shot = null; queue = []; draw(); start(); }, flip() { lens = lens === 'environment' ? 'user' : 'environment'; start(); }, turn() { v.r = (v.r + 1) % 4; v.x = v.y = 0; show(); },
    async light() { torch = !torch; try { await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch }] }); } catch (e) { torch = false; } const b = Q('[data-c=light]'); if (b) b.setAttribute('aria-pressed', torch); },
    shoot() { const el = Q('video'); if (!el || !el.videoWidth) return; const c = document.createElement('canvas'); c.width = el.videoWidth; c.height = el.videoHeight; c.getContext('2d').drawImage(el, 0, 0); stop(); fresh(c, c.width, c.height); if (x.click) x.click(); draw(); },
    async use() { if (busy) return; busy = true; try { if (!await g.save(out())) { note(t('noSave')); return; } shot = null; const o = g.info(); if (!o || o.n >= o.max) { queue = []; if (g.full) g.full(); else { close(); return; } } if (!box) return; if (await pull()) return; draw(); start(); } finally { busy = false; } },
    next() { g.next(); if (box) { if (!g.info()) close(); else { draw(); light(); } } }
  };
  const away = () => { if (!box) return; if (document.visibilityState === 'hidden') stop(); else if (!shot && !err && !stream) start(); };
  function open(given, files) {
    if (box) return; g = given; shot = null; err = ''; queue = [...(files || [])]; const d = document.createElement('dialog'); d.id = 'cam'; d.setAttribute('aria-labelledby', 'ctitle'); document.body.append(d); box = d;
    d.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b && !b.disabled) C[b.dataset.c](); }); d.addEventListener('cancel', e => { e.preventDefault(); close(); });
    d.addEventListener('input', e => { const k = e.target.id, n = +e.target.value; if (k === 'cz') { v.z = n; show(); } if (k === 'cb') { v.b = n; show(); } if (k === 'clz' && stream) stream.getVideoTracks()[0].applyConstraints({ advanced: [{ zoom: n }] }).catch(() => {}); });
    d.addEventListener('change', e => { if (e.target.type === 'file' && e.target.files.length) { const o = g.info(); queue = [...e.target.files].slice(0, o.max - o.n); pull(); } });
    if (d.showModal) d.showModal(); else d.setAttribute('open', ''); draw(); document.addEventListener('visibilitychange', away); if (queue.length) pull(); else start();
  }
  function close() { if (!box) return; stop(); document.removeEventListener('visibilitychange', away); const d = box, k = g; box = g = shot = null; queue = []; if (d.close && d.open) d.close(); d.remove(); if (k.close) k.close(); }
  return { open, close, judge, get on() { return !!box; } };
};
