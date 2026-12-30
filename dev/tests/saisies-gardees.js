// Rien de ce qui est tapé ne se perd : réseau coupé (avertissement, reprise à la prochaine ouverture), enregistrement refusé puis
// renvoyé, texte pas encore publié gardé quand un autre joueur agit, page laissée ouverte après 5 h, image Discord de la bonne fiche.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/saisies-gardees.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420);
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), errs = []; let posts = 0;
  // Un contexte par partie : les deux se jouent en même temps, chacune avec sa base.
  const world = async () => { const ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
  // Image « capturée » : le texte de la carte, pour vérifier de quelle fiche il s'agit.
  await ctx.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: 'window.htmlToImage={toBlob:async c=>{(window.SHOTS=window.SHOTS||[]).push({t:c.innerText,w:c.offsetWidth,g:getComputedStyle(c).getPropertyValue("--gold")});return new Blob(["png"])}};', contentType: 'application/javascript' }));
  await ctx.route('https://discord.com/api/webhooks/**', async r => { posts++; await new Promise(x => setTimeout(x, 200)); r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m1"}' }); });
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/eden@test.fr': { player: 'eden', role: 'joueur' }, 'access/idriss@test.fr': { player: 'idriss', role: 'joueur' } };
  const open = async (name, first, at) => {
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
    if (at) await p.clock.install({ time: at });
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, first ? seed : null]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForFunction(() => document.getElementById('login').hidden && !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(400); return p; };
  await (await open('nono', true)).close(); return open; };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')));
  const notes = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('iloh-attente:')).length);
  const mood = async (p, id) => { const k = await p.evaluate(() => [RP_APP.ym, RP_APP.day]); return (await db(p))[`days/${id}/months/${k[0]}`]?.[k[1]]?.mood; };
  const state = p => p.evaluate(() => { const e = document.getElementById('sync-state'); return e.classList.contains('on') ? e.textContent : ''; });
  const saisies = async () => { const open = await world();
  let eden = await open('eden');
  const [X, Y] = await eden.evaluate(() => RP_APP.owned()); console.log('Fiches : ' + X + ', ' + Y);
  const type = (p, id, t) => p.evaluate(([id, t]) => { if (current !== id) go(id); const f = document.getElementById('mood-' + id); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); }, [id, t]);

  console.log('Réseau coupé');
  await type(eden, X, 'Avant la coupure'); await eden.waitForTimeout(1000);
  ok(await mood(eden, X) === 'Avant la coupure' && await notes(eden) === 0, 'avec réseau : enregistré, plus rien en attente');
  await eden.evaluate(() => { window.MOCK_NET = 'coupe'; });
  await type(eden, X, 'Tapé sans'); await eden.waitForTimeout(900); await type(eden, X, 'Tapé sans réseau'); await eden.waitForTimeout(5300);
  ok(/en attente.*gardée ici/.test(await state(eden)), 'avertissement qui reste affiché : « ' + await state(eden) + ' »');
  ok(await eden.evaluate(() => { const r = document.getElementById('sync-state').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }), 'avertissement entier à l\'écran');
  await eden.close(); let p2 = await open('idriss');
  ok(await mood(p2, X) === 'Avant la coupure', 'appli fermée avant le retour du réseau : pas encore dans la base');
  eden = await open('eden');
  ok(await mood(eden, X) === 'Tapé sans réseau' && await notes(eden) === 0, 'à la réouverture : le texte part tout seul');
  ok(await eden.evaluate(id => { go(id); return document.getElementById('mood-' + id).value; }, X) === 'Tapé sans réseau', 'et il est sur la fiche');

  console.log('Même case changée ailleurs pendant la coupure');
  await eden.evaluate(() => { window.MOCK_NET = 'coupe'; }); await type(eden, X, 'Version du téléphone'); await eden.waitForTimeout(900); await eden.close();
  await p2.evaluate(id => { const d = JSON.parse(localStorage.getItem('mockdb')); d[`days/${id}/months/${RP_APP.ym}`][RP_APP.day].mood = 'Version du PC'; localStorage.setItem('mockdb', JSON.stringify(d)); }, X);
  eden = await open('eden');
  ok(await mood(eden, X) === 'Version du PC' && (await eden.textContent('.update-bar')).includes('Version du téléphone'), 'rien n\'est remplacé : un bandeau montre la saisie');
  ok(await eden.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement');
  await eden.click('.update-bar button >> nth=0'); await eden.waitForTimeout(2500);
  ok(await mood(eden, X) === 'Version du téléphone' && await notes(eden) === 0, '« Remettre ma saisie » la remet');

  console.log('Enregistrement refusé');
  await eden.evaluate(() => { window.MOCK_NET = 1; }); await type(eden, X, 'Refusé une fois'); await eden.waitForTimeout(1200);
  ok(/nouvel essai/.test(await state(eden)), 'signalé : « ' + await state(eden) + ' »');
  await type(eden, Y, 'Autre fiche'); await eden.waitForTimeout(900);
  ok(await mood(eden, Y) === 'Autre fiche' && !/^Enregistré$/.test(await state(eden)), 'une autre saisie passe, sans annoncer « Enregistré » à tort');
  await eden.waitForTimeout(1500);
  ok(await mood(eden, X) === 'Refusé une fois' && await state(eden) === 'Enregistré', 'renvoyé tout seul, puis « Enregistré »');
  await eden.evaluate(() => { window.MOCK_NET = 1; }); await type(eden, X, 'Ancien texte'); await eden.waitForTimeout(900); await type(eden, X, 'Texte plus récent'); await eden.waitForTimeout(3500);
  ok(await mood(eden, X) === 'Texte plus récent', 'le renvoi ne remet jamais un texte plus ancien');

  console.log('Texte pas encore publié');
  let k = 0; const other = () => p2.evaluate(n => RP_SYNC.steppeSet({ items: { ['z' + n]: { title: 'Nouvelle ' + n, desc: '', anon: false, p: 'idriss', at: Date.now() } } }), ++k);
  const board = () => p2.evaluate(n => RP_SYNC.saveBoardNote('n' + n, { text: 'Annonce ' + n, sign: 'X', at: Date.now() }), ++k);
  const blur = () => eden.evaluate(() => document.activeElement?.blur());
  await eden.evaluate(() => go('steppe')); await eden.fill('#steppe-title', 'Mon titre'); await eden.fill('#steppe-desc', 'Une longue description'); await eden.selectOption('#steppe-char', '__anon'); await blur();
  await other(); await eden.waitForTimeout(500);
  ok((await eden.textContent('.steppe-ul')).includes('Nouvelle 1'), 'steppe : la nouvelle de l\'autre joueur s\'affiche');
  ok(await eden.inputValue('#steppe-title') === 'Mon titre' && await eden.inputValue('#steppe-desc') === 'Une longue description' && await eden.inputValue('#steppe-char') === '__anon', 'steppe : titre, description et signature gardés');
  await eden.click('#steppe-add'); await eden.waitForTimeout(400); await other(); await eden.waitForTimeout(500);
  ok(await eden.inputValue('#steppe-title') === '' && Object.values((await db(eden))['shared/steppe'].items).filter(x => x.title === 'Mon titre').length === 1, 'steppe : après « Publier », le formulaire est bien vidé');
  await eden.evaluate(() => { go('projets'); document.querySelector('.proj-new').open = true; }); await eden.fill('#proj-title', 'Mon projet'); await eden.fill('#proj-desc', 'Détails'); await eden.fill('#proj-act', 'Couper du bois'); await blur();
  await other(); await eden.waitForTimeout(500);
  ok(await eden.inputValue('#proj-title') === 'Mon projet' && await eden.inputValue('#proj-desc') === 'Détails' && await eden.inputValue('#proj-act') === 'Couper du bois' && await eden.isVisible('#proj-title'), 'projet : gardé, formulaire toujours ouvert');
  await eden.evaluate(() => { go('tableau'); document.querySelector('.mail-new').open = true; }); await eden.fill('#mail-text', 'Mon message'); await eden.fill('#mail-name', 'Un voisin'); await blur();
  await board(); await eden.waitForTimeout(500);
  ok(await eden.inputValue('#mail-text') === 'Mon message' && await eden.inputValue('#mail-name') === 'Un voisin' && (await eden.textContent('#view')).includes('Annonce ' + k), 'tableau : message gardé, annonce de l\'autre affichée');
  await eden.click('#mail-send'); await eden.waitForTimeout(400); await board(); await eden.waitForTimeout(500);
  ok((await eden.locator('#mail-text').count()) === 0 || await eden.inputValue('#mail-text') === '', 'tableau : vidé après « Déposer »');
  await eden.evaluate(() => go('logistique')); await eden.fill('#req-item', 'Une corde'); await eden.fill('#req-note', 'Longue'); await blur(); await other(); await eden.waitForTimeout(500);
  ok(await eden.inputValue('#req-item') === 'Une corde' && await eden.inputValue('#req-note') === 'Longue', 'logistique : demande gardée');
  await eden.evaluate(id => go(id), X); await eden.fill('#special-' + X, 'Réception'); await eden.check('#keep-' + X); await blur(); await other(); await eden.waitForTimeout(500);
  ok(await eden.inputValue('#special-' + X) === 'Réception' && await eden.isChecked('#keep-' + X), 'fiche : activité spéciale pas encore ajoutée, gardée');

  console.log('Image Discord');
  await eden.evaluate(() => { RP_DISCORD.webhook = 'https://discord.com/api/webhooks/1/abc'; });
  await eden.evaluate(([x, y]) => { go(x); document.getElementById('done-' + x).click(); go(y); }, [X, Y]); await eden.waitForTimeout(1800);
  let s = await eden.evaluate(() => window.SHOTS); const name = id => eden.evaluate(id => C.find(c => c.id === id).name, id);
  ok(posts === 1 && s.length === 1 && s[0].t.includes(await name(X)) && !s[0].t.includes(await name(Y)) && s[0].t.includes('Texte plus récent'), 'autre fiche ouverte aussitôt : c\'est la bonne image qui part');
  await eden.evaluate(y => { go(y); document.getElementById('done-' + y).click(); go('home'); }, Y); await eden.waitForTimeout(1800);
  s = await eden.evaluate(() => window.SHOTS);
  ok(posts === 2 && s[1]?.t.includes(await name(Y)) && await eden.evaluate(y => /Envoyé/.test(RP_DISCORD.status(y)), Y), 'retour à l\'accueil aussitôt : envoyée aussi');
  await eden.evaluate(y => go(y), Y); await eden.waitForTimeout(200);
  const real = await eden.evaluate(() => { const c = document.querySelector('#view .recap'); return { w: c.offsetWidth, g: getComputedStyle(c).getPropertyValue('--gold') }; });
  ok(s[1].w === real.w && s[1].g === real.g, 'même largeur et mêmes couleurs que la fiche à l\'écran');
  ok(await eden.evaluate(() => document.querySelectorAll('#view').length === 1 && document.querySelectorAll('.recap').length === 1 && document.documentElement.scrollWidth <= innerWidth), 'rien ne reste du dessin caché');
  await eden.close(); await p2.close(); };

  // Page laissée ouverte après 5 h
  const cinqHeures = async () => { const open = await world();
  let e5 = await open('eden', false, new Date(2027, 0, 12, 4, 50)); const load = p => p.evaluate(() => { window.MARK = 1; });
  await load(e5); await e5.clock.fastForward(8 * 60e3); ok(await e5.evaluate(() => window.MARK === 1), '5 h : à 4 h 58, rien ne bouge');
  await e5.clock.fastForward(4 * 60e3); await e5.waitForTimeout(1500);
  ok(await e5.evaluate(() => !window.MARK && RP_APP.iso === '2027-01-12'), '5 h : appareil au repos : la page passe au nouveau jour');
  await e5.close(); e5 = await open('eden', false, new Date(2027, 0, 13, 4, 58)); await load(e5);
  await e5.evaluate(() => go('steppe')); await e5.fill('#steppe-title', 'En cours'); await e5.clock.fastForward(4 * 60e3); await e5.waitForTimeout(800);
  ok(await e5.evaluate(() => window.MARK === 1 && document.querySelector('#steppe-title').value === 'En cours') && /nouvelle journée/.test(await e5.textContent('.update-bar')), '5 h : texte en cours pas coupé, un bandeau prévient');
  await e5.click('.update-bar button'); await e5.waitForTimeout(1500);
  ok(await e5.evaluate(() => !window.MARK && RP_APP.iso === '2027-01-13'), '5 h : « Passer à aujourd\'hui » recharge'); };
  await Promise.all([saisies(), cinqHeures()]);
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
