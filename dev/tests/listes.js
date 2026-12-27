// Listes déroulantes : liste ouverte aux couleurs de l'appli, au doigt (420) ou à la souris (1280), clavier, fermeture,
// bords de l'écran, réaffichage reçu pendant qu'elle est ouverte, pas de saut de page.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/listes.js [largeur] [dossier de captures]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb');
const W = +(process.argv[2] || 420), SHOTS = process.argv[3], doigt = W < 800;
const ok = (cond, label) => { console.log((cond ? '  ok  ' : '  ÉCHEC ') + label); if (!cond) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, hasTouch: doigt, isMobile: doigt, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  if (!SHOTS) await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('https://discord.com/api/webhooks/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m"}' }));
  const errs = [], p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' } };
  await p.addInitScript(s => { window.name = 'eden'; window.MOCK_EMAIL = 'eden@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, seed);
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(400);
  if (await p.isVisible('#login-btn')) await p.click('#login-btn');
  await p.waitForTimeout(1500);
  const shot = async n => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${n}-${W}.png`) }); };
  const press = async (x, y) => { doigt ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y); await p.waitForTimeout(150); };
  const on = async sel => { const l = p.locator(sel).first(); await l.evaluate(e => { if (!e.closest('#lst')) e.scrollIntoView({ block: 'center' }); else e.scrollIntoView({ block: 'nearest' }); }); await p.waitForTimeout(100); const r = await l.boundingBox(); await press(r.x + r.width / 2, r.y + r.height / 2); };
  const opened = () => p.locator('#lst').count().then(n => n === 1);
  const inside = () => p.evaluate(() => { const r = document.getElementById('lst').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; });

  console.log('Recherche : ouvrir, choisir, fermer');
  await p.evaluate(() => go('search')); await p.waitForTimeout(300);
  await p.evaluate(() => { window.chg = 0; document.addEventListener('change', e => { if (e.target.id === 'search-who') chg++; }); });
  await on('#search-who'); ok(await opened() && await inside(), 'la liste s\'ouvre, dans l\'écran');
  ok(await p.locator('#lst .lst-o').count() === await p.evaluate(() => C.length + 1), 'tous les personnages y sont');
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('lst')).backgroundColor === 'rgb(23, 35, 56)'), 'fond bleu nuit de l\'appli');
  await shot('recherche');
  await on('#lst .lst-o:has-text("Tamachag")');
  ok(!await opened() && await p.inputValue('#search-who') === 'tamachag' && await p.evaluate(() => searchView.who === 'tamachag' && chg === 1), 'choix pris en compte, une seule fois');
  await on('#search-who'); ok(await p.textContent('#lst [aria-selected="true"]') === 'Tamachag', 'le choix en cours est marqué');
  await press(4, 850); ok(!await opened() && await p.evaluate(() => chg === 1 && current === 'search'), 'toucher à côté ferme sans rien changer');

  console.log('Clavier');
  await p.focus('#search-who'); await p.keyboard.press('ArrowDown'); ok(await opened(), 'flèche bas : ouvre');
  await p.keyboard.press('End'); await p.keyboard.press('Home'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  ok(await p.evaluate(() => { const s = document.getElementById('search-who'); return !document.getElementById('lst') && s.selectedIndex === 1 && document.activeElement === s; }), 'flèches et Entrée ; le champ reprend la main');
  await p.keyboard.press('Enter'); await p.keyboard.type('che'); await p.keyboard.press('Enter');
  ok(await p.inputValue('#search-who') === 'cheyenne', 'premières lettres : « che » donne Cheyenne');
  await p.keyboard.press(' '); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Escape');
  ok(!await opened() && await p.inputValue('#search-who') === 'cheyenne', 'Échap : ferme sans changer');

  console.log('Fiche de personnage');
  const who = await p.evaluate(() => C.find(c => c.player === me && !isMirror(c.id)).id);
  await p.evaluate(id => { go(id); state[id].manageActs = true; renderChar(id); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, who); await p.waitForTimeout(900);   // le garde-fou holdPlace tient la page 0,7 s
 
  const sels = await p.evaluate(() => [...document.querySelectorAll('#view select')].filter(s => s.offsetParent).map(anchorSel));
  ok(sels.length > 0, `${sels.length} listes sur la fiche`);
  let bad = 0; for (const s of sels.slice(0, 12)) { await on('select' + s); if (!await opened() || !await inside()) bad++; await p.evaluate(() => LST.close()); }
  ok(!bad, 'chacune s\'ouvre dans l\'écran');
  const one = 'select' + sels[Math.floor(sels.length / 2)];
  await on(one); await shot('fiche');
  await p.evaluate(() => { window.keep = document.querySelector('.lst-on'); rerender(); }); await p.waitForTimeout(200);
  ok(await opened() && await p.evaluate(() => keep.isConnected), 'données reçues pendant le choix : la liste reste ouverte');
  const y0 = (await p.locator(one).boundingBox()).y;
  await press(2, 2); await p.waitForTimeout(500);
  ok(!await opened() && Math.abs((await p.locator(one).boundingBox()).y - y0) < 4, 'fermeture sans saut de page');
  if (await p.locator('.cat-move').count()) {
    await on('.cat-move'); const i = await p.evaluate(() => { const s = document.querySelector('.lst-on'); return s.selectedIndex ? 0 : 1; });
    const a = await p.evaluate(() => document.querySelector('.lst-on').dataset.actCat), v = await p.evaluate(n => document.querySelector('.lst-on').options[n].value, i);
    await on('#lst-' + i); await p.waitForTimeout(400);
    ok(await p.evaluate(([id, a, v]) => C.find(c => c.id === id).actCat?.[a] === v, [who, a, v]), 'activité changée de catégorie, page réaffichée');
    ok(!await opened(), 'rien ne se rouvre après le réaffichage'); }

  if (doigt) {
    console.log('Au doigt');
    await p.evaluate(() => go('search')); await p.waitForTimeout(200); await p.evaluate(() => document.activeElement.blur());
    const r = await p.locator('#search-who').boundingBox(), cdp = await ctx.newCDPSession(p), pt = y => [{ x: r.x + 40, y }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(r.y + 20) });
    for (const d of [10, 30, 60]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(r.y + 20 - d) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(150);
    ok(!await opened(), 'glisser le doigt sur le champ n\'ouvre pas la liste');
    ok(r.height >= 44, 'champ assez haut pour le doigt');
    await on('#search-who'); await on('#lst-2'); ok(await p.evaluate(() => document.activeElement.tagName !== 'SELECT'), 'le champ ne prend pas le focus (menu de l\'iPhone)');
  }
  console.log('Aspect des autres pages');
  for (const pg of ['iloh', 'tableau', 'projets', 'steppe', 'potions', 'logistique', 'home']) {
    await p.evaluate(x => { go(x); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, pg); await p.waitForTimeout(200);
    const n = await p.evaluate(() => [...document.querySelectorAll('#view select')].filter(s => s.offsetParent).map(anchorSel));
    let k = 0; for (const s of n) { await on('select' + s); if (await opened() && await inside()) k++; await p.evaluate(() => LST.close()); }
    ok(k === n.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${pg} : ${k}/${n.length} listes, pas de débordement`);
    if (n.length) await shot('page-' + pg);
  }
  ok(!errs.length, 'aucune erreur' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await b.close();
})();
