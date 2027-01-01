/* Research tools around the sessions: test with real objects, who took part, scores of outside scales, the draw, and drafts of the study papers. */
window.makeField = x => {
  const { t, esc, I, S, E, D, P, btn, sel, sw, art, cur, live, tiers, pic, nm, dstr, dt, pc, today, toCsv, share, save, render, log, whoSel, txtEn, ask, dbtn, opt, ymd } = x;
  const RES = ['name', 'ask', 'other', 'none'], WH = ['home', 'school', 'out'], INFO = { age: ['2-3', '4-5', '6-7', '8-10', '11-13', '14+'], talk: ['none', 'words', 'phrases', 'sentences'], set: ['home', 'school', 'clinic'] };
  let run = null, mine = null, where = 'home';
  /* ---------- real objects ---------- */
  const trained = l => { const n = {}; l.sessions.forEach(s => s.plan.forEach(q => { const c = q.cards[q.target]; if (c) n[c] = (n[c] || 0) + 1; })); const a = Object.keys(n).sort((p, q) => n[q] - n[p]); return [...a, ...D.LIB.map(c => c.id).filter(c => !n[c])]; };
  const pct = o => Math.round(o.items.filter(i => i.r === 'name').length / o.items.length * 100), kindOf = l => (l.sessions.some(s => s.phase === 'training' && !s.stopped) ? 'after' : 'before');
  const table = l => `<div class="scroll"><table><thead><tr><th>${t('ro.when')}</th><th>${t('ro.where')}</th><th>${t('ro.named')}</th><th>${t('ro.asked')}</th></tr></thead><tbody>${(l.real || []).slice().reverse().map(o => `<tr><td>${dstr(dt(o.date))}<br><small>${t('ro.' + o.kind)}</small></td><td>${t('lf.' + o.where)}</td><td>${o.items.filter(i => i.r === 'name').length}/${o.items.length} <small>(${pc(pct(o))})</small><div class="meter t"><i style="width:${pct(o)}%"></i></div></td><td>${o.items.filter(i => i.r === 'ask').length}</td></tr>`).join('')}</tbody></table></div>`;
  function vReal() {
    const l = cur(); if (run && run.lid === l.id) { const c = run.ids[run.i]; return `<h1>${run.i + 1}/${run.ids.length}</h1><div class="two" style="margin-top:12px"><div class="robj">${pic(x.shown(l, c))}<b lang="${l.lang}">${esc(nm(l, c))}</b></div><div><p>${t('ro.do', { q: esc(x.askLine(l)) })}</p><p class="s">${t('ro.quiet')}</p><div class="form" style="gap:8px">${RES.map(r => `<button class="ans" data-a="ror" data-v="${r}">${t('ro.r.' + r, { x: esc(nm(l, c)) })}</button>`).join('')}</div><div class="row" style="margin-top:12px">${run.i ? btn('rou', t('undo'), 'plain') : ''}${btn('roq', t('cancel'), 'plain')}</div></div></div>`; }
    run = null; const ids = trained(l).slice(0, 24); if (!mine || mine.lid !== l.id) mine = { lid: l.id, a: ids.slice(0, 5) };
    return `<h1>${t('ro.t')}</h1><p>${t('ro.lead')}</p>${whoSel()}${(l.real || []).length ? table(l) : ''}<h2 style="margin-top:26px">${t('ro.pick')}</h2><p class="s">${t('ro.pickN')}</p><div class="opts sm">${ids.map(c => `<button data-a="roc" data-v="${esc(c)}" aria-pressed="${mine.a.includes(c)}"><span>${pic(x.shown(l, c))}</span><b lang="${l.lang}">${esc(nm(l, c))}</b></button>`).join('')}</div><div class="nar form" style="margin:16px 0">${sel('row', WH.map(w => [w, t('lf.' + w)]), where, t('ro.where'))}<p><b>${t('ro.' + kindOf(l))}</b></p></div><button class="btn go big" data-a="rog" ${mine.a.length < 3 ? 'disabled' : ''}>${t('begin')}</button>${S().learners.some(q => (q.real || []).length) ? `<p>${btn('rocsv', t('ro.csv'))}</p>` : ''}`;
  }
  const csvReal = () => toCsv([['learner', 'sample_learner', 'date', 'training', 'place', 'object', 'response', 'completed_sessions'], ...S().learners.flatMap(l => (l.real || []).flatMap(o => o.items.map(i => [l.code, +l.demo, o.date, o.kind, { home: 'home', school: 'school', out: 'outside' }[o.where], x.enWord(l, i.c), { name: 'named', ask: 'asked', other: 'other', none: 'no response' }[i.r], o.n])))]);
  /* ---------- who took part ---------- */
  function vSample() {
    const l = cur(), f = l.info || {}; return `<h1>${t('s.sample')}</h1><p>${t('sa.lead')}</p>${whoSel()}<div class="nar form">${Object.keys(INFO).map(k => sel('sa_' + k, [['', t('sa.none')], ...INFO[k].map(v => [v, k === 'age' ? t('sa.years', { n: v.replace('-', '–') }) : t(`sa.${k}.${v}`)])], f[k] || '', t('sa.' + k))).join('')}</div>
    <h2 style="margin-top:28px">${t('sc.t')}</h2><p>${t('sc.d')}</p>${(l.scales || []).length ? `<div class="list">${l.scales.map((s, i) => `<div><span class="grow"><b>${esc(s.name)}</b><br><small>${dstr(dt(s.date))}</small></span><b>${s.score}/${s.max}</b>${btn('scx', t('le.del'), 'plain del', i)}</div>`).join('')}</div>` : ''}<div class="nar form"><label class="f">${t('sc.name')}<input class="in" id="scn" maxlength="80"></label><div class="row"><label class="f">${t('sc.score')}<input class="in" id="scv" type="number" inputmode="decimal" style="width:120px"></label><label class="f">${t('sc.max')}<input class="in" id="scm" type="number" inputmode="decimal" style="width:120px"></label></div><div>${btn('sca', t('sc.add'), 'go')}</div></div><p style="margin-top:24px">${btn('sacsv', t('sa.csv'))}</p>`;
  }
  const csvSample = () => { const ls = S().learners.filter(l => !l.demo), L = ls.length ? ls : S().learners; return toCsv([['learner', 'sample_learner', 'age_band', 'spoken_language', 'setting', 'language_of_sessions', 'answer_mode', 'scale', 'scale_date', 'score', 'maximum'], ...L.flatMap(l => { const f = l.info || {}, h = [l.code, +l.demo, f.age ? f.age + ' years' : '', f.talk, f.set, l.lang, l.mode || 'speech']; return (l.scales || []).length ? l.scales.map(s => [...h, s.name, s.date, s.score, s.max]) : [[...h, '', '', '', '']]; })]); };
  /* ---------- checks for data that arrive from outside ---------- */
  const cleanInfo = o => { const r = {}; Object.keys(INFO).forEach(k => { if (o && INFO[k].includes(o[k])) r[k] = o[k]; }); return r; }, okD = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
  const cleanReal = a => (Array.isArray(a) ? a : []).slice(0, 300).filter(o => o && Number.isFinite(o.at) && okD(o.date) && WH.includes(o.where) && ['before', 'after'].includes(o.kind) && Array.isArray(o.items) && o.items.length && o.items.length < 30 && o.items.every(i => i && /^\w{1,24}$/.test(i.c) && RES.includes(i.r))).map(o => ({ at: o.at, date: o.date, where: o.where, kind: o.kind, n: Number.isInteger(o.n) ? o.n : 0, items: o.items.map(i => ({ c: i.c, r: i.r })) }));
  const cleanScales = a => (Array.isArray(a) ? a : []).slice(0, 100).filter(s => s && typeof s.name === 'string' && okD(s.date) && Number.isFinite(s.score) && Number.isFinite(s.max)).map(s => ({ name: s.name.slice(0, 80), date: s.date, score: s.score, max: s.max }));
  /* ---------- the draw ---------- */
  function lotBox() {
    const u = S().study, d = u.draw, ls = S().learners.filter(l => !l.demo), any = ls.some(l => l.sessions.length); if (ls.length < 2) return '';
    return `<div class="sheet" style="margin-top:22px"><h2>${t('dr.t')}</h2><p>${t('dr.d')}</p>${d ? `<div class="list">${d.list.map((q, i) => { const l = ls.find(z => z.id === q.id); return l ? `<div><span>${i + 1}. ${esc(l.code)}</span><b>${t('dr.base', { n: q.base })}</b></div>` : ''; }).join('')}</div><p class="s">${t('dr.seed', { n: d.seed, d: dstr(new Date(d.at)) })}</p>` : ''}${any ? `<p class="s">${t('pl.randNo')}</p>` : `<div class="nar form">${sel('drm', [[3, 3], [5, 5]], u.drm || 5, t('dr.min'))}</div><p>${btn('lot', t(d ? 'dr.again' : 'dr.go'), 'go')}</p>`}</div>`;
  }
  const baseOf = l => { const d = S().study.draw, q = d && d.list.find(z => z.id === l.id); return q ? q.base : 0; };
  /* ---------- drafts ---------- */
  let fl = null;
  const facts = () => { const u = S().study, ls = S().learners.filter(l => !l.demo), ids = [...new Set((ls.length ? ls : S().learners).map(l => l.proto))]; return { u, n: ls.length, P: ids.map(P) }; };
  const TR = k => { const { u, n, P: ps } = facts(), nm_ = ps.map(p => x.trName(p)).join('; '), src = [...new Set(ps.flatMap(p => (p.source || []).map(s => s.text + (s.doi ? ` doi:${s.doi}` : ''))))].join('\n  '), N = n || '[katılımcı sayısı]', T = u.name || '[çalışmanın adı]'; return {
    ethics: `ETİK KURUL BAŞVURUSU: TASLAK METİN
Köşeli ayraçları doldurun. Bu metin taslaktır; kurulunuzun kendi formu ve kuralları önceliklidir.

1. Çalışmanın adı: ${T}
2. Sorumlu araştırmacı ve kurum: [ad, unvan, kurum]
3. Amaç: ${nm_} protokol(ler)inin uygulama desteğiyle yürütülmesinin [hedef davranış] üzerindeki etkisini incelemek.
4. Dayanak:
  ${src}
  Uygulamanın kendisi bir çocukla henüz sınanmamıştır. Yararına ilişkin kanıt yoktur.
5. Desen: katılımcılar arası çoklu başlama/yoklama deseni. ${u.draw ? `Sıra ve başlama seansı sayısı kurayla belirlendi (tohum ${u.draw.seed}).` : 'Sıra ve başlama seansı sayısı kurayla belirlenecektir.'}
6. Katılımcılar: ${N}. Dahil etme ölçütleri: [yaş, dil düzeyi, ön koşul beceriler]. Dışlama ölçütleri: [...]
7. İşlem: her seansta ${ps.map(p => p.session.trials.reduce((a, q) => a + q.n, 0)).join(' veya ')} deneme, yaklaşık [..] dakika, haftada [..] gün. Çocuk yetişkinle karşılıklı oturur; telefon resimli kart gösterir.
8. Ölçüm: her deneme uygulayıcı tarafından kaydedilir. Seansların en az yüzde ${u.share} kadarı ikinci gözlemci tarafından puanlanır. Uygulama güvenirliği aynı seanslarda ölçülür. Genelleme gerçek nesnelerle sınanır.
9. Riskler: yorulma, sıkılma, ses ve ekrana duyarlılık. Önlemler: çocuk ekrandaki "Dur" ve "Mola" düğmelerini istediği an kullanır; ses ve hareket başta kapalıdır; çocuğun isteksizliği sözlü olmasa da seans biter.
10. Onay: veliden yazılı aydınlatılmış onam, çocuktan resimli onay alınır. Çocuğun onayı her seansta yeniden sorulur.
11. Kişisel veri: uygulama hesap açmaz, sunucuya veri göndermez. Çocuk yalnız kodla kaydedilir; kod anahtarı [yer] içinde ayrı saklanır. Veri araştırmacıya şifreli gönderilir. Sağlık verisi özel nitelikli kişisel veridir; işleme şartı ve saklama süresi: [...]
12. Çekilme: aile veya çocuk gerekçe göstermeden çekilebilir; istenirse verisi silinir.
13. Çıkar çatışması ve destek: [...]
14. Otizmli bireylerin katkısı: [çalışmanın amacına ve materyale kim, nasıl görüş verdi?]
`, parent: `VELİ BİLGİLENDİRİLMİŞ ONAM FORMU: TASLAK

Çalışma: ${T}
Araştırmacı: [ad, kurum, telefon, e-posta]

Sayın veli,
Çocuğunuzu bir araştırmaya davet ediyoruz. Karar vermeden önce lütfen bu sayfayı okuyun ve aklınıza takılanı sorun.

Ne yapacağız? Çocuğunuz bir yetişkinle resimli kartlara bakacak, sırayla konuşacak. Bir seans yaklaşık [..] dakika sürer. Haftada [..] gün, toplam [..] hafta çalışacağız. Bazı seansları ikinci bir kişi izleyecek.

Çocuğuma yararı olur mu? Bilmiyoruz. Yöntemler yayımlanmış araştırmalara dayanıyor, ama bu uygulama yeni. Araştırma bunu öğrenmek için yapılıyor.

Riski var mı? Çocuğunuz yorulabilir ya da sıkılabilir. Ekranda "Dur" ve "Mola" düğmeleri var. İstediği an bırakabilir, hiçbir şey kaybetmez.

Bilgiler ne olacak? Çocuğunuzun adı uygulamaya yazılmaz, yalnız bir kod kullanılır. Bilgiler [süre] saklanır, sonra silinir. Yayınlarda çocuğunuz tanınmaz.

Vazgeçebilir miyim? Evet, istediğiniz an ve neden söylemeden. Aldığınız hizmet bundan etkilenmez. İsterseniz kayıtlar silinir.

Video çekilmesine   ( ) izin veriyorum   ( ) izin vermiyorum
Kodlanmış verinin başka araştırmalarda kullanılmasına   ( ) izin veriyorum   ( ) izin vermiyorum

Çocuğun kodu: ____________
Velinin adı ve imzası: ______________________   Tarih: ____________
Araştırmacının imzası: ______________________   Tarih: ____________

Etik kurul: [kurul adı, karar no, tarih, iletişim]
`, prereg: `ÖN KAYIT: TASLAK (örneğin osf.io için)

Başlık: ${T}
Araştırma sorusu: [...]
Desen: katılımcılar arası çoklu başlama/yoklama.
Protokol(ler): ${nm_}
${ps.map(p => `  ${x.trName(p)} dosya parmak izi: ${x.pfp(p)}`).join('\n')}
Katılımcı sayısı: ${N}. Dahil etme ve dışlama ölçütleri: [...]
Rastgele atama: ${u.draw ? `sıra ve başlama seansı sayısı; tohum ${u.draw.seed}; sayılar ${u.draw.list.map(q => q.base).join(', ')}.` : '[uygulamada kura çekin]'}
Ana sonuç: ipuçsuz öğretim seanslarında doğru yüzdesi.
İkincil sonuçlar: gerçek nesneyle genelleme, izleme, gerçek hayatta kullanım bildirimleri, sosyal geçerlik ölçeği [ad].
Ölçüt: ${ps.map(p => { const r = { ...p.rules, ...opt(p.id) }; return `%${r.masteryPct} veya üstü, art arda ${r.masteryRun} seans`; }).join('; ')}.
Gözlemciler arası uyum ve uygulama güvenirliği: seansların en az yüzde ${u.share} kadarı.
Çözümleme: görsel analiz (düzey, eğilim, değişkenlik), koruyucu çift ölçüt, NAP ve Tau-U.
Önceden kararlaştırılan dışlama nedenleri: [...]
Durdurma kuralı: [...]
Çalışma planı parmak izi: ${u.reg ? u.reg.fp : x.plan()}
Sapmalar: uygulamadaki değişiklik günlüğünden aynen bildirilecektir.
` }[k]; };
  const EN = k => { const { u, n, P: ps } = facts(), nm_ = ps.map(p => txtEn(p.name)).join('; '), src = [...new Set(ps.flatMap(p => (p.source || []).map(s => s.text + (s.doi ? ` doi:${s.doi}` : ''))))].join('\n  '), N = n || '[number]', T = u.name || '[title]'; return {
    ethics: `ETHICS APPLICATION: DRAFT TEXT
Fill in the square brackets. This is a draft; your committee's own form and rules come first.

1. Title: ${T}
2. Principal investigator and institution: [...]
3. Aim: to examine the effect of running ${nm_} with the support of an app on [target behaviour].
4. Background:
  ${src}
  The app itself has not been tested with a child. There is no evidence of benefit.
5. Design: multiple baseline/probe across participants. ${u.draw ? `Order and number of baseline sessions were drawn at random (seed ${u.draw.seed}).` : 'Order and number of baseline sessions will be drawn at random.'}
6. Participants: ${N}. Inclusion criteria: [age, language, prerequisite skills]. Exclusion criteria: [...]
7. Procedure: ${ps.map(p => p.session.trials.reduce((a, q) => a + q.n, 0)).join(' or ')} trials per session, about [..] minutes, [..] days a week. Child and adult sit face to face; the phone shows picture cards.
8. Measurement: the adult records every trial. A second observer scores at least ${u.share}% of sessions, including procedural fidelity. Generalization is tested with real objects.
9. Risks: tiredness, boredom, sensitivity to sound or screens. Safeguards: the child can press "All done" or "Break" at any moment; sound and movement are off at first; a session also ends when the child shows unwillingness without words.
10. Consent: written informed consent from a parent, picture-supported assent from the child, asked again before every session.
11. Personal data: no account, no server. Children are recorded by code only; the key is kept separately in [place]. Data reach the researcher encrypted. These are health data; legal basis and retention: [...]
12. Withdrawal: family or child may withdraw without a reason; data are deleted on request.
13. Conflicts of interest and funding: [...]
14. Involvement of autistic people: [who advised on the aims and materials, and how?]
`, parent: `PARENT INFORMATION AND CONSENT: DRAFT

Study: ${T}
Researcher: [name, institution, phone, e-mail]

Dear parent,
We would like to invite your child to a study. Please read this page and ask anything you like before you decide.

What will happen? Your child will look at picture cards with an adult and take turns to talk. One session takes about [..] minutes. We will meet [..] days a week for [..] weeks. A second person will watch some sessions.

Will it help my child? We do not know. The methods come from published research, but this app is new. The study is done to find out.

Is there a risk? Your child may get tired or bored. There are "All done" and "Break" buttons on the screen. Your child can stop at any moment and loses nothing.

What happens to the information? Your child's name is not entered in the app, only a code. Information is kept for [time] and then deleted. Your child cannot be recognised in publications.

Can we change our minds? Yes, at any time and without a reason. The services you receive will not change. Records are deleted if you wish.

Video recording   ( ) I agree   ( ) I do not agree
Use of the coded data in other research   ( ) I agree   ( ) I do not agree

Child's code: ____________
Parent's name and signature: ______________________   Date: ____________
Researcher's signature: ______________________   Date: ____________

Ethics committee: [name, decision number, date, contact]
`, prereg: `PREREGISTRATION: DRAFT (for example for osf.io)

Title: ${T}
Research question: [...]
Design: multiple baseline/probe across participants.
Protocol(s): ${nm_}
${ps.map(p => `  ${txtEn(p.name)} file fingerprint: ${x.pfp(p)}`).join('\n')}
Participants: ${N}. Inclusion and exclusion criteria: [...]
Randomization: ${u.draw ? `order and number of baseline sessions; seed ${u.draw.seed}; numbers ${u.draw.list.map(q => q.base).join(', ')}.` : '[make the draw in the app]'}
Primary outcome: per cent correct in unprompted training sessions.
Secondary outcomes: generalization to real objects, maintenance, reported real-life use, social validity scale [name].
Mastery: ${ps.map(p => { const r = { ...p.rules, ...opt(p.id) }; return `${r.masteryPct}% or more in ${r.masteryRun} consecutive sessions`; }).join('; ')}.
Interobserver agreement and procedural fidelity: at least ${u.share}% of sessions.
Analysis: visual analysis (level, trend, variability), conservative dual criterion, NAP and Tau-U.
Exclusion reasons decided beforehand: [...]
Stopping rule: [...]
Study plan fingerprint: ${u.reg ? u.reg.fp : x.plan()}
Deviations will be reported from the app's change log.
` }[k]; };
  function vForms() { if (!fl) fl = S().ui === 'tr' ? 'tr' : 'en'; return `<h1>${t('s.forms')}</h1><p>${t('fo.lead')}</p><div class="nar form">${sel('fol', [['tr', 'Türkçe'], ['en', 'English']], fl, t('le.lang'))}</div><div class="list">${['ethics', 'parent', 'prereg'].map(k => `<button class="li" data-a="fo" data-v="${k}">${t('fo.' + k)}</button>`).join('')}</div><div class="item pkb"><img class="art" alt="" src="ui/k_done.webp"><div class="grow"><h2>${t('fo.child')}</h2><p>${t('fo.childD')}</p>${window.self === window.top ? btn('fop', t('fo.print'), 'go') : ''}</div></div>`; }
  function assent() { const l = cur(), L = I.LANGS.indexOf(l.lang), g = k => esc(I.M[k][L]); return `<h1>${g('as.t')}</h1>${[['duo', 'as.1'], ['speak', 'as.2'], ['k_break', 'as.3'], ['k_done', 'as.4']].map(([im, k]) => `<div class="asr"><img alt="" src="ui/${im}.webp"><p>${g(k)}</p></div>`).join('')}<p class="asq">${g('as.q')}</p><div class="asf"><figure><b>✓</b><figcaption>${g('as.y')}</figcaption></figure><figure><b>✗</b><figcaption>${g('as.n')}</figcaption></figure></div>`; }
  const K = true, A = {
    roc(v) { mine.a = mine.a.includes(v) ? mine.a.filter(q => q !== v) : [...mine.a, v].slice(-10); }, rog() { const l = cur(); run = { lid: l.id, ids: E.shuffle(mine.a, Math.random), i: 0, r: [], kind: kindOf(l) }; }, roq() { run = null; }, rou() { run.i--; run.r.pop(); },
    ror(v) { const l = cur(); run.r.push({ c: run.ids[run.i], r: v }); if (++run.i < run.ids.length) return; (l.real = l.real || []).push({ at: Date.now(), date: today(), where, kind: run.kind, n: live(l).length, items: run.r }); run = null; }, rocsv() { share(t('ro.csv'), csvReal(), 'real-objects.csv', 'text/csv'); return K; },
    sca() { const q = i => document.getElementById(i), n = q('scn').value.trim(), v = parseFloat(q('scv').value), m = parseFloat(q('scm').value); if (!n) { q('scn').focus(); return K; } if (!Number.isFinite(v)) { q('scv').focus(); return K; } if (!Number.isFinite(m) || m < v) { q('scm').focus(); return K; } const l = cur(); (l.scales = l.scales || []).push({ name: n, date: today(), score: v, max: m }); }, scx(v) { cur().scales.splice(+v, 1); }, sacsv() { share(t('sa.csv'), csvSample(), 'participants.csv', 'text/csv'); return K; },
    lot() { const u = S().study, d = S().learners.filter(l => l.demo), ls = S().learners.filter(l => !l.demo), seed = Math.floor(Math.random() * 2 ** 31), list = E.lots(ls.map(l => l.id), u.drm || 5, seed), by = new Map(ls.map(l => [l.id, l])); u.draw = { at: new Date().toISOString(), seed, min: u.drm || 5, list }; S().learners = [...d, ...list.map(q => by.get(q.id))]; log('order', list.map(q => `${by.get(q.id).code}: ${q.base}`).join(', ')); },
    fo(v) { share(t('fo.' + v), (fl === 'tr' ? TR : EN)(v), `${{ ethics: 'etik-ethics', parent: 'veli-parent', prereg: 'on-kayit-preregistration' }[v]}.txt`, 'text/plain'); return K; },
    fop() { let p = document.getElementById('print'); if (!p) { p = document.createElement('div'); p.id = 'print'; document.body.append(p); } p.className = 'rep ass'; p.lang = cur().lang; p.innerHTML = assent(); Promise.all([...p.querySelectorAll('img')].map(i => (i.decode ? i.decode().catch(() => {}) : 0))).then(() => print()); return K; }
  };
  return { A, vReal, vSample, vForms, lotBox, baseOf, table, cleanInfo, cleanReal, cleanScales, change: e => { const l = cur(); if (e.id === 'row') { where = e.value; return true; } if (e.id === 'drm') { S().study.drm = +e.value; return true; } if (e.id === 'fol') { fl = e.value; return true; } if (/^sa_/.test(e.id)) { l.info = { ...(l.info || {}), [e.id.slice(3)]: e.value || undefined }; return true; } return false; } };
};
