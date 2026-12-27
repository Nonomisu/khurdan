// Cases et puces à cocher : aucune ne garde le style du navigateur, page par page, et chacune se coche au toucher.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/cases.js [largeur] [dossier de captures]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420), SHOTS = process.argv[3], doigt = W < 800;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
// [page, préparation, cases attendues (au moins une de chaque)]
const PAGES = [
  ['Boîte aux lettres, annonce', () => { mailView.open = true; mailView.kind = 'public'; go('tableau'); }, ['[name="mail-kind"]', '[name="mail-mode"]', '#mail-anon']],
  ['Boîte aux lettres, corne', () => { mailView.kind = 'horn'; go('tableau'); }, ['[name="mail-kind"]', '[name="mail-mode"]']],
  ['Événements', () => { evView.open = true; go('events'); }, ['#ev-daily']],
  ['Accueil', () => go('home'), ['#fx-toggle']],
  ['Projets', () => { PROJECTS.essai = { title: 'Essai', goal: 5, acts: ['Ronde'], by: 'eden', at: Date.now() }; go('projets'); }, []],
  ['Journée', () => { state.buyan.view = 'day'; go('buyan'); }, ['[data-act]', '[data-proj-do]', '[id^="rp-"]', '[id^="trip-"]', '[id^="keep-"]', '[id^="violet-"]']],
  ['Journée, voyage et événement', () => { go('buyan'); document.getElementById('trip-buyan').click(); state.buyan.eventEdit = true; state.buyan.eventGroup = 'Khurdans'; go('buyan'); }, ['[data-mode]', '[data-ev-except]']],
  ['Journée, histoire en cours', () => { ARCS.buyan = [{ id: 'a1', title: 'Essai', steps: [{ t: 'Étape', done: true }], done: false }]; go('buyan'); }, ['[data-arc-done]', '[data-step]']],
  ['Journée, nuit précédente', () => { document.getElementById('trip-buyan').click(); state.buyan.eventEdit = false; state.buyan.prevEdit = true; go('buyan'); }, ['[data-prev-night]', '[data-next-night]']],
  ['Journée, options de couple (forcées)', () => { C.find(c => c.id === 'buyan').hotNights = true; setPrev('buyan', { night: { hot: true, with: null } }); go('buyan'); }, ['[id^="prev-hot-"]', '[id^="hot-"]']],
];
(async () => {
  const b = await chromium.launch(), errs = [];
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, hasTouch: doigt, isMobile: doigt, deviceScaleFactor: SHOTS ? 2 : 1 });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  if (!SHOTS) await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.name = 'eden'; window.MOCK_EMAIL = 'eden@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify({ 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' } })); });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(1800);
  let i = 0;
  for (const [nom, prep, want] of PAGES) {
    await p.evaluate(prep); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelectorAll('#view details').forEach(d => { d.open = true; })); await p.waitForTimeout(150);
    const r = await p.evaluate(want => { const L = [...document.querySelectorAll('input[type=checkbox], input[type=radio]')].filter(e => e.offsetParent);
      const bad = L.filter(e => { const c = getComputedStyle(e), q = e.getBoundingClientRect(); return c.appearance !== 'none' || Math.abs(q.width - q.height) > .5 || q.width < 17 || q.width > 21 || c.borderTopWidth === '0px' || (e.type === 'radio') !== (c.borderRadius === '50%'); });
      return { n: L.length, bad: bad.map(e => e.id || e.outerHTML.slice(0, 90)), manque: want.filter(s => !L.some(e => e.matches(s))), large: document.documentElement.scrollWidth <= innerWidth }; }, want);
    ok(!r.bad.length && !r.manque.length && r.large, `${nom} : ${r.n} cases habillées` + (r.bad.length ? ' ; mal dessinées ' + r.bad : '') + (r.manque.length ? ' ; absentes ' + r.manque : '') + (r.large ? '' : ' ; débordement'));
    if (SHOTS) { const f = p.locator(want[0] || 'input').first(); await f.evaluate(e => e.scrollIntoView({ block: 'center' })).catch(() => {}); await p.waitForTimeout(100); await p.screenshot({ path: path.join(SHOTS, `cases-${++i}-${W}.png`) }); }
  }
  console.log('Cocher');
  await p.evaluate(() => { mailView.kind = 'public'; go('tableau'); }); await p.waitForTimeout(800);
  const hit = async s => { const l = p.locator(s); await l.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(100); doigt ? await l.tap() : await l.click(); await p.waitForTimeout(250); };
  await hit('#mail-anon'); ok(await p.isChecked('#mail-anon') && await p.evaluate(() => getComputedStyle(document.getElementById('mail-anon'), '::after').opacity === '1'), 'case cochée, coche visible');
  await hit('[name="mail-mode"][value="oral"]'); ok(await p.isChecked('[value="oral"]') && !await p.isChecked('[value="ecrit"]'), 'puce : un seul choix à la fois');
  await hit('[name="mail-kind"][value="horn"]'); ok(await p.locator('#mail-to').count() === 1, 'puce « corne » : le destinataire apparaît');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close();
})();
