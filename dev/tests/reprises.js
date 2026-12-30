// Reprises après une coupure ou un geste interrompu : défilement au doigt, mois de l'historique, potion, événement supprimé,
// registre de chasse déjà à jour.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/reprises.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420), PORT = process.env.PORT || 8765;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), errs = [], ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' },
    'shared/potions': { stock: { antidote: 2, cataplasme: 1 }, cap: 20 }, 'shared/chasse': { ranks: { buyan: { rank: 'expert', at: '2026-11-02' } } },
    'days/buyan/months/2026-10': { 12: { mood: 'Souvenir d\'octobre', done: true } } };
  const open = async (name, first) => {
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.clock.setFixedTime(new Date('2026-12-28T15:00:00+01:00'));
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, first ? seed : null]);
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForFunction(() => document.getElementById('login').hidden && !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(400); return p; };
  await (await open('nono', true)).close();
  const eden = await open('eden'), jyn = await open('jynette');
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')));
  const cut = (p, on) => p.evaluate(v => { window.MOCK_READ = v; }, on ? 'coupe' : null);
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

  console.log('Défilement au doigt');
  await eden.evaluate(() => { go('steppe'); document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })); });
  await jyn.evaluate(() => RP_SYNC.steppeSet({ items: { z1: { title: 'Après le défilement', desc: '', anon: false, p: 'jynette', at: Date.now() } } })); await eden.waitForTimeout(600);
  ok((await eden.textContent('#view')).includes('Après le défilement'), 'la nouveauté d\'un autre joueur s\'affiche');

  console.log('Historique pendant une coupure');
  await cut(eden, true); await eden.evaluate(() => { state.buyan.view = 'history'; go('buyan'); });
  for (let i = 0; i < 2; i++) { await eden.click('#cal-prev'); await eden.waitForTimeout(300); }
  ok(await eden.locator('#cal-retry').count() === 1 && await wide(eden), 'octobre illisible : message et « Réessayer »');
  const renders = await eden.evaluate(async () => { let n = 0; const o = new MutationObserver(() => n++); o.observe(document.getElementById('view'), { childList: true }); await new Promise(r => setTimeout(r, 500)); o.disconnect(); return n; });
  ok(renders === 0, 'pas d\'essais en boucle');
  await cut(eden, false); await eden.click('#cal-retry'); await eden.waitForTimeout(500);
  ok(await eden.locator('#cal-retry').count() === 0 && await eden.evaluate(() => dayRecord(C.find(c => c.id === 'buyan'), new Date(2026, 9, 12))?.mood) === 'Souvenir d\'octobre', '« Réessayer » : octobre est là');
  await cut(eden, true); await eden.click('#cal-prev'); await eden.waitForTimeout(300); await cut(eden, false);
  await eden.evaluate(() => window.dispatchEvent(new Event('online'))); await eden.waitForTimeout(400);
  ok(await eden.locator('#cal-retry').count() === 0 && await eden.evaluate(() => RP_SYNC.hasMonth(2026, 8)), 'retour du réseau : septembre rechargé tout seul');

  console.log('Potion pendant une coupure');
  const take = async () => { await eden.evaluate(() => go('potions')); await eden.waitForTimeout(150); await eden.evaluate(() => document.querySelector('#pot-antidote [data-pot-take]').click()); await eden.waitForTimeout(150);
    await eden.selectOption('#pot-antidote [data-pot-char]', 'buyan'); await eden.evaluate(() => document.querySelector('#pot-antidote [data-pot-take-ok]').click()); await eden.waitForTimeout(500); };
  const seen = () => eden.evaluate(() => [potData().stock.antidote, invAll('buyan').p_antidote?.q || 0]);
  await cut(eden, true); await take();
  ok(/pas pu être prise/.test(await eden.textContent('.potions')) && !/Plus de Antidote/.test(await eden.textContent('.potions')), 'le message parle de la connexion, pas du stock');
  ok(JSON.stringify(await seen()) === '[2,0]' && await wide(eden), 'stock et inventaire affichés comme avant');
  await cut(eden, false); await take();
  ok(JSON.stringify(await seen()) === '[1,1]' && (await db(eden))['shared/potions'].stock.antidote === 1, 'au retour du réseau, la potion se prend');

  console.log('Événement supprimé après le rappel de la veille');
  await jyn.evaluate(() => RP_SYNC.saveEvent('ev1', { type: 'fete', text: 'Fête', date: '2026-12-29', by: 'jynette', at: Date.now() })); await jyn.waitForTimeout(300);
  await jyn.evaluate(() => { const d = JSON.parse(localStorage.getItem('mockdb')); for (const p of ['eden', 'jynette']) d['news/event:ev1:rappel:' + p] = { from: 'iloh', to: p, text: 'Demain : « Fête ».', charId: null, key: 'event:ev1:rappel:' + p, read: false, createdAt: new Date().toISOString() };
    localStorage.setItem('mockdb', JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage', { key: 'mockdb' })); }); await eden.waitForTimeout(500);
  const news = p => p.evaluate(() => myNews().filter(n => n.key.includes('rappel')).length);
  ok(await news(eden) === 1 && await news(jyn) === 1, 'rappel affiché tant que l\'événement existe');
  await jyn.evaluate(() => removeGroupEvent('ev1')); await eden.waitForTimeout(600);
  ok(await news(eden) === 0 && await news(jyn) === 0, 'événement supprimé : rappel retiré chez tous');
  await jyn.evaluate(() => { window.MOCK_NET = 1; RP_SYNC.dropNews(['x:absente']); }); await jyn.waitForTimeout(500);
  ok(!/Refusé|nouvel essai|Non/.test(await jyn.textContent('#sync-state')) && await jyn.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith('iloh-attente:'))), 'nouvelle qui n\'existe plus : aucun avertissement');

  console.log('Registre de chasse');
  const hunts = () => eden.evaluate(async () => { const n0 = MOCK_WRITES.length; huntLedgerSync(); await new Promise(r => setTimeout(r, 2000)); return MOCK_WRITES.slice(n0).filter(w => w[1].startsWith('shared/chasse-')).length; });
  await eden.evaluate(() => { const s = state.buyan; s.checked.add('Chasse solo'); s.done = true; s.huntRes = { 'Chasse solo': { mode: 'solo', catches: [{ name: 'Lapin', qty: 2 }], bird: { name: 'Faucon', catches: [{ name: 'Lièvre', qty: 1 }] } } }; LEDGER['2026-12'] ||= {}; });
  const sum = await eden.evaluate(() => huntSum('buyan', rpDay)); ok(!!sum?.c, 'chasse du jour résumée : ' + JSON.stringify(sum));
  await eden.evaluate(() => { const s = huntSum('buyan', rpDay); LEDGER['2026-12'].buyan = { 28: Object.fromEntries(Object.entries(s).sort(([a], [b]) => a < b ? -1 : 1)) }; });
  ok(await hunts() === 0, 'déjà au registre (cases dans un autre ordre) : rien à réécrire');
  await eden.evaluate(() => { LEDGER['2026-12'].buyan[28].c = { Lapin: 1 }; });
  ok(await hunts() >= 1, 'registre différent : corrigé');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
