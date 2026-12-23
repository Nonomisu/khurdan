// Naadam, « le plus rapide en selle » : l'heure de la première saisie de la journée est notée une seule fois
// (shared/selle-AAAA-MM), jamais déplacée par une retouche ni par un autre appareil.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/selle.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ID = 'shiruun', EMAIL = 'jynette@test.fr';
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 420, height: 900 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  await ctx.route('https://discord.com/api/webhooks/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m"}' }));
  const errs = [], seed = { ['access/' + EMAIL]: { player: 'jynette', role: 'joueur' }, 'access/nono@test.fr': { player: 'nono', role: 'admin' } };
  const open = async n => { const p = await ctx.newPage(); p.on('pageerror', x => errs.push(n + ': ' + x.message));
    await p.addInitScript(([a, c, s]) => { window.name = a; window.MOCK_EMAIL = c; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [n, EMAIL, seed]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(1500);
    await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300); return p; };
  const tel = await open('tel');
  const ym = await tel.evaluate(() => RP_APP.ym), day = await tel.evaluate(() => RP_APP.day);
  const selle = async p => (await p.evaluate(() => JSON.parse(localStorage.getItem('mockdb'))))['shared/selle-' + ym]?.[day] || {};
  ok(!(await selle(tel))[ID], 'rien de noté avant la première saisie');
  await tel.evaluate(id => go(id), ID); await tel.waitForTimeout(200);
  const t0 = Date.now(); await tel.fill('#mood-' + ID, 'Humeur du matin'); await tel.waitForTimeout(1500);
  const first = (await selle(tel))[ID];
  ok(first >= t0 && first <= Date.now(), 'heure de la première saisie notée');
  await tel.fill('#mood-' + ID, 'Humeur du soir'); await tel.waitForTimeout(1500);
  ok((await selle(tel))[ID] === first, 'retouche : l\'heure ne bouge pas');
  const pc = await open('pc'); await pc.evaluate(id => go(id), ID); await pc.waitForTimeout(200);
  await pc.fill('#special-' + ID, 'Activité du PC'); await pc.click('#add-' + ID); await pc.waitForTimeout(1500);
  ok((await selle(pc))[ID] === first, 'autre appareil : l\'heure ne bouge pas');
  ok(Object.keys(await selle(pc)).length === 1, 'seul le personnage rempli est noté');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close(); })();
