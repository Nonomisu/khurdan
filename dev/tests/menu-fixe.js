// La liste des noms (à gauche sur PC, en bas sur téléphone) ne bouge jamais d'elle-même quand on change de page.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/menu-fixe.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420);
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 700 } }); await ctx.clock.setFixedTime(new Date('2026-12-30T15:00:00'));
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', x => errs.push(x.message));
  await p.addInitScript(s => { window.MOCK_EMAIL = 'jynette@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, { 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' } });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(2200);
  const pos = () => p.evaluate(() => { const n = document.querySelector('.nav'), l = document.getElementById('navList'); return [n.scrollTop, l.scrollLeft].map(Math.round).join(); });
  const put = v => p.evaluate(v => { const n = document.querySelector('.nav'), l = document.getElementById('navList'); n.scrollTop = v; l.scrollLeft = v; }, v);
  // Noms entièrement visibles à l'écran, du premier au dernier.
  const seen = () => p.$$eval('#navList [data-go]', L => L.filter(e => { const r = e.getBoundingClientRect(); return r.width && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }).map(e => e.id));
  for (const v of [0, 150, 99999]) {
    await put(v); const at = await pos(), L = await seen();
    for (const id of new Set([L[0], L[L.length - 1]])) {
      const box = () => p.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.x, r.y].map(Math.round).join(); }, id), avant = await box();
      const b0 = await p.locator('#' + id).boundingBox(); await p.mouse.click(b0.x + b0.width / 2, b0.y + b0.height / 2); await p.waitForTimeout(350);
      ok(await p.evaluate(i => document.getElementById(i).getAttribute('aria-current') === 'true', id) && await pos() === at && await box() === avant, `${id} : page ouverte, liste immobile (${at} -> ${await pos()})`); } }
  await put(150); const at = await pos(); ok(at !== '0,0', 'la liste défile bien à la main');
  for (const x of ['home', 'tableau', 'sheyen', 'home']) await p.evaluate(x => go(x), x);
  ok(await pos() === at, 'pages ouvertes autrement que par la liste : elle ne bouge pas non plus');
  await p.evaluate(() => renderNav()); ok(await pos() === at, 'réaffichage : immobile');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close(); })();
