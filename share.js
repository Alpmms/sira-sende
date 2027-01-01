/* Locked sharing without a server. The specialist's device makes a key pair; families lock results with the public half.
   Only the device that holds the private half can open them. P-256 ECDH, HKDF-SHA-256, AES-256-GCM, a fresh sender key each time. */
(function (root) {
  'use strict';
  const C = () => { const c = root.crypto && root.crypto.subtle; if (!c) throw new Error('nocrypto'); return c; }, EC = { name: 'ECDH', namedCurve: 'P-256' }, te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; a.forEach(x => { o.set(x, i); i += x.length; }); return o; };
  const MAX = 3e7; /* refuse files that unpack to more than 30 MB */
  async function pipe(u, T, max = MAX) { const r = new Blob([u]).stream().pipeThrough(T).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) throw new Error('big'); out.push(value); } return cat(...out); }
  async function newKeys() { const k = await C().generateKey(EC, true, ['deriveBits']); return { pub: b64(new Uint8Array(await C().exportKey('raw', k.publicKey))), priv: await C().exportKey('jwk', k.privateKey) }; }
  const okPub = p => { try { const u = un64(p); return u.length === 65 && u[0] === 4; } catch (e) { return false; } };
  async function aes(priv, pub, salt, use) { const bits = await C().deriveBits({ name: 'ECDH', public: await C().importKey('raw', un64(pub), EC, false, []) }, priv, 256), h = await C().importKey('raw', bits, 'HKDF', false, ['deriveKey']); return C().deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: te.encode('sira-sende/1') }, h, { name: 'AES-GCM', length: 256 }, false, [use]); }
  /* layout: version, packed?, sender key 65, nonce 12, locked text. The first 78 bytes are authenticated too */
  async function lock(pub, obj) {
    if (!okPub(pub)) throw new Error('key'); let d = te.encode(JSON.stringify(obj)), z = 0; if (root.CompressionStream) { d = await pipe(d, new CompressionStream('deflate-raw')); z = 1; }
    const k = await C().generateKey(EC, true, ['deriveBits']), e = new Uint8Array(await C().exportKey('raw', k.publicKey)), iv = root.crypto.getRandomValues(new Uint8Array(12)), head = cat(new Uint8Array([1, z]), e, iv), key = await aes(k.privateKey, pub, cat(e, un64(pub)), 'encrypt');
    return 'SS1.' + b64(cat(head, new Uint8Array(await C().encrypt({ name: 'AES-GCM', iv, additionalData: head }, key, d))));
  }
  async function open(keys, text) {
    let u; try { u = un64(String(text).trim().slice(4)); } catch (e) { throw new Error('file'); } if (u.length < 96 || u[0] !== 1) throw new Error('file'); if (!keys) throw new Error('nokey');
    const head = u.slice(0, 79), e = head.slice(2, 67), iv = head.slice(67, 79); let d; try { const pv = await C().importKey('jwk', keys.priv, EC, false, ['deriveBits']), key = await aes(pv, b64(e), cat(e, un64(keys.pub)), 'decrypt'); d = new Uint8Array(await C().decrypt({ name: 'AES-GCM', iv, additionalData: head }, key, u.slice(79))); } catch (x) { throw new Error('nokey'); }
    if (u[1]) d = await pipe(d, new DecompressionStream('deflate-raw')); return JSON.parse(td.decode(d));
  }
  /* moving to another phone: everything in one file, locked with a code of 12 letters and digits (about 59 bits) made here, never chosen by a person */
  const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', BIG = 2e8, cleanCode = c => String(c).toUpperCase().replace(/[^0-9A-Z]/g, ''), newCode = () => { let s = ''; while (s.length < 12) for (const b of root.crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && s.length < 12) s += ABC[b % 31]; return s.replace(/(.{4})(?=.)/g, '$1-'); };
  const stretch = async (code, salt, use) => C().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 6e5 }, await C().importKey('raw', te.encode(cleanCode(code)), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, [use]);
  async function pack(code, obj) { let d = te.encode(JSON.stringify(obj)), z = 0; if (root.CompressionStream) { d = await pipe(d, new CompressionStream('deflate-raw'), BIG); z = 1; } const r = root.crypto.getRandomValues(new Uint8Array(28)), head = cat(new Uint8Array([1, z]), r); return 'SS2.' + b64(cat(head, new Uint8Array(await C().encrypt({ name: 'AES-GCM', iv: r.slice(16), additionalData: head }, await stretch(code, r.slice(0, 16), 'encrypt'), d)))); }
  async function unpack(code, text) { let u; try { u = un64(String(text).trim().slice(4)); } catch (e) { throw new Error('file'); } if (!/^SS2\./.test(String(text).trim()) || u.length < 47 || u[0] !== 1) throw new Error('file'); const head = u.slice(0, 30); let d; try { d = new Uint8Array(await C().decrypt({ name: 'AES-GCM', iv: head.slice(18), additionalData: head }, await stretch(code, head.slice(2, 18), 'decrypt'), u.slice(30))); } catch (e) { throw new Error('code'); } if (u[1]) d = await pipe(d, new DecompressionStream('deflate-raw'), BIG); return JSON.parse(td.decode(d)); }
  /* what kind of thing did somebody paste or open? */
  function read(s) { s = String(s).trim(); const m = s.match(/#(c|v)\.([\w.~%-]+)/); if (m && m[1] === 'c') { const [p, n, r] = m[2].split('.'); let name = '', relay = null; if (r) try { relay = JSON.parse(td.decode(un64(r))); } catch (e) {} try { name = td.decode(un64(n || '')).slice(0, 60); } catch (e) {} return okPub(p) && name ? { kind: 'connect', pub: p, name, ...(relay ? { relay } : {}) } : { kind: 'bad' }; } if (m) return { kind: 'locked', text: 'SS1.' + m[2] }; if (/^SS2\.[\w-]+$/.test(s)) return { kind: 'move', text: s }; if (/^SS1\.[\w-]+$/.test(s)) return { kind: 'locked', text: s }; try { return { kind: 'json', data: JSON.parse(s) }; } catch (e) { return { kind: 'bad' }; } }
  const X = { newKeys, lock, open, read, okPub, newCode, cleanCode, pack, unpack, card: (pub, name, relay) => `${pub}.${b64(te.encode(name))}${relay ? '.' + b64(te.encode(JSON.stringify(relay))) : ''}`, number: (pub, sha) => { const h = parseInt(sha(pub).slice(0, 12), 16) % 1e8; return String(h).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2'); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.Share = X;
})(typeof self !== 'undefined' ? self : globalThis);
