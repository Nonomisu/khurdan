// Chasse par rangs : ratios des rangs (tirages nombreux), oiseau, sans rang = pas de tirage, groupe : tirage après « avec qui »,
// commun à tout le groupe avec le meilleur rang, figé à la validation, registre du mois, prise rare une fois tous les 3 mois,
// onglet « Maître de chasse » (synthèse, rangs, oiseaux, jauges, passage de rang réservé à la joueuse de Shiruun).
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/chasse.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb');
const W = +(process.argv[2] || 420);
const ok = (cond, label) => { console.log((cond ? '  ok  ' : '  ÉCHEC ') + label); if (!cond) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.clock.setFixedTime(new Date('2026-12-02T14:00:00'));   // journée RP du 2 décembre (nouveau système)
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' }));
  await ctx.route('https://discord.com/api/webhooks/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m"}' }));
  const errs = [];
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' },
    'access/eden@test.fr': { player: 'eden', role: 'joueur' }, 'access/idriss@test.fr': { player: 'idriss', role: 'joueur' }, 'access/lou@test.fr': { player: 'lou', role: 'joueur' } };
  const open = async (name, email, first = false) => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.addInitScript(([n, e, s]) => { window.name = n; window.MOCK_EMAIL = e; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, email, first ? seed : null]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400);
    if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200);
    await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300);
    return p;
  };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')));
  const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const nono = await open('nono', 'nono@test.fr', true);
  const idr = await open('idriss', 'idriss@test.fr'), jyn = await open('jynette', 'jynette@test.fr');
  await nono.close();
  const txt = (p, s) => p.textContent(s);

  console.log('Ratios des rangs (20 000 tirages)');
  const st = await idr.evaluate(() => { const N = 20000, out = {};
    for (const r of HUNT_RANKS) { let fail = 0, rare = 0, n = {}, bad = 0, hardMulti = 0;
      for (let i = 0; i < N; i++) { const d = huntDraw(r, 't' + r.id + i, false, true);
        if (!d.catches.length) { fail++; continue; } if (d.rare) { rare++; if (d.catches.length !== 1 || d.catches[0].qty !== 1) bad++; continue; }
        const q = d.catches.reduce((a, c) => a + c.qty, 0); n[q] = (n[q] || 0) + 1;
        const names = d.catches.map(c => c.name), inSimple = names.every(x => r.simple[1].includes(x)), inHard = names.every(x => r.hard.includes(x));
        if (!inSimple && !inHard) bad++; if (r.multiSimple && !inSimple && q > 1) hardMulti++; }
      out[r.id] = { fail: fail / N, rare: rare / (N - fail), n, bad, hardMulti }; }
    return out; });
  const near = (a, b, t = .02) => Math.abs(a - b) <= t;
  ok(near(st.independant.fail, .5) && near(st.initie.fail, .3) && near(st.confirme.fail, .2) && near(st.avance.fail, .1) && near(st.mentor.fail, .05) && near(st.elite.fail, .01, .005), 'taux d\'échec : 50, 30, 20, 10, 5… 1 %');
  ok(Object.values(st).every(x => !x.bad), 'prises uniquement dans les listes du rang, prise rare toujours seule');
  ok(st.independant.rare === 0 && near(st.initie.rare, .1) && near(st.elite.rare, .1), 'prise rare : 1 chance sur 10 quand elle est possible (aucune pour Indépendant·e)');
  ok(Object.keys(st.independant.n).join() === '1' && Object.values(st).every(x => !x.hardMulti), 'Indépendant·e : une seule prise ; plusieurs prises seulement en prises simples aux rangs qui le précisent');
  const el = st.elite.n, eT = Object.values(el).reduce((a, b) => a + b, 0);
  ok(el[4] > 0 && !el[5], 'Élite : jusqu\'à 4 prises');
  const birds = await idr.evaluate(() => { const r = HUNT_RANKS.find(x => x.id === 'confirme'); CHASSE = null;
    let fail = 0, big = 0; for (let i = 0; i < 20000; i++) { const b = huntBirdDraw('altan', 'b' + i); if (!b.catches.length) fail++; else if (b.catches.some(c => BIRD_M.includes(c.name) && !BIRD_S.includes(c.name))) big++; }
    const tama = huntBirdDraw('tamachag', 'x'), none = huntBirdDraw('boroo', 'x'); return { fail: fail / 20000, big: big / (20000 - fail), tama: tama?.name, none }; });
  ok(near(birds.fail, .4) && near(birds.big, .25, .05), 'oiseau moyen d\'Altan (Confirmé) : 40 % d\'échec, proies moyennes possibles');
  ok(birds.tama === 'Aigle royal' && birds.none === null, 'oiseau de Tamachag ; Boroo sans oiseau');
  const rareOk = await idr.evaluate(() => { const iso = isoDay(rpDay); LEDGER['2026-11'] ||= {}; const keep = JSON.stringify(LEDGER);
    LEDGER['2026-11'].reaksa = { '1': { o: 1, e: 0, r: 1 } }; ledgerVer++; const a = huntRareOk('reaksa', iso), b = huntRareOk('tamachag', iso), c = huntRareOk('reaksa', '2027-03-15');
    Object.keys(LEDGER).forEach(k => delete LEDGER[k]); Object.assign(LEDGER, JSON.parse(keep)); ledgerVer++; return [a, b, c]; });
  ok(!rareOk[0] && rareOk[1] && rareOk[2], 'après une prise rare : plus de prise rare pendant 3 mois');

  console.log('Sur les fiches (Idriss : Reaksa et Boroo)');
  await idr.evaluate(() => go('reaksa')); await idr.waitForTimeout(300);
  await idr.evaluate(() => { const s = state.reaksa; s.checked.add('Chasse solo'); renderChar('reaksa'); }); await idr.waitForTimeout(200);
  const solo = await idr.evaluate(() => huntFor('reaksa', 'Chasse solo'));
  ok(solo.rank === 'elite' && solo.bird?.name === 'Faucon gerfaut', 'Reaksa en solo : ratios de Chasseuse d\'élite, son Faucon gerfaut chasse aussi');
  ok(await idr.locator('[data-hunt-mode]').count() === 0, 'plus de prise choisie à la main');
  ok((await txt(idr, '.act-wrap:has([data-act="Chasse solo"])')).includes('Chasseuse d\'élite') && (await txt(idr, '.act-wrap:has([data-act="Chasse solo"]) .hunt.bird')).includes('Faucon gerfaut'), 'affiché sur la fiche (ratios, oiseau)');
  await idr.evaluate(() => { go('boroo'); state.boroo.checked.add('Chasse solo'); renderChar('boroo'); }); await idr.waitForTimeout(200);
  ok((await txt(idr, '.act-wrap:has([data-act="Chasse solo"])')).includes('pas encore de rang de chasse'), 'Boroo sans rang : pas de tirage en solo');
  await idr.evaluate(() => { state.boroo.checked.delete('Chasse solo'); state.boroo.checked.add('Chasse en groupe'); renderChar('boroo'); }); await idr.waitForTimeout(200);
  ok((await txt(idr, '.act-wrap:has([data-act="Chasse en groupe"])')).includes('Indique avec qui'), 'chasse en groupe : tirage seulement une fois le groupe indiqué');
  await idr.evaluate(() => { setWith('boroo', 'Chasse en groupe', 'reaksa', true, true); setWith('boroo', 'Chasse en groupe', 'djokhodthai', true, true); renderChar('boroo'); }); await idr.waitForTimeout(200);
  const g1 = await idr.evaluate(() => huntFor('boroo', 'Chasse en groupe'));
  ok(g1.rank === 'elite' && g1.lead === 'reaksa' && g1.crew.join() === 'boroo,djokhodthai,reaksa' && !g1.bird, 'groupe : ratios du meilleur rang (Reaksa) ; Boroo n\'a pas d\'oiseau');
  ok((await txt(idr, '.act-wrap:has([data-act="Chasse en groupe"])')).includes('ratios du groupe : Chasseuse d\'élite (Reaksa)'), 'affiché : ratios du groupe');
  const g2 = await idr.evaluate(() => { state.reaksa.checked.add('Chasse en groupe'); setWith('reaksa', 'Chasse en groupe', 'boroo', true, true); setWith('reaksa', 'Chasse en groupe', 'djokhodthai', true, true); return huntFor('reaksa', 'Chasse en groupe'); });
  ok(JSON.stringify(g2.catches) === JSON.stringify(g1.catches) && g2.bird?.name === 'Faucon gerfaut', 'tirage commun : mêmes prises sur la fiche de Reaksa, avec son propre oiseau');

  console.log('Validation : tirage figé, registre');
  await idr.evaluate(() => { const s = state.boroo; s.mood ||= 'Calme'; go('boroo'); }); await idr.waitForTimeout(200);
  await idr.evaluate(() => document.getElementById('done-boroo').click()); await idr.waitForTimeout(2500);
  let d = await db(idr); const iso = await idr.evaluate(() => isoDay(rpDay)), ym = iso.slice(0, 7), dd = String(+iso.slice(8));
  const md = d[`days/boroo/months/${ym}`]?.[dd];
  ok(md?.done && md.huntRes?.['Chasse en groupe']?.lead === 'reaksa' && JSON.stringify(md.huntRes['Chasse en groupe'].catches) === JSON.stringify(g1.catches), 'tirage figé sur la fiche validée (huntRes)');
  const lg = d[`shared/chasse-${ym}`]?.boroo?.[dd];
  ok(lg && lg.o === 1 && JSON.stringify(lg.c || {}) === JSON.stringify(Object.fromEntries(g1.catches.map(c => [c.name, c.qty]))), 'registre du mois : sortie et prises de Boroo');
  await idr.evaluate(() => { CHASSE = huntDefaultsDoc(); CHASSE.ranks.reaksa = { rank: 'independant', since: '2026-11-30' }; renderChar('boroo'); });
  ok(JSON.stringify(await idr.evaluate(() => huntFor('boroo', 'Chasse en groupe').catches)) === JSON.stringify(g1.catches), 'après validation, un changement de rang ne change plus le tirage');
  await idr.evaluate(() => { CHASSE = null; });

  console.log('Maître de chasse (Jynette, joueuse de Shiruun)');
  await jyn.reload(); await jyn.waitForTimeout(1500); await jyn.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 });
  await jyn.evaluate(() => go('shiruun')); await jyn.waitForTimeout(300);
  ok(await jyn.locator('.tabs [data-go="chasse"]').count() === 1 && await jyn.evaluate(() => { go('taiga'); return !document.querySelector('.tabs [data-go="chasse"]'); }), 'onglet « Maître de chasse » sur la fiche de Shiruun seulement');
  await jyn.evaluate(() => go('chasse')); await jyn.waitForTimeout(400);
  ok((await txt(jyn, '.master-table')).includes('Boroo'), 'prises du mois : Boroo dans le tableau');
  ok(await jyn.locator('.hunter').count() >= 10 && (await txt(jyn, '.hunter[data-hunter="reaksa"] summary')).includes('Chasseuse d\'élite'), 'chasseurs classés, rang affiché');
  await jyn.evaluate(() => document.querySelector('.hunter[data-hunter="shiruun"]').open = true); await jyn.waitForTimeout(150);
  ok((await txt(jyn, '.hunter[data-hunter="shiruun"] summary')).includes('Maître de chasse') && await jyn.locator('[data-h-rank="shiruun"], [data-h-up="shiruun"]').count() === 0 && (await txt(jyn, '.hunter[data-hunter="shiruun"]')).includes('Rang unique'), 'Shiruun : rang unique « Maître de chasse », ni modifiable ni dépassable');
  ok(await jyn.evaluate(() => { const r = huntRankOf('shiruun'); return r.id === 'maitre' && r.fail === .01 && !huntNext('reaksa') && ![...document.querySelectorAll('[data-h-rank] option')].some(o => o.value === 'maitre'); }), 'mêmes ratios que l\'élite ; personne d\'autre ne peut l\'obtenir');
  await jyn.evaluate(() => document.querySelector('.hunter[data-hunter="taiga"]').open = true); await jyn.waitForTimeout(200);
  ok((await txt(jyn, '.hunter[data-hunter="taiga"]')).includes('Vers le rang Confirmée') && (await txt(jyn, '.hunter[data-hunter="taiga"]')).includes('Avoir chassé 100 gibiers en tout'), 'Taiga (Initiée) : conditions pour Confirmée');
  await click(jyn, '.hunter[data-hunter="taiga"] [data-g-add="taiga:total:10"]'); await jyn.waitForTimeout(300);
  await click(jyn, '.hunter[data-hunter="taiga"] [data-g-set="taiga:baras:1"]'); await jyn.waitForTimeout(600);
  d = await db(jyn);
  ok(d['shared/chasse']?.adj?.taiga?.total === 10 && d['shared/chasse'].adj.taiga.baras === 1 && d['shared/chasse'].ranks.reaksa.rank === 'elite', 'jauges avancées à la main (document créé avec les rangs de départ)');
  ok((await txt(jyn, '.hunter[data-hunter="taiga"]')).includes('10 / 100') && (await txt(jyn, '.hunter[data-hunter="taiga"]')).includes('✓ Fait'), 'jauge 10 / 100, condition « Fait »');
  await jyn.evaluate(() => document.querySelector('.hunter[data-hunter="buyan"]').open = true); await jyn.waitForTimeout(150);
  await click(jyn, '[data-h-up="buyan"]'); await jyn.waitForTimeout(200);
  ok((await txt(jyn, '.hunter[data-hunter="buyan"] .proj-confirm')).includes('Toutes les conditions ne sont pas remplies'), 'confirmation (conditions incomplètes signalées)');
  await click(jyn, '[data-h-up-ok="buyan"]'); await jyn.waitForTimeout(800);
  d = await db(jyn);
  ok(d['shared/chasse'].ranks.buyan.rank === 'avance' && d['news/rank:buyan:avance']?.to === 'eden' && d['news/rank:buyan:avance'].text === 'Buyan devient Avancée ! Passage de rang validé par le Maître de chasse.', 'Buyan passe Avancée, nouvelle pour Eden');
  await jyn.selectOption('[data-h-rank="buyan"]', ''); await jyn.waitForTimeout(500);
  ok(!(await db(jyn))['shared/chasse'].ranks.buyan, 'rang retiré');
  await jyn.evaluate(() => document.querySelector('.hunter[data-hunter="djokhodthai"]').open = true); await jyn.waitForTimeout(150);
  await jyn.fill('[data-h-bird="djokhodthai"][data-k="name"]', 'Hibou grand-duc'); await jyn.dispatchEvent('[data-h-bird="djokhodthai"][data-k="name"]', 'change'); await jyn.waitForTimeout(500);
  ok((await db(jyn))['shared/chasse'].birds.djokhodthai.name === 'Hibou grand-duc' && (await db(jyn))['shared/chasse'].birds.djokhodthai.size === 'petit', 'oiseau modifié');
  ok(await wide(jyn), 'pas de débordement horizontal');
  await idr.evaluate(() => go('chasse')); await idr.waitForTimeout(800);
  ok(await idr.locator('[data-h-rank], [data-g-add], [data-h-up]').count() === 0, 'les autres joueurs consultent sans rien modifier');
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
