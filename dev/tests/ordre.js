// Personnages par ordre alphabétique (menu, accueil, listes), avec chaque filtre ; Sheyen parmi les invités, son wrap 2026 gardé.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/ordre.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420);
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
const sorted = L => L.every((x, i) => !i || L[i - 1].localeCompare(x, 'fr') <= 0);
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: 2 }); await ctx.clock.setFixedTime(new Date('2026-12-30T15:00:00'));
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', x => errs.push(x.message));
  const day = { done: true, doneAt: 1, mood: 'Calme', checked: { $set: ['Cuisine'] }, specials: ['Cuisine'], slots: {} };
  await p.addInitScript(s => { window.MOCK_EMAIL = 'jynette@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); },
    { 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'days/sheyen/months/2026-12': { 12: day }, 'days/shiruun/months/2026-12': { 12: day } });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(2200);
  // Noms du menu, rubrique par rubrique.
  const menu = () => p.evaluate(() => { const o = {}; let g; document.querySelectorAll('#navList li').forEach(li => { if (li.matches('.nav-group')) o[g = li.textContent] = []; else if (g) o[g].push(li.querySelector('.g').nextSibling.textContent.trim()); }); return o; });
  const cards = () => p.$$eval('.grid .card .name', x => x.map(e => e.textContent));
  let n = 0;
  for (const f of await p.$$eval('#nav-players button', x => x.map(e => e.id))) for (const g of await p.$$eval('#nav-groups button', x => x.map(e => e.id))) {
    await p.evaluate(([f, g]) => { document.getElementById(f).click(); document.getElementById(g).click(); }, [f, g]); await p.waitForTimeout(60);
    const m = await menu(), k = await cards(); n += k.length;
    ok(Object.values(m).every(sorted) && sorted(k) && Object.values(m).flat().length === k.length, `${f} + ${g} : ${k.length} personnages dans l'ordre`); }
  ok(n > 60, 'filtres réellement parcourus');
  await p.evaluate(() => { document.getElementById('f-all').click(); document.getElementById('g-all').click(); }); await p.waitForTimeout(100);
  const m = await menu();
  ok(m['Invités'].join() === 'Davaajav,Qaikagan,Sheyen,Tsewang' && !m.Khurdans.includes('Sheyen') && m.Khurdans.includes('Cheyenne'), 'Sheyen parmi les invités, Cheyenne toujours Khurdan');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement');
  if (process.env.SHOTS) { await p.screenshot({ path: `${process.env.SHOTS}/ordre-${W}.png` }); }
  await p.evaluate(() => go('sheyen')); await p.waitForTimeout(300);
  ok((await p.textContent('#view')).includes('Sheyen') && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fiche de Sheyen : s\'ouvre, pas de débordement');
  ok(await p.evaluate(() => IW.tribe(2026).some(c => c.id === 'sheyen') && !IW.tribe(2027).some(c => c.id === 'sheyen')), 'wrap 2026 : Sheyen gardée ; à partir de 2027, invitée');
  // Une inscription faite avant le changement peut encore être annulée.
  await p.evaluate(() => { const h = battuesFrom(isoDay(rpDay)).find(battueOpen).hid; battueToggle(h, 'sheyen', true); battueOpenAdd.add(h); go('battues'); }); await p.waitForTimeout(300);
  ok(await p.locator('[data-battue-char="sheyen"]').count() === 1, 'chasse de groupe : Sheyen déjà inscrite reste visible pour se désinscrire');
  await p.evaluate(() => document.querySelector('[data-battue-char="sheyen"]').click()); await p.waitForTimeout(300);
  ok(await p.locator('[data-battue-char="sheyen"]').count() === 0, 'une fois désinscrite, elle n\'est plus proposée (comme les autres invités)');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close(); })();
