// Fiche de jeu temporaire du MJ : ouverture de plusieurs personnages, dégâts / soin / bouclier, effets, inventaire, points de destin,
// vue en direct (lecture seule) chez le joueur, saisie gardée au rafraîchissement, fin d'utilisation, reprise d'une fiche oubliée.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/jeu-mj.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420);
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch();
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' },
    // Fiches de personnage : Tamachag et Taiga remplies, Khokkutsai vide.
    'days/tamachag/months/fiche': { pv: '8', destin: '1', equip: 'Intermédiaire', stats: { con: { v: '+150' }, for: { v: '+200' } }, comp: [{ n: 'Leader', d: 'Spécialiste', v: '+500' }],
      armes: [{ n: 'Arc', v: '+500' }], malus: [{ n: 'Colérique', v: '−300', d: 'Il peut facilement s\'emporter.' }], inv: [{ n: 'Flèches', q: '2' }] },
    'days/taiga/months/fiche': { pv: '9', destin: '2', inv: [{ n: 'Dague' }] } };
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, ...(process.env.SHOTS ? { deviceScaleFactor: 2 } : {}) });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  if (!process.env.SHOTS) await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  ctx.setDefaultTimeout(5000); const errs = [];
  // Deux joueurs dans le même contexte : le Firestore simulé se synchronise d'un onglet à l'autre.
  const open = async email => { const p = await ctx.newPage(); p.on('pageerror', x => errs.push(email + ' ' + x.message));
    await p.addInitScript(([e, s]) => { window.MOCK_EMAIL = e; window.name = e; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [email, seed]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(2200); return p; };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb'))['shared/partie'] || {});
  const noOverflow = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.mj-body, .mj-card')].every(e => e.scrollWidth <= e.clientWidth + 1));
  const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}-${W}.png` }); };
  const T = (p, s) => p.textContent(s);

  const fiche = async (p, id) => { await p.evaluate(x => go(x), id); await p.waitForTimeout(150); await p.evaluate(() => document.querySelector('.tabs [data-view="fiche"]').click()); await p.waitForTimeout(300); };
  const mj = async (p, id) => { await fiche(p, id); await p.click(`[data-mj-slot="${id}"] button`); };
  const gm = await open('eden@test.fr'), pl = await open('nono@test.fr'), other = await open('jynette@test.fr');
  ok(!(await pl.$('.mj-pill')), 'aucune fiche ouverte : rien chez le joueur');
  ok(!(await gm.$('.home-links [data-mj]')), 'accueil : plus de bouton');
  // Droits : Nono et Jynette par défaut, les autres nommés par Nono dans l'administration.
  await fiche(other, 'tamachag'); ok(await other.$('.mj-open'), 'Jynette : MJ par défaut');
  await fiche(gm, 'tamachag'); ok(!(await gm.$('.mj-open')), 'Eden : pas de bouton « MJ »');
  await gm.evaluate(() => { const b = document.createElement('button'); b.dataset.mj = 'open'; b.dataset.c = 'tamachag'; document.body.append(b); b.click(); b.remove(); }); ok(!Object.keys(await db(gm)).length, 'Eden : ouverture refusée');
  await pl.evaluate(() => { document.querySelector('.admin-set').open = true; }); await pl.waitForTimeout(100);
  ok(await pl.$$eval('[data-admin-mj][aria-pressed="true"]', x => x.map(e => e.dataset.adminMj).join()) === 'nono,jynette', 'administration : Nono et Jynette sont MJ');
  await pl.click('[data-admin-mj="eden"]'); await pl.waitForTimeout(200); ok(/Eden peut maintenant être MJ/.test(await T(pl, '#admin-msg')) && await noOverflow(pl), 'Nono nomme Eden');
  if (process.env.SHOTS) { await pl.locator('.admin-set').screenshot({ path: `${process.env.SHOTS}/mj-admin-${W}.png` }); }
  ok(await gm.isVisible('.mj-open'), 'le bouton arrive chez Eden sans recharger');
  await fiche(gm, 'tamachag');
  ok(await gm.evaluate(() => { const b = document.querySelector('[data-mj-slot] button').getBoundingClientRect(), f = document.querySelector('.fp').getBoundingClientRect(); return Math.abs(b.right - f.right) < 2 && b.top - f.top < 10; }), 'bouton « MJ » en haut à droite de la fiche'); await shot(gm, 'mj-bouton');
  await gm.click('[data-mj-slot="tamachag"] button'); await gm.click('[data-mj="pick"]');
  await shot(gm, 'mj-choix'); ok(await noOverflow(gm), 'liste des personnages : pas de débordement');
  await gm.click('[data-mj="start"][data-c="khokkutsai"]'); await gm.click('[data-mj="pick"]'); await gm.waitForTimeout(150);
  let d = await db(gm); ok(d.tamachag?.gm === 'eden' && d.tamachag.pv === 8 && d.tamachag.dest === 1 && /Flèches × 2/.test(await T(gm, '.mj-card[data-card="tamachag"]')) && d.khokkutsai && !d.khokkutsai.max, 'deux fiches ouvertes, valeurs de départ reprises');
  const card = id => `.mj-card[data-card="${id}"]`, tab = async id => gm.click(`.mj-tabs [data-c="${id}"]`);
  if (W >= 832) ok(await gm.isVisible(card('tamachag')) && await gm.isVisible(card('khokkutsai')), 'PC : les deux fiches côte à côte');
  await tab('khokkutsai'); await gm.fill('[data-f="khokkutsai:max"]', '10'); await gm.click(card('khokkutsai') + ' .mj-go');
  d = await db(gm); ok(d.khokkutsai.max === 10 && d.khokkutsai.pv === 10, 'PDV indiqués par le MJ quand la fiche est vide');

  // Dé de 0 à 999 : bouton sans texte, relancé à chaque appui, bornes atteintes, rien d'enregistré.
  const avant = JSON.stringify(await db(gm)); ok(await gm.$eval('.mj-die', e => !e.textContent.trim() && !!e.querySelector('svg')) && !(await gm.$('.mj-res')), 'dé : bouton sans texte, pas de résultat avant le premier lancer');
  await gm.evaluate(() => { window.vrai = crypto.getRandomValues.bind(crypto); window.suite = [4294967295, 4294966999, 4294966000, 7]; crypto.getRandomValues = a => { a[0] = suite.shift(); return a; }; });
  const lances = []; for (let i = 0; i < 3; i++) { await gm.click('.mj-die'); lances.push(await T(gm, '.mj-res')); }
  ok(lances.join() === '999,0,7', 'dé : relancé à chaque appui, de 0 à 999 compris (' + lances.join() + ')');
  await gm.evaluate(() => { crypto.getRandomValues = vrai; });
  const tirages = await gm.evaluate(() => Array.from({ length: 400 }, () => { document.querySelector('.mj-die').click(); return +document.querySelector('.mj-res').textContent; }));
  ok(tirages.every(n => Number.isInteger(n) && n >= 0 && n <= 999) && new Set(tirages).size > 250, 'dé : 400 lancers, tous entre 0 et 999 et variés');
  ok(JSON.stringify(await db(gm)) === avant && await noOverflow(gm) && await gm.$eval('.mj-top', e => e.scrollWidth <= e.clientWidth && e.offsetHeight < 72), 'dé : fiches inchangées, barre du haut sur une ligne'); await gm.waitForTimeout(600); await shot(gm, 'mj-de');

  // Le joueur voit sa fiche en direct, sans rechargement, sans pouvoir la modifier.
  await pl.waitForSelector('.mj-pill'); const y0 = await pl.evaluate(() => { window.scrollTo(0, 300); return scrollY; });
  await tab('tamachag'); const t = card('tamachag');
  await gm.click(t + ' [data-mj="amt"][data-v="1"]'); await gm.click(t + ' [data-v="bouclier"]');
  d = await db(gm); ok(d.tamachag.sh === 2 && d.tamachag.pv === 8, 'bouclier +2, PDV inchangés');
  await gm.fill('[data-f="tamachag:n"]', '3'); await gm.click(t + ' [data-v="degats"]');
  d = await db(gm); ok(d.tamachag.sh === 0 && d.tamachag.pv === 7, 'dégâts 3 : 2 sur le bouclier, 1 PDV');
  ok(/2 sur le bouclier, 1 PDV perdu$/.test(await T(gm, t + ' .mj-last')), 'dernier geste écrit en clair');
  await gm.click(t + ' [data-v="soin"]'); d = await db(gm); ok(d.tamachag.pv === 8, 'soin limité au maximum');
  await gm.fill('[data-f="tamachag:n"]', '5'); await gm.click(t + ' [data-v="degats"]'); await gm.fill('[data-f="tamachag:n"]', '2'); await gm.click(t + ' [data-v="bouclier"]');
  const col = s => gm.$eval(t + ' ' + s, e => getComputedStyle(e).backgroundColor);
  ok(new Set([await col('.mj-life'), await col('.mj-sh')]).size === 2, 'bouclier et PDV de couleurs différentes');
  await gm.click(t + ' [data-mj="eff"][data-n="Paralysie"]'); await gm.click(t + ' [data-mj="eff"][data-n="Boost de confiance"]');
  await gm.fill('[data-f="tamachag:eff"]', '<b>Aveuglé</b>'); await gm.fill('[data-f="tamachag:tours"]', '2'); await gm.press('[data-f="tamachag:tours"]', 'Enter');
  ok(await gm.$$eval(t + ' .mj-eff', x => x.length === 3 && !x.some(e => e.querySelector('b'))), 'trois effets, texte libre affiché tel quel');
  await gm.click(t + ' [data-mj="tour"]'); ok(/1 tour/.test(await T(gm, t + ' .mj-eff:last-child')), 'un tour en moins');
  await gm.click(t + ' [data-mj="tour"]'); await gm.click(t + ' .mj-eff:first-child [data-mj="uneff"]'); ok((await gm.$$(t + ' .mj-eff')).length === 1, 'effet terminé et effet retiré');
  await gm.click(t + ' [data-mj="luse"]'); await gm.waitForTimeout(100); await gm.click(t + ' [data-mj="luse"]'); await gm.waitForTimeout(100); ok(/Flèches × 2 consommé/.test(await T(gm, t + ' .mj-used')) && !(await gm.$(t + ' [data-mj="luse"]')), 'objet de l\'inventaire utilisé jusqu\'à épuisement');
  const sac = async () => (await gm.evaluate(() => JSON.parse(localStorage.getItem('mockdb'))))['shared/inventaires']?.tamachag;
  ok((await sac()).items['f_fleches'].q === 0 && (await sac()).last.p === 'eden', 'usage décompté dans l\'inventaire du personnage');
  await gm.click(t + ' [data-mj="lback"]'); await gm.waitForTimeout(100); ok((await sac()).items['f_fleches'].q === 1 && !(await sac()).last, 'usage annulé : objet rendu');
  await gm.fill('[data-f="tamachag:inv"]', 'Potion'); await gm.fill('[data-f="tamachag:q"]', '3'); await gm.click(t + ' [data-mj-form="inv"] .mj-go');
  await gm.click(t + ' [data-mj="dest"][data-v="-1"]');
  await gm.click(t + ' [data-mj="eff"][data-n="Paralysie"]');
  d = await db(gm); ok(Object.values(d.tamachag.inv).some(o => o.n === 'Potion' && o.q === 3) && d.tamachag.dest === 0, 'objet ajouté, point de destin retiré');
  ok(await noOverflow(gm), 'fenêtre du MJ : pas de débordement'); await shot(gm, 'mj-maitre');

  await pl.waitForTimeout(300);
  ok(await pl.evaluate(() => scrollY) === y0, 'joueur : pas de saut de page pendant les changements');
  await pl.click('.mj-pill'); const mineTab = await pl.$('.mj-tabs [data-c="tamachag"]'); if (mineTab) await mineTab.click();
  ok(/^3\/ 8 PDV\+ 2 bouclier/.test((await T(pl, t + ' .mj-pv')).trim()) && /Paralysie/.test(await T(pl, t)) && /Potion × 3/.test(await T(pl, t)), 'joueur : PDV, bouclier, effets et inventaire à jour');
  ok(!(await pl.$('.mj-card input, .mj-card [data-mj], .mj-die')), 'joueur : lecture seule, sans dé');
  ok(await noOverflow(pl), 'joueur : pas de débordement'); await shot(pl, 'mj-joueur');
  if (process.env.SHOTS) { await gm.evaluate(() => { document.querySelector('.mj-body').scrollTop = 0; }); await shot(gm, 'mj-maitre'); }
  await gm.fill('[data-f="tamachag:n"]', '1'); await gm.click(t + ' [data-v="soin"]'); await pl.waitForTimeout(200);
  ok(/^4/.test((await T(pl, t + ' .mj-pv')).trim()), 'joueur : soin visible en direct, fiche ouverte');
  ok(!(await other.$('.mj-pill')), 'autre joueuse : rien d\'affiché');

  // Saisie en cours gardée quand une modification arrive d'ailleurs.
  await gm.focus('[data-f="tamachag:eff"]'); await gm.keyboard.type('Étour');
  await pl.evaluate(() => { const x = JSON.parse(localStorage.getItem('mockdb')); x['shared/partie'].khokkutsai.pv = 4; localStorage.setItem('mockdb', JSON.stringify(x)); });
  await gm.waitForTimeout(200); await gm.keyboard.type('di');
  ok(await gm.inputValue('[data-f="tamachag:eff"]') === 'Étourdi' && /4\/10/.test(await T(gm, '.mj-tabs')), 'saisie en cours gardée au rafraîchissement');

  // La page derrière : réduire, puis emplacement dans la fiche de personnage.
  await gm.click('[data-mj="hide"]'); ok(await gm.isVisible('.mj-pill') && !(await gm.$('.mj-win')), 'fenêtre réduite en pastille'); await shot(gm, 'mj-pastille');
  await fiche(gm, 'taiga'); ok(await T(gm, '[data-mj-slot="taiga"]') === 'MJ' && !(await gm.$('.mj-open.mj-live')), 'fiche vide ou pas en jeu : bouton « MJ »');
  await fiche(gm, 'tamachag'); ok(await gm.$('.mj-open.mj-live') && await noOverflow(gm), 'fiche déjà en jeu : bouton signalé'); await shot(gm, 'mj-fiche');
  await gm.click('[data-mj-slot="tamachag"] button'); await gm.evaluate(() => { document.querySelector('.mj-card.mj-cur .mj-base').open = true; }); await gm.waitForTimeout(100);
  ok(/Constitution\+150/.test(await T(gm, t + ' .mj-base')) && /−300/.test(await T(gm, t + ' .mj-base')) && /Leader Spécialiste\+300/.test(await T(gm, t + ' .mj-base')) && /Arc Spécialiste · 3 pts\+300/.test(await T(gm, t + ' .mj-base')), 'aptitudes, compétences et malus consultables par le MJ');

  // Fin d'utilisation : deux appuis, la fiche disparaît chez le joueur ; puis toutes.
  await gm.click(t + ' [data-mj="end"]'); ok((await db(gm)).tamachag, 'un seul appui : rien n\'est effacé');
  await gm.click(t + ' [data-mj="end"]'); await pl.waitForTimeout(200);
  ok(!(await db(gm)).tamachag && !(await pl.$(t)), 'fin d\'utilisation : fiche effacée, disparue chez le joueur');
  await gm.click(card('khokkutsai') + ' [data-mj="end"]'); await gm.click(card('khokkutsai') + ' [data-mj="end"]'); await pl.waitForTimeout(200);
  ok(!Object.keys(await db(gm)).length && !(await pl.$('.mj-win, .mj-pill')) && !(await gm.$('.mj-win, .mj-pill')), 'dernière fiche fermée : plus rien nulle part');

  // Fiche de personnage chargée après l'ouverture : les valeurs de départ arrivent, sans effacer ce que le MJ a déjà fait.
  await gm.reload(); await gm.waitForTimeout(400); if (await gm.isVisible('#login-btn')) await gm.click('#login-btn'); await gm.waitForTimeout(2200);
  await gm.evaluate(() => { window.held = []; const w = RP_SYNC.watchFiche; RP_SYNC.watchFiche = x => held.push(x); window.release = () => { RP_SYNC.watchFiche = w; held.forEach(x => w(x)); }; });
  await mj(gm, 'taiga');
  await gm.click(card('taiga') + ' [data-mj="eff"][data-n="Peur"]'); ok(!(await db(gm)).taiga.max, 'fiche pas encore chargée : PDV vides');
  await gm.evaluate(() => release()); await gm.waitForTimeout(200);
  d = (await db(gm)).taiga; ok(d.pv === 9 && d.dest === 2 && /Dague × 1/.test(await T(gm, card('taiga'))) && Object.keys(d.eff).length === 1, 'fiche chargée après coup : PDV, destin et inventaire complétés, effet gardé');
  await gm.click(card('taiga') + ' [data-mj="end"]'); await gm.click(card('taiga') + ' [data-mj="end"]');

  // Fiche oubliée par un autre MJ.
  await mj(gm, 'tamachag');
  await mj(other, 'tamachag'); ok(!(await other.$('[data-mj="take"], [data-mj="start"][data-c="tamachag"]')), 'fiche tenue par un MJ : pas de reprise');
  await other.evaluate(() => { const x = JSON.parse(localStorage.getItem('mockdb')); x['shared/partie'].tamachag.ms -= 13 * 3600e3; localStorage.setItem('mockdb', JSON.stringify(x)); });
  await other.reload(); await other.waitForTimeout(400); if (await other.isVisible('#login-btn')) await other.click('#login-btn'); await other.waitForTimeout(2200);
  await mj(other, 'tamachag'); await other.click('[data-mj="take"]'); await other.click('[data-mj="take"]');
  ok((await db(other)).tamachag.gm === 'jynette', 'sans geste depuis 12 h : un autre MJ peut reprendre la fiche');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close(); })();
