// Chasses de groupe de la semaine : 3 chasses tirées (matin, après-midi, nuit), inscriptions depuis l'accueil, nouvelle aux autres
// inscrits, action ajoutée sur la fiche du jour (moment, autres inscrits), case verrouillée, tirage du chasseur au rang le plus élevé,
// désinscription jusqu'au début, chasse seul possible, pas de débordement.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/battues.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420);
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); let db = null;
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'access/idriss@test.fr': { player: 'idriss', role: 'joueur' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' } };
  const at = async (when, email) => { const ctx = await b.newContext({ viewport: { width: W, height: 900 } }); await ctx.clock.setFixedTime(new Date(when));
    await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
    await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
    await ctx.route('https://discord.com/api/webhooks/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m"}' }));
    const p = await ctx.newPage(), errs = []; p.on('pageerror', x => errs.push(x.message));
    await p.addInitScript(([e, s]) => { window.MOCK_EMAIL = e; localStorage.setItem('mockdb', JSON.stringify(s)); }, [email, db || seed]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(2200);
    if (!p.ok0) { p.homeHas = !!(await p.$('.battue')); p.chip = !!(await p.$('.home-links [data-go="battues"]')); }
    await p.evaluate(() => go('battues')); await p.waitForTimeout(300);
    return { ctx, p, errs, close: async () => { db = await p.evaluate(() => JSON.parse(localStorage.getItem('mockdb'))); await ctx.close(); } }; };
  const B = () => db['shared/battues'] || {};
  const noOverflow = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

  // Dimanche 27 décembre : les chasses de la semaine suivante.
  let s = await at('2026-12-27T15:00:00', 'jynette@test.fr');
  ok(!s.p.homeHas && s.p.chip, 'accueil : pas de liste des chasses, un bouton « Chasses de groupe » à côté des autres');
  const L = await s.p.$$eval('.battue', x => x.map(e => e.querySelector('.battue-head b').textContent));
  ok(L.length === 3 && /Matin/.test(L.join()) && /Après-midi/.test(L.join()) && /Nuit/.test(L.join()), 'onglet : trois chasses (matin, après-midi, nuit) ' + L.join(' / '));
  const hids = await s.p.evaluate(() => battuesFrom(isoDay(rpDay)).map(x => x.hid));
  const [h1, , h3] = hids;
  await s.p.evaluate(() => document.querySelectorAll('.battue-add').forEach(d => d.open = true)); await s.p.waitForTimeout(100);
  ok(new Set(hids.map(h => h.slice(0, 10))).size === 3, 'trois jours différents');
  ok(await s.p.$('[data-battue-char="shiruun"]') && await s.p.$('[data-battue-char="taiga"]') && !(await s.p.$('[data-battue-char="reaksa"]')), 'boutons pour les personnages de Jynette seulement (recopiés compris)');
  await s.p.click(`[data-battue="${h1}"][data-battue-char="djokhodthai"]`); await s.p.waitForTimeout(300);
  await s.p.click(`[data-battue="${h1}"][data-battue-char="shiruun"]`); await s.p.waitForTimeout(300);
  ok((await s.p.textContent('.battue')).includes('Djokhodthai, Shiruun') && /menée par Shiruun/.test(await s.p.textContent('.battue')), 'inscrits affichés, chasse menée par Shiruun (Maître de chasse)');
  ok(await s.p.getAttribute(`[data-battue="${h1}"][data-battue-char="djokhodthai"]`, 'aria-pressed') === 'true' && await s.p.$eval(`[data-battue-fold="${h1}"]`, d => d.open), 'bouton de Djokhodthai « inscrit », liste restée dépliée');
  await s.p.evaluate(() => document.querySelectorAll('.battue-add').forEach((d, i) => d.open = i === 0)); await s.p.waitForTimeout(100);
  ok(await noOverflow(s.p), 'onglet : pas de débordement');
  ok(!s.errs.length, 'aucune erreur ' + s.errs.join(' | '));
  if (process.env.SHOTS) await s.p.locator('section.battues').screenshot({ path: `${process.env.SHOTS}/battues-${W}.png` });
  await s.close();
  ok(B()[h1]?.djokhodthai?.p === 'jynette' && B()[h1]?.shiruun, 'inscriptions enregistrées (shared/battues)');

  // Idriss inscrit Reaksa : nouvelle pour Jynette. Eden inscrit Buyan, seul, à la chasse de nuit.
  s = await at('2026-12-27T16:00:00', 'idriss@test.fr');
  await s.p.evaluate(() => document.querySelectorAll('.battue-add').forEach(d => d.open = true));
  await s.p.click(`[data-battue="${h1}"][data-battue-char="reaksa"]`); await s.p.waitForTimeout(300);
  await s.close();
  s = await at('2026-12-27T16:30:00', 'eden@test.fr');
  await s.p.evaluate(() => document.querySelectorAll('.battue-add').forEach(d => d.open = true));
  await s.p.click(`[data-battue="${h3}"][data-battue-char="buyan"]`); await s.p.waitForTimeout(300);
  await s.close();
  const nk = Object.keys(db).find(k => k.startsWith('news/battue') && k.includes('reaksa'));
  ok(nk && db[nk].to === 'jynette' && /Reaksa rejoint la chasse de groupe/.test(db[nk].text), 'nouvelle « Reaksa rejoint la chasse de groupe » pour Jynette');
  ok(!Object.keys(db).some(k => k.startsWith('news/battue') && k.includes('buyan')), 'personne d\'autre inscrit : pas de nouvelle');

  // Le jour de la chasse, avant le début : Shiruun se désinscrit, la fiche de Djokhodthai suit.
  const day1 = h1.slice(0, 10), slot1 = h1.slice(11);
  s = await at(`${day1}T06:00:00`, 'jynette@test.fr');
  await s.p.evaluate(() => go('djokhodthai')); await s.p.waitForTimeout(400);
  let st = await s.p.evaluate(() => ({ on: state.djokhodthai.checked.has('Chasse en groupe'), slot: state.djokhodthai.slots['Chasse en groupe'], w: state.djokhodthai.withActs?.['Chasse en groupe'], b: state.djokhodthai.battue }));
  ok(st.on && st.slot?.[0] === slot1 && st.w?.join() === 'reaksa,shiruun' && st.b === h1, 'fiche de Djokhodthai : action, moment et autres inscrits ajoutés');
  ok(await s.p.$eval('[data-act="Chasse en groupe"]', x => x.disabled), 'case « Chasse en groupe » verrouillée');
  ok(await s.p.evaluate(() => huntFor('djokhodthai', 'Chasse en groupe').rank === 'maitre'), 'tirage avec le rang de Shiruun (le plus élevé)');
  await s.p.evaluate(() => go('battues')); await s.p.waitForTimeout(300);
  await s.p.evaluate(() => document.querySelectorAll('.battue-add').forEach(d => d.open = true));
  await s.p.click(`[data-battue="${h1}"][data-battue-char="shiruun"]`); await s.p.waitForTimeout(400);
  st = await s.p.evaluate(() => ({ w: state.djokhodthai.withActs?.['Chasse en groupe'], sh: state.shiruun.checked.has('Chasse en groupe'), shb: state.shiruun.battue }));
  ok(st.w?.join() === 'reaksa' && !st.sh && !st.shb, 'désinscription de Shiruun : retiré de sa fiche et de celle de Djokhodthai');
  ok(await s.p.evaluate(() => huntFor('djokhodthai', 'Chasse en groupe').rank === 'elite'), 'tirage : rang le plus élevé restant (Reaksa, élite)');
  ok(!s.errs.length, 'aucune erreur ' + s.errs.join(' | '));
  await s.close();

  // Après le début : inscriptions closes.
  s = await at(`${day1}T09:00:00`, 'jynette@test.fr');
  ok(!(await s.p.$(`[data-battue="${h1}"]`)) && (await s.p.textContent('section.battues')).includes('inscriptions closes'), 'après le début : inscriptions closes');
  const shown = await s.p.$eval(`.battue[data-closed="${h1}"]`, x => x.innerText);
  const sheet = await s.p.evaluate(() => { const h = huntFor('djokhodthai', 'Chasse en groupe'); return { c: huntCatchTxt(h.catches), b: h.bird?.catches.length ? huntCatchTxt(h.bird.catches) : '' }; });
  ok(sheet.c ? shown.includes('Prises : ' + sheet.c) : /bredouille/.test(shown), 'inscriptions closes : prises du groupe, les mêmes que sur la fiche (' + (sheet.c || 'bredouille') + ')');
  ok(/Oiseaux : /.test(shown) && shown.includes(sheet.b), 'prises des oiseaux indiquées : ' + shown.split('\n').pop());
  ok(await s.p.$$eval('.battue:not([data-closed])', x => x.length && x.every(e => !e.querySelector('.hunt'))), 'chasses encore ouvertes : aucune prise dévoilée');
  ok(await noOverflow(s.p), 'onglet avec prises : pas de débordement');
  if (process.env.SHOTS) await s.p.locator('section.battues').screenshot({ path: `${process.env.SHOTS}/battues-prises-${W}.png` });
  await s.p.evaluate(() => go('djokhodthai')); await s.p.waitForTimeout(400);
  ok(await noOverflow(s.p), 'fiche : pas de débordement');
  if (process.env.SHOTS) await s.p.screenshot({ path: `${process.env.SHOTS}/battue-fiche-${W}.png`, fullPage: true });
  await s.close();

  // Chasse de nuit, Buyan seul : la chasse a lieu quand même.
  const day3 = h3.slice(0, 10);
  s = await at(`${day3}T12:00:00`, 'eden@test.fr');
  const hk = await s.p.evaluate(() => { const h = huntFor('buyan', 'Chasse en groupe'); return h && { wait: !!h.wait, rank: h.rank }; });
  ok(hk && !hk.wait && hk.rank === 'confirme', 'seul inscrit : la chasse a lieu avec son propre rang');
  ok(!s.errs.length, 'aucune erreur ' + s.errs.join(' | '));
  await s.close();

  // Onglet ouvert avant le début : à l'heure dite, les prises apparaissent sans recharger. Fiche validée : ses prises font foi.
  s = await at(`${day3}T21:59:00`, 'eden@test.fr');
  const night = `.battue[data-closed="${h3}"]`;
  ok(!(await s.p.$(night)), 'une minute avant : inscriptions encore ouvertes');
  await s.ctx.clock.setFixedTime(new Date(`${day3}T22:00:10`)); await s.p.waitForTimeout(31000);
  ok(await s.p.$(night + ' .hunt'), 'à 22 h : prises affichées sans recharger');
  ok(/Prises : 7 × Yak/.test(await s.p.evaluate(h => { state.buyan.done = true; state.buyan.huntRes = { 'Chasse en groupe': { catches: [{ name: 'Yak', qty: 7 }], crew: ['buyan'], lead: 'buyan', rank: 'confirme' } }; renderBattues(); return document.querySelector(h).innerText; }, night)), 'fiche déjà validée : mêmes prises');
  ok(!s.errs.length, 'aucune erreur ' + s.errs.join(' | '));
  await s.close();

  // Le lendemain et jusqu'au dimanche : chasses passées gardées avec les mêmes prises ; le lundi, semaine suivante seulement.
  const nextDay = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  s = await at(`${nextDay(day1, 1)}T06:00:00`, 'jynette@test.fr');
  const later = await s.p.$eval(`.battue[data-closed="${h1}"]`, x => x.innerText);
  ok(/terminée/.test(later) && !/Aujourd'hui/.test(later) && later.split('\n').slice(-2).join() === shown.split('\n').slice(-2).join(), 'le lendemain : chasse terminée, mêmes prises');
  ok(await s.p.$$eval('.battue', x => x.length) === 3, 'les trois chasses de la semaine affichées');
  ok(await noOverflow(s.p), 'chasses passées : pas de débordement');
  if (process.env.SHOTS) await s.p.locator('section.battues').screenshot({ path: `${process.env.SHOTS}/battues-passees-${W}.png` });
  ok(!s.errs.length, 'aucune erreur ' + s.errs.join(' | ')); await s.close();
  s = await at('2027-01-04T04:00:00', 'jynette@test.fr');
  const sun = await s.p.$$eval('.battue', x => x.map(e => !!e.dataset.closed));
  ok(sun.join() === 'true,true,true,false,false,false', 'dimanche : les trois chasses passées, puis les trois de la semaine suivante');
  ok(await noOverflow(s.p) && !s.errs.length, 'dimanche : pas de débordement, aucune erreur ' + s.errs.join(' | ')); await s.close();
  s = await at('2027-01-04T06:00:00', 'jynette@test.fr');
  ok(await s.p.$$eval('.battue', x => x.length === 3 && x.every(e => !e.dataset.closed)), 'lundi après 5 h : plus que les chasses de la nouvelle semaine'); await s.close();
  await b.close(); })();
