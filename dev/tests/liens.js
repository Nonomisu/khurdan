// Onglet « Liens » d'un personnage : compagnons comptés des deux côtés, périodes, passage de l'un à l'autre, plus de bouton sur l'accueil.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/liens.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420), EMAIL = 'nono@test.fr';
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.clock.setFixedTime(new Date(2027, 1, 3, 15));   // début de mois : les 30 derniers jours débordent sur janvier
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' })); await ctx.route('https://discord.com/**', r => r.abort());
  const day = (l, ids) => ({ done: true, checked: { $set: [l] }, withActs: { [l]: ids } });
  const s = await ctx.newPage(); await s.goto('http://localhost:8765/icon.svg');
  await s.evaluate(db => localStorage.setItem('mockdb', JSON.stringify(db)), { ['access/' + EMAIL]: { player: 'nono', role: 'admin' },
    'days/buyan/months/2027-01': { 20: day('Cuisine', ['boroo', 'cheyenne']), 21: day('Cuisine', ['boroo']), 2: day('Chasse en groupe', ['altan']) },
    'days/boroo/months/2027-01': { 20: day('Cuisine', ['buyan']), 25: day('Chasse en groupe', ['buyan']) },
    'days/taivan/months/2026-12': { 12: day('Cuisine', ['buyan']) } });
  await s.close();
  const errs = [], p = await ctx.newPage(); p.on('pageerror', x => errs.push(x.message));
  await p.addInitScript(e => { window.name = 'pc'; window.MOCK_EMAIL = e; }, EMAIL);
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(500); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(1500);
  ok(await p.locator('.home-links').count() === 1 && await p.locator('[data-open-page="liens"]').count() === 0, 'accueil sans bouton « Les liens »');
  await p.evaluate(() => go('buyan')); await p.click('[data-view="liens"]'); await p.waitForTimeout(500);
  const list = () => p.$$eval('.duos li', l => l.map(x => x.querySelector('.link').textContent + ' ' + x.querySelector('b').textContent).join(', '));
  let t = await list(); ok(t === 'Boroo 3 jours, Cheyenne 1 jour', '30 derniers jours, le jour noté des deux côtés compte une fois : ' + t);
  ok((await p.textContent('.links-net .moi')).trim() === 'Buyan' && await p.locator('.links-net line').count() === 2, 'Buyan au centre, deux liens');
  await p.click('[data-mail-fold="liens"] summary'); await p.waitForTimeout(200);
  ok(!await p.isVisible('.duos') && await p.isVisible('.links-net'), 'détail par personnage replié, le dessin reste');
  await p.evaluate(() => rerender()); await p.waitForTimeout(200); ok(!await p.isVisible('.duos'), 'toujours replié après un rafraîchissement');
  await p.click('[data-mail-fold="liens"] summary'); await p.waitForTimeout(200); ok(await p.isVisible('.duos'), 'détail déplié');
  await p.click('[data-links-period="3mois"]'); await p.waitForTimeout(800);
  t = await list(); ok(t === 'Boroo 3 jours, Altan 1 jour, Cheyenne 1 jour, Taivan 1 jour', '3 derniers mois : ' + t);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement');
  await p.click('.duos [data-liens-de="taivan"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => current === 'taivan') && await list() === 'Buyan 1 jour', 'un nom ouvre les liens de ce personnage, jour noté par lui');
  await p.evaluate(() => go('buyan')); await p.evaluate(() => scrollTo(0, 300)); const y = await p.evaluate(() => scrollY); await p.evaluate(() => rerender()); await p.waitForTimeout(800);
  ok(await p.evaluate(() => scrollY) === y && await p.locator('[data-view="liens"][aria-selected="true"]').count() === 1, 'rafraîchissement sans saut de page');
  await p.click('[data-view="day"]'); ok(await p.locator('.links-net').count() === 0, 'retour à la journée');
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
