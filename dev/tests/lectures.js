// Lectures Firestore (quota gratuit : 50 000 par jour) : rien n'est lu deux fois à l'ouverture, captures du jour lues à la demande,
// saisie des fiches regroupée, et les nouveautés des autres joueurs arrivent toujours en direct.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/lectures.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420), PORT = process.env.PORT || 8765, IMG = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), errs = [], ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' },
    'days/buyan/months/2026-12': { 20: { mood: 'Décembre', done: true } }, 'days/buyan/months/2026-11': { 12: { mood: 'Novembre', done: true } }, 'days/shiruun/months/2026-12-28~shot': { img: IMG, at: 1 } };
  const open = async (name, first) => {
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.clock.setFixedTime(new Date('2026-12-28T15:00:00+01:00'));
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, first ? seed : null]);
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForFunction(() => document.getElementById('login').hidden, null, { timeout: 60000 }); await p.waitForTimeout(700); return p; };
  const reads = p => p.evaluate(() => window.MOCK_READS.splice(0));
  const total = r => r.reduce((n, x) => n + x[2], 0), wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await (await open('nono', true)).close(); await (await open('jynette')).close(); await (await open('eden')).close();

  console.log('Ouverture');
  let eden = await open('eden'); const r = await reads(eden), by = {};
  r.filter(x => x[0] !== 'maj').forEach(x => { by[x[1]] = (by[x[1]] || 0) + 1; });
  const twice = Object.entries(by).filter(([, n]) => n > 1);
  ok(!twice.length, 'aucun document lu deux fois ' + JSON.stringify(twice));
  ok(!r.some(x => x[1].endsWith('~shot')), 'aucune capture lue d\'avance');
  ok(total(r) < 135, `lectures d'une ouverture : ${total(r)}, en ${r.length} demandes`);
  ok(await eden.evaluate(() => dayRecord(C.find(c => c.id === 'buyan'), new Date(2026, 11, 20))?.mood + dayRecord(C.find(c => c.id === 'buyan'), new Date(2026, 10, 12))?.mood) === 'DécembreNovembre', 'mois en cours et mois précédent chargés');
  const jyn = await open('jynette'); await reads(jyn);

  console.log('Nouvelles');
  const put = (p, L) => p.evaluate(async l => { const f = await import('https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js'); for (const [k, x] of l) await f.setDoc(f.doc({}, 'news', k), { from: 'nono', to: 'eden', charId: null, key: k, read: true, createdAt: '2026-12-10T12:00:00.000Z', ...x }); }, L);
  await put(eden, [...Array.from({ length: 120 }, (_, i) => ['x:' + i, { text: 'Ancienne ' + i }]), ['x:nonlue', { text: 'Vieille non lue', read: false }], ['x:jour', { text: 'Lue ce matin', createdAt: '2026-12-28T07:00:00.000Z' }],
    ['x:nuit', { text: 'Lue avant 5 h', createdAt: '2026-12-28T03:30:00.000Z' }], ['horn:vieux', { text: 'Vieux message de corne', charId: 'buyan' }], ['horn:recent', { text: 'Message de corne récent', charId: 'buyan', createdAt: '2026-12-20T12:00:00.000Z' }]]);
  await eden.close(); const ed2 = await open('eden'), rn = (await reads(ed2)).filter(x => x[1].startsWith('news'));
  ok(total(rn) === 2, 'ouverture : ' + total(rn) + ' nouvelles lues sur 125'); await ed2.evaluate(() => go('home'));
  const home = await ed2.textContent('.news'); ok(home.includes('Vieille non lue') && home.includes('Nouvelles du jour (1)') && home.includes('Lue ce matin') && !home.includes('Lue avant 5 h'), 'accueil : non lue ancienne et nouvelle du jour affichées');
  const ed3 = await open('eden'); await ed2.evaluate(() => { document.getElementById('news-read').click(); }); await ed2.waitForTimeout(1500);
  ok(await ed3.evaluate(() => myNews().filter(n => !n.read).length) === 0, 'lue sur un appareil : lue aussi sur l\'autre'); await ed3.close();
  await put(ed2, [['x:direct', { text: 'Toute fraîche', read: false, createdAt: '2026-12-28T14:00:00.000Z' }]]); await ed2.waitForTimeout(400);
  ok((await ed2.textContent('.news .badge')) === '1' && (await ed2.textContent('.news ul')).includes('Toute fraîche'), 'une nouvelle arrive en direct'); await reads(ed2);
  await ed2.evaluate(() => { window.MOCK_READ = 'coupe'; go('tableau'); }); await ed2.waitForTimeout(400);
  ok(await ed2.locator('#horn-retry').count() === 1, 'tableau, lecture ratée : « Réessayer »'); errs.splice(0);
  await ed2.evaluate(() => { window.MOCK_READ = ''; document.getElementById('horn-retry').click(); }); await ed2.waitForTimeout(400);
  ok((await ed2.locator('.horn-list .mail-text').allTextContents()).join('|') === 'Message de corne récent|Vieux message de corne' && !(await ed2.locator('#horn-retry').count()), 'tableau : anciens messages de la corne, le plus récent d\'abord');
  await reads(ed2); await ed2.evaluate(() => { go('home'); go('tableau'); }); await ed2.waitForTimeout(300); ok(!(await reads(ed2)).length, 'tableau rouvert : rien à relire');
  ok(await ed2.evaluate(() => !MOCK_WRITES.some(w => w[1].startsWith('news/x:') && w[0] !== 'set' && !['news/x:nonlue'].includes(w[1]))), 'aucune ancienne nouvelle réécrite'); await wide(ed2).then(x => ok(x, 'tableau sans débordement')); await ed2.close();
  await ctx.addInitScript(() => { window.MOCK_NOINDEX = true; });
  const ed4 = await open('eden'); ok(await ed4.evaluate(() => NEWS.filter(n => n.key.startsWith('x:')).length) === 124 && await ed4.evaluate(() => RP_SYNC.hasAllNews()), 'index absent : tout est lu comme avant, l\'appli s\'ouvre'); await reads(ed4);
  await put(ed4, [['x:direct2', { text: 'Sans index', read: false, createdAt: '2026-12-28T14:30:00.000Z' }]]); await ed4.waitForTimeout(400); ok(await ed4.evaluate(() => NEWS.some(n => n.text === 'Sans index')), 'index absent : le direct marche aussi');
  eden = ed4;

  console.log('Captures du jour');
  await eden.evaluate(() => go('shiruun')); await eden.waitForTimeout(400);
  const s = await reads(eden);
  ok(s.filter(x => x[1].endsWith('~shot')).length === 1 && await eden.evaluate(() => !!shotOf('shiruun')), 'lue en ouvrant la fiche : ' + JSON.stringify(s));
  await eden.evaluate(() => { go('home'); go('shiruun'); }); await eden.waitForTimeout(300); ok(!(await reads(eden)).length, 'fiche rouverte : rien à relire');
  await jyn.evaluate(i => { go('shiruun'); SHOTS.shiruun = i; RP_SYNC.saveShot('shiruun', i); }, IMG + '#2'); await eden.waitForTimeout(400);
  ok(await eden.evaluate(() => shotOf('shiruun')).then(x => x?.endsWith('#2')), 'nouvelle capture reçue en direct');

  console.log('En direct');
  await jyn.evaluate(() => { state.shiruun.mood = 'Serein'; RP_SYNC.save(); }); await eden.waitForTimeout(1300);
  ok(await eden.evaluate(() => state.shiruun.mood) === 'Serein', 'la journée d\'un autre joueur arrive');
  await jyn.evaluate(() => RP_SYNC.saveEvent('e1', { type: 'fete', text: 'Fête', date: '2026-12-29', by: 'jynette', at: Date.now() })); await eden.waitForTimeout(400);
  ok(await eden.evaluate(() => !!GROUP_EVENTS.e1), 'un événement arrive');

  console.log('Saisie d\'une fiche');
  await eden.evaluate(() => go('cheyenne')); await eden.waitForTimeout(150); await eden.evaluate(() => document.querySelector('.tabs [data-view="fiche"]').click()); await eden.waitForTimeout(300);
  await eden.evaluate(() => document.querySelector('[data-fp-edit]').click()); await eden.waitForTimeout(150);
  await eden.evaluate(() => document.querySelectorAll('.fp-form details').forEach(d => { d.open = true; }));
  const F = ['epithet', 'race', 'origine', 'fonction', 'apparence'], writes = () => eden.evaluate(() => MOCK_WRITES.filter(w => w[1] === 'days/cheyenne/months/fiche').length);
  const saved = k => eden.evaluate(x => JSON.parse(localStorage.getItem('mockdb'))['days/cheyenne/months/fiche']?.[x], k);
  for (const k of F) { await eden.fill('#fp-' + k, 'Texte ' + k); await eden.waitForTimeout(400); }
  ok(await writes() === 0, 'rien n\'est envoyé pendant la saisie'); await eden.waitForTimeout(3200);
  ok(await writes() === 1 && await saved('race') === 'Texte race' && await saved('apparence') === 'Texte apparence', `cinq champs : ${await writes()} enregistrement`);
  for (let i = 0; i < 9; i++) { await eden.clock.setFixedTime(new Date(Date.parse('2026-12-28T15:01:00+01:00') + i * 1500)); await eden.fill('#fp-race', 'Suite ' + i); await eden.waitForTimeout(150); }
  ok(await writes() === 2, 'longue saisie sans pause : envoyée quand même au bout de 12 s');
  await eden.fill('#fp-race', 'Avant de partir'); await eden.evaluate(() => go('home')); await eden.waitForTimeout(200);
  ok(await saved('race') === 'Avant de partir', 'enregistré aussitôt en changeant de page');
  await eden.evaluate(() => go('cheyenne')); await eden.waitForTimeout(300); await eden.fill('#fp-race', 'Appli fermée'); await eden.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await eden.waitForTimeout(200);
  ok(await saved('race') === 'Appli fermée', 'enregistré aussitôt en quittant l\'appli');
  await eden.fill('#fp-race', 'Terminé'); await eden.evaluate(() => document.querySelector('[data-fp-done]').click()); await eden.waitForTimeout(200);
  ok(await saved('race') === 'Terminé', 'enregistré aussitôt avec « Terminé »');
  ok(await wide(eden) && await wide(jyn), 'pas de débordement'); ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
