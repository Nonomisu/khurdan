// Inventaire des personnages : bouton « sac », fenêtre à part, objets déjà saisis dans la fiche, ajout, quantité, retrait,
// potion prise dans le stock de Cheyenne (décomptée, sans prise en double), lecture seule pour les autres, usage noté par le MJ.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/inventaire.js [largeur]   (SHOTS=dossier : captures)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420), SHOTS = process.env.SHOTS;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(), errs = [];
  const seed = { ...Object.fromEntries(['nono', 'jynette', 'eden'].map(p => [`access/${p}@test.fr`, { player: p, role: p === 'nono' ? 'admin' : 'joueur' }])),
    'days/taiga/months/fiche': { pv: '8', destin: '1', equip: 'Léger', stats: { dex: { v: '+200' } }, comp: [{ n: 'Pistage', v: '+300' }], inv: [{ n: 'Flèches', q: '12' }, { n: 'Antidote', q: '1' }, { n: 'Corde', q: 'deux rouleaux' }] },
    'days/tamachag/months/fiche': { pv: '9' } };
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, ...(SHOTS ? { deviceScaleFactor: 2 } : {}) }); ctx.setDefaultTimeout(6000);
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  if (!SHOTS) await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  const open = async n => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(n + ' : ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|ERR_/.test(m.text())) errs.push(n + ' : ' + m.text()); });
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [n, seed]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200); await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); return p; };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')));
  const items = async p => (await db(p))['shared/inventaires']?.taiga?.items || {};
  const fiche = async (p, id) => { await p.evaluate(x => go(x), id); await p.waitForTimeout(100); await p.evaluate(() => document.querySelector('.tabs [data-view="fiche"]').click()); await p.waitForTimeout(400); };
  const fits = p => p.evaluate(() => { const d = document.querySelector('.inv-win'), r = d.getBoundingClientRect(), B = d.querySelector('.inv-body'); return document.documentElement.scrollWidth <= innerWidth && r.left >= 0 && r.right <= innerWidth && B.scrollWidth <= B.clientWidth; });
  const shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${n}-${W}.png` }); };
  const T = (p, s) => p.textContent(s), li = n => `.inv-list li:has(b:text-is("${n}"))`;
  const jyn = await open('jynette'), nono = await open('nono');

  await fiche(jyn, 'taiga');
  const g = await jyn.evaluate(() => { const s = document.querySelector('.inv-sac').getBoundingClientRect(), d = document.querySelector('.fp-jeu summary').getBoundingClientRect(), h = document.querySelector('.fp-jeu .fp-hint').getBoundingClientRect(); return { l: s.top >= d.top && s.bottom <= d.bottom + 2, w: s.width, h: s.height, libre: h.right <= s.left, bas: d.height }; });
  ok(g.l && g.w >= 44 && g.h >= 44 && g.libre && g.bas < 60, 'bouton « sac » sur la ligne de « Fiche de jeu », sans rien recouvrir ' + JSON.stringify(g));
  await jyn.locator('.fp-jeu').scrollIntoViewIfNeeded(); await shot(jyn, 'sac'); if (SHOTS) await jyn.locator('.fp-jeu').screenshot({ path: `${SHOTS}/sac-zoom-${W}.png` });
  const y0 = await jyn.evaluate(() => scrollY); await jyn.click('.inv-sac');
  ok(!(await jyn.$('.fp-jeu details[open]')) && await jyn.isVisible('.inv-win'), 'fenêtre à part, la fiche de jeu ne se déplie pas');
  ok(await jyn.locator('.inv-list li').count() === 3 && await jyn.inputValue(li('Flèches') + ' .inv-num') === '12' && /deux rouleaux/.test(await T(jyn, li('Corde'))), 'objets déjà saisis dans la fiche repris');
  ok(!(await db(jyn))['shared/inventaires'], 'ouvrir n\'écrit rien');
  await jyn.fill('[data-inv-f="name"]', SHOTS ? 'Amulette de Nhaama' : '<i>Amulette</i>'); await jyn.press('[data-inv-f="name"]', 'Enter');
  ok(await jyn.locator('.inv-list li').count() === 4 && !(await jyn.$('.inv-list i')) && await jyn.evaluate(() => document.activeElement.dataset.invF === 'name'), 'objet ajouté, texte affiché tel quel, champ prêt pour le suivant');
  await jyn.click(li('Flèches') + ' [data-inv="less"]'); await jyn.fill(li('Corde') + ' .inv-num', '5'); await jyn.click(li('Flèches') + ' [data-inv="less"]'); await jyn.waitForTimeout(200);
  let it = await items(jyn); ok(it.f_fleches.q === 10 && it.f_corde.q === 5, 'quantités : bouton et saisie directe, sans clic perdu');
  await jyn.fill('[data-inv-f="name"]', 'flèches'); await jyn.fill('[data-inv-f="n"]', '3'); await jyn.click('.inv-add .inv-go'); await jyn.waitForTimeout(100);
  ok((await items(jyn)).f_fleches.q === 13 && await jyn.locator('.inv-list li').count() === 4, 'même objet : quantités additionnées');
  await jyn.fill(li('Corde') + ' .inv-num', '0'); await jyn.press(li('Corde') + ' .inv-num', 'Enter'); await jyn.click(li('Corde') + ' [data-inv="drop"]'); await jyn.waitForTimeout(100);
  ok(await jyn.locator('.inv-list li').count() === 3 && (await db(jyn))['days/taiga/months/fiche'].inv.length === 3, 'objet retiré du sac, ancienne liste de la fiche intacte');

  // Stock de Cheyenne : une ligne d'icônes, pas de liste déroulante.
  ok(!(await jyn.$('.inv-win select, .inv-win details')) && await jyn.evaluate(() => document.querySelector('.inv-stock').offsetHeight) < 170, 'stock de Cheyenne : bande compacte, rien de déroulant');
  await jyn.click('.inv-pot[data-k="antidote"]'); await jyn.waitForTimeout(80); ok(/Neutralise 1 poison/.test(await T(jyn, '.inv-pick')) && await fits(jyn), 'potion choisie : effet et bouton « Prendre »'); await shot(jyn, 'inventaire');
  await jyn.click('[data-inv="take"]'); await jyn.waitForTimeout(400); let d = await db(jyn);
  ok(d['shared/potions'].stock.antidote === 1 && (await items(jyn)).p_antidote.q === 2, 'antidote : stock 2 → 1, inventaire 1 → 2');
  const lg = Object.values(d['shared/potions'].log); ok(lg.length === 1 && lg[0].c === 'taiga' && lg[0].p === 'jynette', 'prise notée dans l\'historique de Cheyenne');
  await jyn.click('.inv-pot[data-k="bandages"]'); await jyn.evaluate(() => { const b = document.querySelector('[data-inv="take"]'); b.click(); b.click(); }); await jyn.waitForTimeout(400);
  ok((await db(jyn))['shared/potions'].stock.bandages === 1 && (await items(jyn)).p_bandages.q === 1, 'double appui : une seule potion prise');
  await jyn.click('.inv-pot[data-k="lumiere"]'); await nono.evaluate(() => { const x = JSON.parse(localStorage.getItem('mockdb')); x['shared/potions'].stock.lumiere = 0; localStorage.setItem('mockdb', JSON.stringify(x)); });
  await jyn.waitForTimeout(300); ok(!(await jyn.$('.inv-pot[data-k="lumiere"], .inv-pick')), 'dernière potion prise ailleurs : elle disparaît en direct');
  const r = await jyn.evaluate(async () => { const a = await RP_SYNC.potTake('lumiere', 'zz', { pot: 'lumiere', c: 'taiga', p: 'jynette', at: 1 }, null); return a; });
  ok(r === false && !(await items(jyn)).p_lumiere, 'stock vide : rien n\'est pris ni ajouté');
  await jyn.click('[data-inv="close"]'); ok(await jyn.evaluate(() => scrollY) === y0, 'fenêtre fermée : la page n\'a pas bougé');

  // Page des potions : la prise arrive aussi dans l'inventaire.
  await jyn.evaluate(() => go('potions')); await jyn.waitForTimeout(150); await jyn.evaluate(() => document.querySelector('#pot-cataplasme [data-pot-take]').click()); await jyn.waitForTimeout(100);
  if (await jyn.$('#pot-cataplasme [data-pot-char]')) { await jyn.evaluate(() => { const s = document.querySelector('#pot-cataplasme [data-pot-char]'); s.value = 'taiga'; s.dispatchEvent(new Event('change', { bubbles: true })); }); }
  await jyn.evaluate(() => document.querySelector('#pot-cataplasme [data-pot-take-ok]').click()); await jyn.waitForTimeout(400);
  ok((await items(jyn)).p_cataplasme?.q === 1, 'prise depuis la page des potions : rangée dans l\'inventaire');

  // Lecture seule pour les autres, puis usage noté par le MJ.
  await fiche(nono, 'taiga'); await nono.click('.inv-sac'); await nono.waitForTimeout(100);
  ok(!(await nono.$('.inv-win input, .inv-stock, [data-inv="less"]')) && /× 13/.test(await T(nono, li('Flèches'))), 'autre joueur : visible, sans modification possible'); ok(await fits(nono), 'pas de débordement'); await shot(nono, 'inventaire-lecture');
  await nono.evaluate(() => invSave('taiga', { f_fleches: null })); ok((await items(nono)).f_fleches, 'écriture refusée chez un autre joueur');
  await nono.click('[data-inv="close"]');
  await fiche(jyn, 'taiga'); await jyn.click('.inv-sac'); await jyn.fill('[data-inv-f="name"]', 'Sel');
  await nono.click('[data-mj-slot="taiga"] button'); const c = '.mj-card[data-card="taiga"]'; await nono.click(`${c} [data-mj="luse"][data-k="p_antidote"]`); await nono.waitForTimeout(300);
  ok((await items(nono)).p_antidote.q === 1 && /Objet utilisé : Antidote/.test(await T(nono, c + ' .mj-last')) && /Antidote × 11\/2 consommé/.test(await T(nono, c + ' .mj-part')) && !(await nono.$(c + ' .mj-used')), 'MJ : usage décompté de l\'inventaire');
  ok(await T(jyn, li('Antidote') + ' .inv-num') === '1' && await jyn.inputValue('[data-inv-f="name"]') === 'Sel' && /Dernier usage noté par le MJ \(Nono\) : Antidote/.test(await T(jyn, '.inv-body')), 'joueuse : à jour en direct, saisie en cours gardée');
  await jyn.click('[data-inv="close"]'); await nono.locator(c + ' .mj-own').scrollIntoViewIfNeeded(); await shot(nono, 'mj');
  ok(await nono.evaluate(() => document.querySelector('.mj-body').scrollWidth <= document.querySelector('.mj-body').clientWidth), 'volet MJ : pas de débordement');
  await nono.click(c + ' [data-mj="end"]'); await nono.click(c + ' [data-mj="end"]'); await nono.waitForTimeout(200);
  ok(!(await db(nono))['shared/partie'].taiga && (await items(nono)).p_antidote.q === 1, 'fin d\'utilisation : l\'usage reste décompté');

  // Consommé : 1 sur 2 marqué sans barrer ; tout consommé : barré, au choix du joueur de remettre (potion : prise dans le stock) ou de retirer.
  const out = '.inv-list li.inv-out', use = (k, n = 1) => nono.evaluate(async ([k, n]) => { for (let i = 0; i < n; i++) await invUse('taiga', k, -1); }, [k, n]), stock = async k => (await db(jyn))['shared/potions'].stock[k];
  await nono.click('.inv-sac'); await nono.waitForTimeout(100); ok(/1\/2 consommé/.test(await T(nono, li('Antidote'))) && !(await nono.$(out)) && !(await nono.$('.inv-list button')) && await nono.locator(li('Antidote') + ' .inv-pips u').count() === 1, 'après l\'événement : « 1/2 consommé » sans barrer, sans bouton chez les autres'); await nono.click('[data-inv="close"]');
  await fiche(jyn, 'taiga'); await jyn.click('.inv-sac'); await use('p_bandages'); await jyn.waitForTimeout(200);
  ok(await T(jyn, out + ' b') === 'Bandages' && await jyn.$eval(out + ' b', e => getComputedStyle(e).textDecorationLine) === 'line-through' && /Consommé · 1 en stock/.test(await T(jyn, out)) && await fits(jyn), 'dernier exemplaire consommé : barré en direct, stock indiqué'); await shot(jyn, 'consomme');
  await jyn.click(out + ' [data-inv="back"]'); await jyn.waitForTimeout(300); it = await items(jyn); ok(it.p_bandages.q === 1 && !it.p_bandages.u && await stock('bandages') === 0, 'potion remise : empruntée au stock de Cheyenne (1 → 0)');
  await use('p_bandages'); await jyn.waitForTimeout(200); ok(await jyn.isDisabled(out + ' [data-inv="back"]') && /plus en stock/.test(await T(jyn, out)), 'plus de stock : on ne peut pas remettre');
  await jyn.click(out + ' [data-inv="drop"]'); await jyn.waitForTimeout(150); ok(!(await items(jyn)).p_bandages && !(await jyn.$(out)), 'retirer : l\'objet quitte le sac');
  const s0 = await stock('antidote'); await jyn.click(li('Antidote') + ' [data-inv="back"]'); await jyn.waitForTimeout(300); it = await items(jyn);
  ok(it.p_antidote.q === 2 && !it.p_antidote.u && await stock('antidote') === s0 - 1, 'une potion sur deux remise : prise dans le stock');
  ok(await jyn.isDisabled(li('Antidote') + ' [data-inv="more"]'), '« + » sur une potion : impossible sans stock');
  await use('p_antidote', 2); await nono.evaluate(() => { const x = JSON.parse(localStorage.getItem('mockdb')); x['shared/potions'].stock.antidote = 1; localStorage.setItem('mockdb', JSON.stringify(x)); }); await jyn.waitForTimeout(300);
  ok(await T(jyn, out + ' b') === 'Antidote × 2', 'deux sur deux : barré'); await jyn.click(out + ' [data-inv="back"]'); await jyn.waitForTimeout(300); it = await items(jyn);
  ok(it.p_antidote.q === 1 && it.p_antidote.u === 1 && await stock('antidote') === 0, 'deux consommées, une seule en stock : une remise, l\'autre reste marquée');
  await jyn.click(li('Antidote') + ' [data-inv="drop"]'); await jyn.waitForTimeout(150); it = await items(jyn); ok(it.p_antidote.q === 1 && !it.p_antidote.u, 'retirer : seul ce qui est consommé part');
  await use('f_fleches', 3); await jyn.waitForTimeout(200); const p0 = JSON.stringify((await db(jyn))['shared/potions']); await jyn.click(li('Flèches') + ' [data-inv="back"]'); await jyn.waitForTimeout(150);
  ok((await items(jyn)).f_fleches.q === 13 && JSON.stringify((await db(jyn))['shared/potions']) === p0, 'objet ordinaire remis : le stock ne bouge pas');
  ok(await nono.evaluate(() => invUse('taiga', 'p_antidote', 1)) === false, 'annulation refusée une fois le choix fait par la joueuse'); await jyn.click('[data-inv="close"]');

  // Fiche sans « Fiche de jeu », ou jamais remplie : le sac reste accessible.
  await fiche(jyn, 'tsewang').catch(() => {}); ok(await jyn.isVisible('.inv-bar'), 'fiche vide : bouton « Inventaire »'); await jyn.locator('.inv-bar').scrollIntoViewIfNeeded(); await shot(jyn, 'fiche-vide');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | ')); await b.close(); })();
