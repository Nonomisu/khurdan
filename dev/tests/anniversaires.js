// Anniversaires des personnages : au calendrier le bon jour (et pas la veille), date reprise sur la fiche, nouvelle envoyée une fois le jour même.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/anniversaires.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420);
const ok = (cond, label) => { console.log((cond ? '  ok  ' : '  ÉCHEC ') + label); if (!cond) process.exitCode = 1; };
const DATES = { khokkutsai: '02-27', boroo: '03-06', cheyenne: '03-06', taiga: '04-01', taivan: '04-17', inkaraa: '04-26', reaksa: '05-15', uranchimeg: '05-16', altan: '06-01',
  buyan: '07-20', ogloo: '07-27', shiruun: '08-16', ankhbayar: '08-22', djokhodthai: '09-06', henbilee: '10-31', tamachag: '11-16', javkhaanhun: '12-01' };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 900 }, timezoneId: 'Europe/Paris' }), errs = [];
  await ctx.clock.setFixedTime(new Date('2027-03-06T12:00:00+01:00'));
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' }));
  const seed = Object.fromEntries(['nono', 'jynette', 'eden', 'idriss', 'lou'].map(p => [`access/${p}@test.fr`, { player: p, role: p === 'nono' ? 'admin' : 'joueur' }]));
  const open = async name => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, seed]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400);
    if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200);
    await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(500);
    return p;
  };
  await (await open('nono')).close();
  const p = await open('eden');
  for (const [id, md] of Object.entries(DATES)) {
    const r = await p.evaluate(([id, md]) => { const [m, d] = md.split('-').map(Number), has = x => calSpecials(x).some(s => s.cid === id);
      return [has(new Date(2027, m - 1, d)), has(new Date(2027, m - 1, d - 1)), fpBorn(id, {}).mo === m && fpBorn(id, {}).day === d]; }, [id, md]);
    ok(r[0] && !r[1] && r[2], `${id} : ${md.split('-').reverse().join('/')} au calendrier et sur la fiche`);
  }
  await p.evaluate(() => openEventsOn('2027-03-06')); await p.waitForTimeout(300);
  const t = await p.textContent('.day-detail');
  ok(t.includes('Anniversaire de Boroo') && t.includes('Anniversaire de Cheyenne'), 'deux anniversaires le même jour, tous deux affichés');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement');
  if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE });
  const news = Object.entries(await p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')))).filter(([k, n]) => k.startsWith('news/') && /anniversaire/.test(n.text || '')).map(([, n]) => n);
  ok(news.length === 4 && news.every(n => n.charId === 'cheyenne' && n.to !== 'eden'), `la joueuse de Cheyenne prévient les quatre autres (${news.length})`);
  ok(!errs.length, 'aucune erreur' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await b.close();
})();
