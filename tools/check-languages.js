/* Language check: spelling with hunspell, punctuation and leftover-English checks. Run: node tools/check-languages.js */
const { execFileSync } = require('node:child_process'), I = require('../i18n.js'), D = require('../data.js'), R = require('../protocols.js');
const DIC = { en: 'en_US', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', tr: 'tr_TR', ru: 'ru_RU' };
I.LANGS.forEach((g, i) => {
  const all = [...Object.values(I.M).map(v => v[i]), ...D.LIB.map(c => { const w = D.word(c, g); return w.n + ' ' + w.a; }), ...Object.values(R.BUILTIN).flatMap(p => Object.values(p.lines[g]))];
  const text = all.join('\n').replace(/\{\w\}/g, ' ').replace(/[’]/g, "'").replace(/[“”„«»]/g, ' ');
  const out = execFileSync('hunspell', ['-d', DIC[g], '-i', 'utf-8', '-l'], { input: text, maxBuffer: 1e7 }).toString().split('\n').filter(Boolean);
  console.log(g, [...new Set(out)].join(' '));
});
const end = s => (s.match(/[.?!…:]$/) || [''])[0];
Object.entries(I.M).forEach(([k, v]) => { const e = v.map(end); if (new Set(e).size > 1) console.log('punctuation', k, e.join(' ')); v.forEach((x, i) => { if (i && x === v[0] && x.length > 8) console.log('same as English', k, I.LANGS[i], x); if (/ {2}|\s$|^\s/.test(x)) console.log('space', k, i); if (I.LANGS[i] === 'fr' && /[^\s\u00a0\u202f][?!;:](\s|$)/.test(x)) console.log('fr space', k, x); if (I.LANGS[i] === 'es' && (/\?/.test(x) !== /¿/.test(x))) console.log('es mark', k, x); }); });
