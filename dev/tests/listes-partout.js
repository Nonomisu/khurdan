// Inventaire : chaque <select> et chaque champ à suggestions de l'appli est affiché puis ouvert pour de vrai.
// Compare au code : une liste ajoutée sans être vérifiée ici fait échouer le test.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/listes-partout.js [largeur] [dossier de captures]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420), SHOTS = process.argv[3], doigt = W < 800;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
// [endroit, joueur, préparation (dans la page), sélecteur]
const L = [
  ['Recherche : personnage', 'eden', () => go('search'), '#search-who'],
  ['Carte, yourte des invités : accueillir un invité', 'nono', () => { go('iloh'); ilohView.sel = '53'; renderIloh(); }, '[data-guest-add]'],
  ['Logistique, demande : pour qui', 'eden', () => go('logistique'), '#req-char'],
  ['Potions, prendre : pour qui', 'jynette', () => { potView.take = 'antidote'; go('potions'); }, '[data-pot-char]'],
  ['Potions, commander : pour qui', 'jynette', () => { potView.take = null; potView.order = 'antidote'; go('potions'); }, '[data-pot-char]'],
  ['Potions, stock de Cheyenne : ajouter', 'eden', () => go('potions'), '#pot-add'],
  ['Nouvelles de la steppe : annoncée par', 'eden', () => go('steppe'), '#steppe-char'],
  ['Projets, étape : personnages réservés', 'eden', () => { projView.open = true; go('projets'); document.getElementById('proj-step-add').click(); }, '[data-proj-who-add]'],
  ['Boîte aux lettres, corne : destinataire', 'eden', () => { mailView.open = true; mailView.kind = 'horn'; go('tableau'); }, '#mail-to'],
  ...['amours', 'compagnons', 'armes'].map(k => [`Fiche de personnage, ${k} : icône`, 'eden', async k => { fpEdit.add('buyan'); state.buyan.view = 'fiche'; go('buyan'); await new Promise(r => setTimeout(r, 600)); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); if (!document.querySelector(`[data-fp-l="${k}"]`)) { const f = FICHES.buyan ||= {}; f[k] = [{ ic: FP_LISTS[k].ic[0][0], n: 'Essai' }]; renderChar('buyan'); } }, `select[data-fp-l="${k}"]`, k]),
  ...['jour', 'mois'].map(k => [`Fiche de personnage, naissance : ${k}`, 'eden', async () => { fpEdit.add('buyan'); state.buyan.view = 'fiche'; go('buyan'); await new Promise(r => setTimeout(r, 600)); }, '#fp-' + k]),
  ['Maître de chasse : rang', 'jynette', () => { masterView.open.add('buyan'); go('chasse'); }, '[data-h-rank]'],
  ['Maître de chasse : taille de l\'oiseau', 'jynette', () => go('chasse'), 'select[data-h-bird]'],
  ['Maître de chasse : donner un rang à', 'jynette', () => go('chasse'), '#h-add'],
  ['Journée, nuit à venir : avec qui', 'eden', () => { fpEdit.clear(); state.buyan.view = 'day'; setCalm('buyan', true); go('buyan'); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, '[data-calm-select="next"]'],
  ['Journée, nuit précédente : avec qui', 'eden', () => { setPrev('buyan', { nightStates: ['Nuit calme'] }); state.buyan.prevEdit = true; go('buyan'); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, '[data-calm-select="prev"]'],
  ['Journée jouée en RP : avec qui', 'eden', () => { setRp('buyan', true, 'pnj'); state.buyan.view = 'day'; go('buyan'); }, '[id^="rp-with-"]'],
  ['Journée, gérer les activités : catégorie', 'eden', () => { setRp('buyan', false); state.buyan.manageActs = true; go('buyan'); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, '.cat-move'],
  ['Journée, nouvel événement : groupe', 'eden', () => { state.buyan.manageActs = false; state.buyan.eventEdit = true; state.buyan.eventGroup = 'Khurdans'; go('buyan'); }, '[id^="ev-group-"]'],
  ['Suggestions · Projets, étape : action', 'eden', () => go('projets'), '.proj-step-act'],
  ['Suggestions · Projets : activité liée', 'eden', () => go('projets'), '#proj-act'],
  ['Suggestions · Boîte aux lettres : nom', 'eden', () => { mailView.open = true; go('tableau'); }, '#mail-name'],
  ['Suggestions · Compléments d\'un personnage recopié', 'nono', () => { state.tamachag.view = 'day'; go('tamachag'); }, '[id^="xadd-"]'],
];
// Restes de Journée RP : aucun personnage d'Iloh ne peut les afficher tel quel (vérifiés plus bas en forçant l'affichage).
const FORCE = [
  ['Contrat de chasse : rang', 'eden', () => { state.buyan.eventEdit = false; CONTRACTS.buyan = { start: isoDay(rpDay), days: 5, rank: '' }; const c = C.find(c => c.id === 'buyan'); if (!allActs(c).includes(CONTRACT_ACT)) (c.acts.metier ||= []).push(CONTRACT_ACT); go('buyan'); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, 'select[data-contract]'],
  ['Nuit précédente du couple : avec', 'eden', () => { C.find(c => c.id === 'buyan').hotNights = true; setPrev('buyan', { night: { hot: true, with: null } }); state.buyan.prevEdit = true; go('buyan'); document.querySelectorAll('#view details').forEach(d => { d.open = true; }); }, '[id^="prev-with-"]'],
];
(async () => {
  const b = await chromium.launch(); const errs = [], pages = {}, seen = new Set();
  const src = fs.readFileSync(path.join(__dirname, '../../app.js'), 'utf8');
  const open = async who => { const ctx = await b.newContext({ viewport: { width: W, height: 900 }, hasTouch: doigt, isMobile: doigt });
    await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
    if (!SHOTS) await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
    await ctx.route('https://discord.com/api/webhooks/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m"}' }));
    const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(who + ' ' + e.message));
    await p.addInitScript(w => { window.name = w; window.MOCK_EMAIL = w + '@test.fr'; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify({ 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' } })); }, who);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(2200);
    return pages[who] = p; };
  let n = 0;
  for (const [nom, who, prep, sel, arg] of [...L, ...FORCE]) {
    const p = pages[who] || await open(who); let why = '';
    try {
      await p.evaluate(prep, arg); await p.waitForTimeout(900);
      const f = p.locator('#view').locator(sel).first(); if (!await f.count()) throw Error('introuvable');
      await f.evaluate(e => { for (let d = e; d = d.parentElement?.closest('details');) d.open = true; }); await p.waitForTimeout(80);
      await f.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(80);
      const tag = await f.evaluate(e => e.tagName), look = await f.evaluate(e => { const c = getComputedStyle(e); return e.tagName !== 'SELECT' || (c.appearance === 'none' && c.backgroundImage.includes('gradient')); });
      const r = await f.boundingBox(); doigt ? await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2) : await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(150);
      const st = await p.evaluate(() => { const x = document.querySelector('#lst, #lst-sug'); if (!x) return null; const q = x.getBoundingClientRect(); return { id: x.id, n: x.children.length, dans: q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight, large: document.documentElement.scrollWidth <= innerWidth }; });
      if (!look) why = 'champ non habillé'; else if (!st) why = 'liste non ouverte'; else if (st.id !== (tag === 'SELECT' ? 'lst' : 'lst-sug') || !st.dans || !st.large) why = JSON.stringify(st);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `partout-${String(++n).padStart(2, '0')}-${W}.png`) });
      if (!st) throw Error(why);
      const o = p.locator('#lst .lst-o, #lst-sug .lst-o').last(), t = await o.textContent(); await o.scrollIntoViewIfNeeded(); doigt ? await o.tap() : await o.click(); await p.waitForTimeout(100);
      if (await p.locator('#lst, #lst-sug').count()) why ||= 'reste ouverte après le choix';
      if (tag === 'INPUT' && await f.inputValue() !== t) why ||= 'suggestion non reprise';
      seen.add(sel);
    } catch (e) { why = e.message.split('\n')[0]; }
    ok(!why, nom + (why ? ' : ' + why : ''));
  }
  console.log('Code');
  const selects = src.match(/<select [^>]*>/g) || [], champs = src.match(/<input [^>]*data-list=[^>]*>/g) || [];
  ok(selects.length === 20 && champs.length === 4, `${selects.length} listes et ${champs.length} champs à suggestions dans le code (20 et 4 vérifiés ici)`);
  ok(!/<input [^>]*\slist=/.test(src), 'aucun champ ne passe par le menu du navigateur');
  // Clavier et saisie dans un champ à suggestions
  const p = pages.eden; await p.evaluate(() => { projView.open = true; projView.acts = []; go('projets'); }); await p.waitForTimeout(300);
  await p.focus('#proj-act'); await p.keyboard.type('ronde'); const k = await p.locator('#lst-sug .lst-o').count(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); const v = await p.inputValue('#proj-act');
  ok(k > 0 && /ronde/i.test(v) && !await p.locator('#lst-sug').count(), `suggestions filtrées à la frappe, Entrée reprend « ${v} »`);
  await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok(await p.evaluate(x => projView.acts.includes(x), v), 'second Entrée : ajoutée');
  await p.fill('#proj-act', 'Ranger les selles'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok(await p.evaluate(() => projView.acts.includes('Ranger les selles')), 'texte libre toujours possible');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await b.close();
})();
