// Potions de Cheyenne : onglet, stock de départ, gestion (plus, moins, ajout, capacité, retrait), prise par un autre joueur
// avec historique, commande avec nouvelle, commande prête, annulation, potion maîtrisée, confidentialité.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/potions.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb');
const W = +(process.argv[2] || 420);
const ok = (cond, label) => { console.log((cond ? '  ok  ' : '  ÉCHEC ') + label); if (!cond) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 } });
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
  const jyn = await open('jynette', 'jynette@test.fr'), eden = await open('eden', 'eden@test.fr');
  await nono.close();
  const txt = (p, s) => p.textContent(s);
  const stockN = async (p, id) => { const t = await p.textContent(`.potions > .pot-grid #pot-${id} .pot-n`).catch(() => null); return t && +t.replace('×', ''); };

  console.log('Onglet et stock de départ');
  await jyn.evaluate(() => go('cheyenne')); await jyn.waitForTimeout(300);
  ok(await jyn.locator('.tabs [data-go="potions"]').count() === 1, 'fiche de Cheyenne : onglet « Potions »');
  ok(await jyn.evaluate(() => { go('taiga'); return !document.querySelector('.tabs [data-go="potions"]'); }), 'pas d\'onglet sur les autres fiches');
  await jyn.evaluate(() => go('cheyenne')); await click(jyn, '.tabs [data-go="potions"]'); await jyn.waitForTimeout(300);
  ok(await jyn.evaluate(() => current === 'potions') && (await txt(jyn, '#view h1')).includes('potions de Cheyenne'), 'page des potions');
  ok((await txt(jyn, '.pot-count')) === '11/20' && await stockN(jyn, 'antidote') === 2 && await jyn.locator('.potions > .pot-grid #pot-soin.empty').count() === 1, 'stock de départ 11/20, potion de soin à 0 barrée');
  ok(await jyn.locator('[data-pot-plus]').count() === 0 && await jyn.locator('.pot-log').count() === 0, 'les autres joueurs ne gèrent pas le stock et ne voient pas l\'historique');
  ok(await jyn.locator('.pot-legend p').count() === 3, 'rappel des trois types');

  console.log('Prendre une potion (Jynette, pour Taiga)');
  await click(jyn, '#pot-antidote [data-pot-take]'); await jyn.waitForTimeout(200);
  await jyn.selectOption('#pot-antidote [data-pot-char]', 'taiga'); await jyn.waitForTimeout(100);
  await click(jyn, '#pot-antidote [data-pot-take-ok]'); await jyn.waitForTimeout(800);
  let d = await db(jyn);
  ok(d['shared/potions']?.stock?.antidote === 1 && d['shared/potions'].stock.cataplasme === 2 && d['shared/potions'].cap === 20, 'stock enregistré : antidote 2 → 1 (le reste du stock de départ gardé)');
  const lg = Object.values(d['shared/potions'].log || {});
  ok(lg.length === 1 && lg[0].c === 'taiga' && lg[0].p === 'jynette' && lg[0].pot === 'antidote', 'prise notée (qui, quoi)');
  ok((await txt(jyn, '.potions')).includes('Taiga a pris 1 Antidote') && (await txt(jyn, '.pot-count')) === '10/20', 'message et compteur 10/20');
  ok(await jyn.locator('#pot-soin [data-pot-take]').count() === 0, 'rien à prendre quand le stock est à 0');

  console.log('Commander (Jynette, pour Taiga)');
  await click(jyn, '.pot-cat[data-pot-fold="Soutien"] summary'); await jyn.waitForTimeout(150);
  await click(jyn, '.pot-cat #pot-soin [data-pot-order]'); await jyn.waitForTimeout(200);
  await jyn.fill('#pot-soin [data-pot-n]', '2'); await jyn.dispatchEvent('#pot-soin [data-pot-n]', 'change');
  await jyn.selectOption('#pot-soin [data-pot-char]', 'taiga'); await jyn.fill('#pot-soin [data-pot-note]', 'Pour la chasse');
  await click(jyn, '#pot-soin [data-pot-order-ok]'); await jyn.waitForTimeout(800);
  d = await db(jyn); const [oid, o] = Object.entries(d['shared/potions'].orders || {})[0] || [];
  ok(o && o.pot === 'soin' && o.n === 2 && o.c === 'taiga' && o.p === 'jynette' && o.status === 'asked' && o.note === 'Pour la chasse', 'commande enregistrée');
  ok(d[`news/pot:${oid}`]?.to === 'eden' && d[`news/pot:${oid}`].text === 'Commande de potion pour Cheyenne : Taiga demande 2 × Potion de soin (« Pour la chasse »).', 'nouvelle pour la joueuse de Cheyenne');
  ok((await txt(jyn, '.potions')).includes('Mes commandes') && (await txt(jyn, '.req-list')).includes('En préparation'), '« Mes commandes » : en préparation');
  ok(await jyn.locator('.pot-cat[data-pot-fold="En cours d\'apprentissage"] [data-pot-order]').count() === 0, 'pas de commande d\'une potion non maîtrisée');
  ok(await wide(jyn), 'pas de débordement horizontal (joueur)');

  console.log('Côté Cheyenne (Eden)');
  await eden.reload(); await eden.waitForTimeout(1500); await eden.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 });
  await eden.evaluate(() => go('cheyenne')); await eden.waitForTimeout(300);
  ok((await txt(eden, '.tabs [data-go="potions"]')).includes('1'), 'pastille : 1 commande en attente');
  await eden.evaluate(() => go('potions')); await eden.waitForTimeout(300);
  ok((await txt(eden, '.pot-log')).includes('Taiga (Jynette) a pris Antidote'), 'historique : qui a pris quoi');
  ok(await eden.locator('[data-pot-order]').count() === 0, 'pas de bouton de commande pour sa propre joueuse');
  await click(eden, `[data-pot-ok="${oid}"]`); await eden.waitForTimeout(800);
  d = await db(eden);
  ok(d['shared/potions'].orders[oid].status === 'ok' && !d[`news/pot:${oid}`] && d[`news/potok:${oid}`]?.to === 'jynette' && d[`news/potok:${oid}`].text === 'Cheyenne a préparé ta commande : 2 × Potion de soin pour Taiga.', 'commande prête : nouvelle pour Jynette');
  await click(eden, '#pot-hurlecepes [data-pot-plus]'); await eden.waitForTimeout(300);
  await click(eden, '#pot-lumiere [data-pot-minus]'); await eden.waitForTimeout(300);
  await eden.selectOption('#pot-add', 'poison'); await eden.fill('#pot-add-n', '3'); await eden.dispatchEvent('#pot-add-n', 'change');
  await click(eden, '#pot-add-ok'); await eden.waitForTimeout(300);
  await click(eden, '#pot-soin [data-pot-drop]'); await eden.waitForTimeout(800);
  d = await db(eden); const S = d['shared/potions'].stock;
  ok(S.hurlecepes === 2 && S.lumiere === 0 && S.poison === 3 && !('soin' in S), 'plus, moins, ajout de 3 Poisons, potion retirée de la liste');
  ok((await txt(eden, '.pot-count')) === '13/20', 'compteur 13/20');
  await eden.fill('#pot-cap', '13'); await eden.dispatchEvent('#pot-cap', 'change'); await eden.waitForTimeout(400);
  ok(await eden.locator('#pot-antidote [data-pot-plus]').isDisabled() && (await db(eden))['shared/potions'].cap === 13, 'capacité 13 : stock plein, plus d\'ajout');
  await click(eden, '.pot-cat[data-pot-fold="En cours d\'apprentissage"] summary'); await eden.waitForTimeout(150);
  await click(eden, '#pot-reveil [data-pot-learn]'); await eden.waitForTimeout(600);
  ok((await db(eden))['shared/potions'].learned?.reveil === true && await eden.locator('.pot-cat[data-pot-fold="Soutien"] #pot-reveil').count() === 1, 'potion de réveil maîtrisée : passe dans « Soutien »');
  ok(await wide(eden), 'pas de débordement horizontal (Cheyenne)');

  console.log('Annulation d\'une commande (Jynette)');
  await jyn.reload(); await jyn.waitForTimeout(1500); await jyn.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await jyn.evaluate(() => go('potions')); await jyn.waitForTimeout(300);
  ok((await txt(jyn, '.req-list')).includes('Prête'), 'commande vue comme prête');
  await click(jyn, '.pot-cat[data-pot-fold="Soutien"] summary'); await jyn.waitForTimeout(150);
  ok(await jyn.locator('.pot-cat #pot-reveil [data-pot-order]').count() === 1, 'la potion de réveil se commande désormais');
  await click(jyn, '.pot-cat #pot-reveil [data-pot-order]'); await jyn.waitForTimeout(150); await click(jyn, '#pot-reveil [data-pot-order-ok]'); await jyn.waitForTimeout(600);
  const o2 = Object.entries((await db(jyn))['shared/potions'].orders).find(([, x]) => x.pot === 'reveil')[0];
  await click(jyn, `[data-pot-cancel="${o2}"]`); await jyn.waitForTimeout(800);
  d = await db(jyn); ok(!d['shared/potions'].orders[o2] && !d[`news/pot:${o2}`], 'commande annulée, nouvelle retirée');
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
