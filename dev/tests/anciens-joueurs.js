// Joueuse retirée de l'appli : absente des listes, connexion refusée, accès encore retirable par l'admin.
// Usage : python3 -m http.server 8765 (à la racine), puis node dev/tests/anciens-joueurs.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420), PORT = process.env.PORT || 8765, SHOT = process.env.SHOT;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: SHOT ? 2 : 1 });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' }));
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' },
    'access/ancienne@test.fr': { player: 'ancienne', role: 'joueur' } };
  const errs = [];
  const open = async (name, email, first) => {
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.addInitScript(([n, em, s]) => { window.name = n; window.MOCK_EMAIL = em; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', s); }, [name, email, first ? JSON.stringify(seed) : null]);
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(500);
    if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(1500); return p; };
  const nono = await open('nono', 'nono@test.fr', true);
  ok(await nono.isHidden('#login'), 'admin connecté');
  await nono.click('.admin-set summary'); await nono.waitForTimeout(500);
  ok(await nono.locator('.admin-set [data-invite], .admin-set [data-admin-mj]').count() > 0 && await nono.locator('[data-admin-mj]').count() === 5, 'administration : cinq joueurs');
  ok((await nono.textContent('.admin-old')).includes('ancienne@test.fr') && !(await nono.textContent('.admin-old')).includes('eden@test.fr'), 'ancienne joueuse seule sous « Anciens joueurs »');
  ok(await nono.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement horizontal');
  if (SHOT) await nono.locator('.admin-set').screenshot({ path: SHOT });
  const old = await open('ancienne', 'ancienne@test.fr');
  ok(await old.isVisible('#login') && (await old.textContent('#login-msg')).includes("n'a pas accès"), 'ancienne joueuse : connexion refusée');
  await nono.bringToFront();
  await nono.click('[data-revoke="ancienne@test.fr"]'); await nono.waitForTimeout(200);
  await nono.click('[data-revoke-ok="ancienne@test.fr"]'); await nono.waitForTimeout(700);
  ok(!(await nono.evaluate(() => JSON.parse(localStorage.getItem('mockdb'))))['access/ancienne@test.fr'], 'accès retiré de la base');
  ok(await nono.locator('.admin-old').count() === 0, 'rubrique masquée une fois vide');
  ok(!errs.length, 'aucune erreur' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await b.close();
})();
