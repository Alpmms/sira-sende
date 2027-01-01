/* Keeps the records safe on this device. The working copy is in localStorage, as before; this file adds IndexedDB for what is too big
   for it (photos), a second copy of the records, and dated copies to go back to. Nothing here ever leaves the device. */
window.Store = (() => {
  const NAME = 'sirasende', KEEP = 10; let db = null, ok = false, booted = false, timer = 0, next = null;
  const late = (p, ms) => Promise.race([p, new Promise((r, no) => setTimeout(() => no(new Error('late')), ms))]);
  const open = () => new Promise((yes, no) => { let q; try { q = indexedDB.open(NAME, 2); } catch (e) { no(e); return; } q.onupgradeneeded = () => { for (const s of ['photos', 'voices', 'copies', 'main']) if (!q.result.objectStoreNames.contains(s)) q.result.createObjectStore(s); }; q.onsuccess = () => { q.result.onversionchange = () => { q.result.close(); ok = false; }; yes(q.result); }; q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); });
  const run = (store, mode, f) => new Promise((yes, no) => { const x = db.transaction(store, mode), r = f(x.objectStore(store)); x.oncomplete = () => yes(r && r.result); x.onerror = x.onabort = () => no(x.error); });
  const all = async store => { const [k, v] = await Promise.all([run(store, 'readonly', s => s.getAllKeys()), run(store, 'readonly', s => s.getAll())]); return k.map((q, i) => [q, v[i]]); };
  const isPic = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(u), clean = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).map(([k, a]) => [k, (Array.isArray(a) ? a : []).filter(isPic).slice(0, 3)]).filter(q => q[1].length));
  /* photos already in the records (older versions, no IndexedDB) are moved over once */
  const cleanV = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, u]) => k.length < 200 && typeof u === 'string' && u.length < 7e5 && /^data:audio\/wav;base64,[A-Za-z0-9+/=]+$/.test(u)).slice(0, 2000));
  async function boot(old, oldV) {
    try { db = await late(open(), 4000); let ph = Object.fromEntries(await late(all('photos'), 4000)); const mv = clean(old); for (const k in mv) if (!ph[k]) { await run('photos', 'readwrite', s => s.put(mv[k], k)); ph[k] = mv[k]; } const vo = Object.fromEntries(await late(all('voices'), 4000)), mw = cleanV(oldV); for (const k in mw) if (!vo[k]) { await run('voices', 'readwrite', s => s.put(mw[k], k)); vo[k] = mw[k]; } const main = await run('main', 'readonly', s => s.get('now')); ok = booted = true; return { photos: clean(ph), voices: cleanV(vo), main: main || null }; } catch (e) { ok = false; booted = true; return { photos: null, voices: null, main: null }; }
  }
  const photo = async (id, a) => { if (!ok) return false; try { await run('photos', 'readwrite', s => (a && a.length ? s.put(a, id) : s.delete(id))); return true; } catch (e) { return false; } };
  const photos = async () => { try { return clean(Object.fromEntries(await all('photos'))); } catch (e) { return null; } };
  const voice = async (k, u) => { if (!ok) return false; try { await run('voices', 'readwrite', s => (u ? s.put(u, k) : s.delete(k))); return true; } catch (e) { return false; } };
  const voices = async () => { try { return cleanV(Object.fromEntries(await all('voices'))); } catch (e) { return null; } };
  const allVoices = async o => { if (!ok) return false; try { await run('voices', 'readwrite', s => { s.clear(); const c = cleanV(o); for (const k in c) s.put(c[k], k); }); return true; } catch (e) { return false; } };
  const allPhotos = async o => { if (!ok) return false; try { await run('photos', 'readwrite', s => { s.clear(); const c = clean(o); for (const k in c) s.put(c[k], k); }); return true; } catch (e) { return false; } };
  const write = () => { timer = 0; if (ok && next) { const n = next; next = null; run('main', 'readwrite', s => s.put(n, 'now')).catch(() => {}); } };
  /* second copy of the records, a moment after every change; `inMain` is false when localStorage was full */
  const mirror = (json, inMain) => { if (!booted || !ok) return; next = { at: Date.now(), json, inMain }; if (!inMain) { clearTimeout(timer); write(); } else if (!timer) timer = setTimeout(write, 800); };
  const copies = async () => { if (!ok) return []; try { return (await all('copies')).map(([k, v]) => ({ at: k, why: v.why, n: v.n })).sort((a, b) => (a.at < b.at ? 1 : -1)); } catch (e) { return []; } };
  const copy = async (json, why, n) => { if (!ok) return; try { const at = new Date().toISOString(); await run('copies', 'readwrite', s => s.put({ json, why, n }, at)); const c = await copies(); for (const x of c.slice(KEEP)) await run('copies', 'readwrite', s => s.delete(x.at)); } catch (e) {} };
  const daily = async (json, n) => { const c = await copies(), d = new Date().toDateString(); if (!c.some(x => new Date(x.at).toDateString() === d)) await copy(json, 'day', n); };
  const read = async at => { const v = await run('copies', 'readonly', s => s.get(at)); return v ? v.json : null; };
  const dropCopies = async () => { if (ok) await run('copies', 'readwrite', s => s.clear()); };
  const erase = async () => { clearTimeout(timer); next = null; if (db) { for (const s of ['photos', 'voices', 'copies', 'main']) await run(s, 'readwrite', q => q.clear()).catch(() => {}); } ok = false; try { await caches.delete('sirasende-rem'); } catch (e) {} };
  const keep = async () => { try { return !!(navigator.storage && navigator.storage.persist && (await navigator.storage.persisted() || await navigator.storage.persist())); } catch (e) { return false; } };
  const kept = async () => { try { return !!(navigator.storage && navigator.storage.persisted && await navigator.storage.persisted()); } catch (e) { return false; } };
  addEventListener('pagehide', write);
  return { boot, photo, photos, allPhotos, voice, voices, allVoices, cleanV, mirror, copies, copy, daily, read, dropCopies, erase, keep, kept, clean, get ok() { return ok; } };
})();
