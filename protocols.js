/* Protocols as data. engine.js runs any object of this shape; docs/PROTOCOL-FORMAT.md describes it.
   {k:'…'} points to a string in i18n.js. A plain string is shown as written. */
(function (root) {
  const I = typeof module !== 'undefined' && module.exports ? require('./i18n.js') : root.I18N, k = x => ({ k: x });
  const err = [{ id: 'other', name: k('r.other'), counts: false }, { id: 'none', name: k('r.none'), counts: false, waits: true }];
  const say6 = (rows) => Object.fromEntries(I.LANGS.map((g, i) => [g, Object.fromEntries(Object.entries(rows).map(([id, v]) => [id, v[i]]))]));
  const wh = (id, ask, info, sd, notes) => ({
    schema: 1, id, builtin: true, example: true, name: k('p.' + id), source: [{ text: 'Sundberg, Loeb, Hale & Eigenheer (2002). Contriving establishing operations to teach mands for information.', doi: '10.1007/BF03392968' }], window: 5,
    session: { trials: [{ type: 'EO', n: 6 }, { type: 'AO', n: 4 }], apart: ['AO'] },
    types: { EO: { name: k('ty.need'), known: 1, unknown: 0, target: 'known', counted: true, note: k(notes[0]) }, AO: { name: k('ty.noneed'), known: 1, unknown: 0, target: 'known', counted: false, say: id === 'who' ? ['info'] : ['sd'], note: k(notes[1]) } },
    probe: { say: ['sd'] }, steps: [{ id: 'd0', name: k('st.d0'), say: ['sd', 'ask'], point: false }, { id: 'd5', name: k('st.d5'), say: ['sd'], point: false }],
    responses: { EO: [{ id: 'ask', name: k('r.askq'), counts: true, tap: 'ask', does: { probe: 'info', train: 'info', d0: 'infoPraise' } }, ...err.map(r => ({ ...r, does: { probe: 'remove', train: 'promptInfo' } }))], AO: [{ id: 'ok', name: k('r.aook'), counts: true, does: { probe: 'praise', train: 'praise' } }, { id: 'ask', name: k('r.asked'), counts: false, tap: 'ask', does: { probe: 'next', train: 'next' } }] },
    rules: { fadeAt: 100, dropAt: null, dropRun: 2, masteryPct: 100, masteryRun: 3 }, phases: { baselineMin: 3, genRun: 1, genPct: 100, maintDays: [28, 28], maintSessions: 3 },
    lines: say6({ sd, ask, info, praise: I.LANGS.map(g => I.SCRIPT[g].praise) })
  });
  const lines = keys => Object.fromEntries(I.LANGS.map(g => [g, Object.fromEntries(keys.map(x => [x, I.SCRIPT[g][x]]))]));
  const BUILTIN = {
    rt: {
      schema: 1, id: 'rt', builtin: true, name: k('p.rt'), source: [{ text: 'Koldas et al. (2024). Teaching reciprocal tacting to children with autism.', doi: '10.1002/bin.2069' }], window: 5, warmup: 2,
      session: { trials: [{ type: 'RT', n: 5 }], apart: [] }, types: { RT: { name: k('ty.cards'), known: 3, unknown: 0, target: 'known', counted: true } }, probe: { say: ['see'] },
      steps: [{ id: 'L4', name: k('st.L4'), say: ['see', 'q', 'full'], point: true }, { id: 'L3', name: k('st.L3'), say: ['see', 'q', 'part'], point: true }, { id: 'L2', name: k('st.L2'), say: ['see', 'q'], point: true }, { id: 'L1', name: k('st.L1'), say: ['see', 'q'], point: false }, { id: 'IND', name: k('st.IND'), say: ['see'], point: false }],
      responses: { RT: [{ id: 'ok', name: k('r.ok'), counts: true, tap: 'other', does: { probe: 'praise', train: 'praise' } }, { id: 'noframe', name: k('r.noframe'), counts: false, partial: true, does: { probe: 'next', train: 'next' } }, { id: 'same', name: k('r.same'), counts: false, tap: 'same', does: { probe: 'next', train: 'next' } }, ...err.map(r => ({ ...r, does: { probe: 'next', train: 'next' } }))] },
      rules: { fadeAt: 100, dropAt: 40, dropRun: 2, masteryPct: 80, masteryRun: 4 }, phases: { baselineMin: 3, genRun: 2, genPct: 80, maintDays: [21, 28], maintSessions: 3 }, lines: lines(['see', 'q', 'full', 'part', 'praise'])
    },
    mfi: {
      schema: 1, id: 'mfi', builtin: true, name: k('p.mfi'), source: [{ text: 'Koldas, Sahin & Lechago (2024). Teaching Turkish children to mand for information in the context of tact instruction.', doi: '10.1002/bin.2046' }], window: 5, mark: true,
      session: { trials: [{ type: 'EO', n: 7 }, { type: 'AO', n: 3 }], apart: ['AO'] },
      types: { EO: { name: k('ty.need'), known: 3, unknown: 1, target: 'unknown', counted: true }, AO: { name: k('ty.noneed'), known: 4, unknown: 0, target: 'none', counted: false, say: ['sd'], note: k('t.ao') } },
      probe: { say: ['sd'] }, steps: [{ id: 'd0', name: k('st.d0'), say: ['sd', 'ask'], point: false }, { id: 'd5', name: k('st.d5'), say: ['sd'], point: false }],
      responses: { EO: [{ id: 'mfi', name: k('r.mfi'), counts: true, tap: 'ask', does: { probe: 'info', train: 'info', d0: 'infoPraise' } }, { id: 'tact', name: k('r.tact'), counts: true, names: true, does: { probe: 'praise', train: 'praise' } }, ...err.map(r => ({ ...r, does: { probe: 'remove', train: 'promptInfo' } }))], AO: [{ id: 'ok', name: k('r.aook'), counts: true, does: { probe: 'praise', train: 'praise' } }, { id: 'mfi', name: k('r.aomfi'), counts: false, tap: 'ask', does: { probe: 'nameKnown', train: 'nameKnown' } }] },
      rules: { fadeAt: 100, dropAt: null, dropRun: 2, masteryPct: 100, masteryRun: 3 }, phases: { baselineMin: 3, genRun: 1, genPct: 100, maintDays: [28, 28], maintSessions: 3 }, lines: lines(['sd', 'ask', 'info', 'infoPl', 'praise'])
    },
    where: wh('where', ['Where is it?', 'Wo ist es?', 'C’est où ?', '¿Dónde está?', 'Nerede?', 'Где это?'], ['It is on the shelf.', 'Es ist auf dem Regal.', 'C’est sur l’étagère.', 'Está en el estante.', 'Rafta.', 'На полке.'], ['Look in the box.', 'Schau in die Kiste.', 'Regarde dans la boîte.', 'Mira en la caja.', 'Kutuya bak.', 'Посмотри в коробку.'], ['nt.where1', 'nt.where0']),
    who: wh('who', ['Who has it?', 'Wer hat es?', 'Qui l’a ?', '¿Quién lo tiene?', 'Kimde?', 'У кого это?'], ['Anna has it.', 'Anna hat es.', 'C’est Anna qui l’a.', 'Lo tiene Ana.', 'Ayşe’de.', 'У Анны.'], ['Someone has it.', 'Jemand hat es.', 'Quelqu’un l’a.', 'Alguien lo tiene.', 'Birine verdim.', 'Это сейчас у кого-то другого.'], ['nt.who1', 'nt.who0'])
  };
  const X = { BUILTIN, ACTIONS: ['praise', 'info', 'infoPraise', 'promptInfo', 'promptFull', 'nameKnown', 'next', 'remove'], ROLES: ['sd', 'see', 'q', 'full', 'part', 'ask', 'info', 'praise', 'x1', 'x2'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.Protocols = X;
})(typeof self !== 'undefined' ? self : this);
