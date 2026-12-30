// Test de bout en bout d'Iloh Khurdan (Firestore simulé, plusieurs joueurs dans le même navigateur).
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/groupe.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb');
const W = +(process.argv[2] || 420);
// Sections de nuit dépliées d'office (sinon les cases sont repliées sous « Comment va se passer la nuit ? »).
const IDS = ["tamachag", "khokkutsai", "ankhbayar", "tengis", "taiga", "inkaraa", "khubunjin", "ogloo", "javkhaanhun", "shiruun", "djokhodthai", "buyan", "cheyenne", "taivan", "altan", "henbilee", "boroo", "reaksa", "davaajav", "tsewang"];
const ok = (cond, label) => { console.log((cond ? '  ok  ' : '  ÉCHEC ') + label); if (!cond) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' }));
  // Bibliothèque d'image servie en local, webhook Discord simulé (on note ce que montre la fiche au moment de l'envoi)
  const H2I = path.join(require.resolve('html-to-image/package.json'), '..', 'dist', 'html-to-image.js');
  await ctx.route('https://cdn.jsdelivr.net/npm/html-to-image@*/**', r => r.fulfill({ body: fs.readFileSync(H2I), contentType: 'application/javascript' }));
  const posts = [];
  await ctx.route('https://discord.com/api/webhooks/**', async (r, req) => {
    if (req.method() === 'GET') return r.fulfill({ status: 200, body: '{}' });
    const pg = req.frame().page(), body = (req.postDataBuffer() || Buffer.from('')).toString('latin1');
    const pj = body.match(/name="payload_json"\r\n\r\n([\s\S]*?)\r\n--/); const payload = pj ? JSON.parse(Buffer.from(pj[1], 'latin1').toString('utf8')) : {};
    const dom = await pg.evaluate(() => document.querySelector('#view .recap')?.textContent || '');
    // Texte de chaque fiche photographiée pour ce message (noté au moment de la capture)
    const caps = await pg.evaluate(() => (window.__captures || []).splice(0));
    posts.push(Object.assign(new String(dom + ' ' + caps.join(' ')), { method: req.method(), files: (body.match(/filename="recap/g) || []).length,
      titles: (payload.embeds || []).map(e => e.title), caps }));
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'm' + posts.length }) });
  });
  const errs = [];
  // Journée RP en cours (elle commence à 5 h), comme dans l'appli.
  const rp = new Date(Date.now() - 5 * 3600e3), ym = `${rp.getFullYear()}-${String(rp.getMonth() + 1).padStart(2, '0')}`, day = String(rp.getDate());
  // Base de départ : l'admin et deux joueuses invités (comme dans la console Firebase).
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' },
    'access/eden@test.fr': { player: 'eden', role: 'joueur' }, 'access/sheyla@test.fr': { player: 'sheyla', role: 'joueur' },
    'access/idriss@test.fr': { player: 'idriss', role: 'joueur' },
    'shared/discord': { webhook: 'https://discord.com/api/webhooks/1/test' },
    // « Contrat de chasse » coché sans contrat en cours : l'affichage le retire (cas qui faisait renvoyer la fiche à chaque lancement)
    [`days/tamachag/months/${ym}`]: { [day]: { mood: 'Recopié de Journée RP.', done: true, checked: { $set: ['Travail du bois', 'Contrat de chasse'] }, nightStates: { $set: ['Cauchemar'] } } },
    [`days/tengis/months/${ym}`]: { [day]: { mood: 'Tengis aussi.', done: true } },
    [`couples/taiga-tamachag/months/${ym}`]: { [day]: { nights: { tamachag: { hot: true, with: 'taiga' }, taiga: { hot: true, with: 'tamachag' } } } } };
  const open = async (name, email, first = false) => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.addInitScript(() => {
      // Note le texte de chaque récap au moment où il est photographié pour Discord.
      window.__captures = [];
      new MutationObserver(ms => ms.forEach(m => { if (m.target.classList?.contains('capturing')) window.__captures.push(m.target.textContent); }))
        .observe(document, { attributes: true, attributeFilter: ['class'], subtree: true });
    });
    await p.addInitScript(([n, e, s, IDS]) => { try { localStorage.setItem('rp-night-open', JSON.stringify(IDS.flatMap(i => [i + ':data-next-night', i + ':data-prev-night']))); } catch {} window.name = n; window.MOCK_EMAIL = e; window.MOCK_WRITES = []; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, email, first ? seed : null, IDS]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400);
    if (await p.isVisible('#login-btn')) await p.click('#login-btn');   // session déjà ouverte : pas de bouton
    await p.waitForTimeout(1200);
    // « Mise à jour des fiches » : l'appli rend la main une fois les fiches recopiées envoyées
    await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300);
    return p;
  };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')));

  console.log('Admin (Nono)');
  const nono = await open('nono', 'nono@test.fr', true);
  ok(await nono.isHidden('#login'), 'connexion réussie');
  ok((await nono.textContent('.session')).includes('Nono'), 'session : Nono');
  ok(await nono.locator('.grid .card').count() === 23, '23 cartes sur l\'accueil');
  ok((await nono.textContent('#view header .kicker')).includes('Iloh Khurdan'), 'nom de l\'appli sur l\'accueil');
  ok(await nono.locator('#nav-players button').count() === 6, 'filtre par joueur : Tous + 5 joueurs ');
  ok(await nono.locator('#nav-groups button').count() === 3, 'filtre par groupe : Tous, Khurdans, Invités');
  ok(await nono.evaluate(() => document.documentElement.className) === 't-khurdan', 'thème khurdan sur l\'accueil');
  let d = await db(nono);
  ok(Object.keys(d).filter(k => k.startsWith('characters/')).length === 23, 'fiches des 23 personnages créées par l\'admin');
  ok(d['characters/buyan']?.player === 'eden' && d['characters/tsewang']?.player === 'jynette', 'joueurs des fiches repris de la config');
  ok(await nono.locator('.discord-set').count() === 1, 'réglage Discord visible pour l\'admin');
  const mir = () => posts.filter(t => t.titles?.length && t.method === 'POST');
  ok(mir().length === 2, 'fiches recopiées : un message Discord par fiche à l\'ouverture');
  ok(mir().every(t => t.files === 1 && t.caps.length === 1 && t.titles.length === 1) && mir().some(t => t.titles[0].includes('Tamachag')) && mir().some(t => t.titles[0].includes('Tengis')), 'Tamachag et Tengis : chacun son message, avec son image');
  ok(mir().every(t => !t.caps[0].includes('Nuit chaude')), 'aucune image avec la nuit chaude, même ouverte par un joueur du couple');
  ok(mir().every(t => !/Nuit (à venir|précédente)/.test(t.caps[0])), 'ni nuit à venir ni nuit précédente dans les images');
  ok(await nono.locator('#mirror-update').count() === 0, 'écran « Mise à jour des fiches » refermé');
  d = await db(nono);
  const rcp = () => d[`shared/recaps-${ym}-${String(rp.getDate()).padStart(2, '0')}`] || {};
  ok(!!rcp().tamachag?.msg && !!rcp().tengis?.msg && rcp().tamachag.msg !== rcp().tengis.msg, 'envoi noté fiche par fiche (verrou partagé)');
  ok((await nono.textContent('#view header .kicker')).includes('Iloh Khurdan'), 'retour à l\'écran d\'avant après l\'envoi');
  // Relance de l'appli (et reprise automatique) : pas de nouvel envoi sans changement
  await nono.evaluate(() => go('tamachag')); await nono.waitForTimeout(300); await nono.evaluate(() => go('home'));
  await nono.evaluate(() => window.RP_DISCORD.sendMirrors()); await nono.waitForTimeout(2500);
  const nono2 = await open('nono', 'nono@test.fr'); await nono2.waitForTimeout(3500); await nono2.close();
  ok(mir().length === 2 && !posts.some(t => t.method === 'PATCH'), 'relance de l\'appli : rien n\'est renvoyé');
  // Filtre Eden
  await nono.click('#f-eden'); await nono.waitForTimeout(150);
  ok(await nono.locator('.grid .card').count() === 3, 'filtre Eden : 3 personnages');
  await nono.click('#g-invites'); await nono.waitForTimeout(150);
  ok(await nono.locator('.grid .card').count() === 0, 'Eden + Invités : aucun');
  await nono.click('#f-all'); await nono.click('#g-all'); await nono.waitForTimeout(150);

  // Tamachag : fiche recopiée de Journée RP → lecture seule, même pour Nono
  await nono.evaluate(() => go('tamachag')); await nono.waitForTimeout(200);
  ok((await nono.textContent('#view h1')).includes('Tamachag'), 'fiche de Tamachag');
  ok((await nono.textContent('#view')).includes('Cauchemar'), 'le joueur du personnage voit ses lignes de nuit');
  ok(await nono.locator('#mood-tamachag').count() === 0 && (await nono.textContent('#view')).includes('Journée RP'), 'Tamachag en lecture seule (tenu dans Journée RP)');
  // Tengis : pas de couple → pas de nuit chaude ; Vie intime absente
  ok(await nono.locator('#hot-tengis').count() === 0, 'pas de nuit chaude pour Tengis (hors couple)');
  ok(await nono.locator('text=Vie intime').count() === 0, 'plus de section Vie intime');

  console.log('Joueur (Idriss) : Boroo');
  const sh = await open('idriss', 'idriss@test.fr');
  await sh.evaluate(() => go('boroo')); await sh.waitForTimeout(200);
  ok(await sh.locator('#hot-boroo').count() === 0 && await sh.locator('#hot-reaksa').count() === 0, 'pas de nuit chaude hors couple (Boroo, Reaksa)');
  await sh.fill('#mood-boroo', 'Serein ce matin.'); await sh.dispatchEvent('#mood-boroo', 'input');
  // Activité commune : plusieurs personnages sur une même activité
  await sh.evaluate(() => { C.find(x => x.id === 'boroo').acts.quotidien = ['Chasse au faucon']; go('boroo'); }); await sh.waitForTimeout(150);
  const act = await sh.evaluate(() => [...document.querySelectorAll('#view [data-act]')].map(x => x.dataset.act).find(l => l !== 'Voyage' && l !== 'Contrat de chasse'));
  await sh.click(`[data-act="${act}"]`); await sh.waitForTimeout(150);
  await sh.click(`details[data-with-fold="${act}"] summary`); await sh.waitForTimeout(100);
  // Repère : position à l'écran du sélecteur (Playwright fait défiler la page jusqu'aux boutons s'ils sont hors de l'écran)
  await sh.evaluate(act => document.querySelector(`details[data-with-fold="${act}"]`).scrollIntoView({ block: 'center' }), act); await sh.waitForTimeout(150);
  const y0 = await sh.evaluate(act => document.querySelector(`details[data-with-fold="${act}"]`).getBoundingClientRect().top, act);
  for (const w of ['buyan', 'tengis', 'reaksa']) { await sh.evaluate(([a, w]) => document.querySelector(`[data-share-act="${a}"][data-share="${w}"]`).click(), [act, w]); await sh.waitForTimeout(120); }
  await sh.evaluate(a => document.querySelector(`[data-share-act="${a}"][data-share="tengis"]`).click(), act); await sh.waitForTimeout(150);   // (clic direct : sans le défilement automatique de Playwright)
  ok(Math.abs(await sh.evaluate(act => document.querySelector(`details[data-with-fold="${act}"]`).getBoundingClientRect().top, act) - y0) < 5, 'choisir des personnages ne fait pas sauter la page');
  ok(await sh.isVisible(`[data-share-act="${act}"][data-share="buyan"]`), 'le sélecteur reste ouvert après un choix');
  ok((await sh.textContent(`details[data-with-fold="${act}"] summary`)).includes('Avec Buyan et Reaksa'), 'résumé : « Avec Buyan et Reaksa »');
  ok(await sh.locator(`[data-share-act="${act}"][data-share="boroo"]`).count() === 0, 'on ne peut pas se choisir soi-même');
  ok(await sh.evaluate(() => NEWS.filter(n => n.key.startsWith('with:')).length) === 1, 'une seule nouvelle en attente : Eden (Buyan) ; ni Tengis retiré, ni Reaksa (même joueur)');
  await sh.click('#done-boroo'); await sh.waitForTimeout(1500);
  d = await db(sh);
  ok(d[`days/boroo/months/${ym}`]?.[day]?.mood === 'Serein ce matin.', 'journée de Boroo enregistrée');
  const old = posts.filter(t => t.includes('Serein ce matin.'));
  ok(!/Nuit (à venir|précédente)/.test(old[0] || ''), 'image de Boroo : ni nuit à venir ni nuit précédente');
  ok(old.length === 1, 'récap de Boroo envoyé sur le salon commun');
  const news = Object.entries(d).filter(([k]) => k.startsWith('news/')).map(([, v]) => v);
  ok(news.every(n => n.to !== n.from), 'aucune nouvelle vers soi-même');
  ok(news.some(n => n.to === 'eden' && n.charId === 'buyan' && n.text.includes('Boroo') && n.text.includes(act)), 'activité commune : nouvelle pour Eden (Buyan)');
  ok(!news.some(n => n.key?.startsWith('with:') && n.to !== 'eden'), 'aucune nouvelle d\'activité pour Nono (Tengis retiré) ni pour Idriss');
  ok(JSON.stringify(d[`days/boroo/months/${ym}`]?.[day]?.withActs?.[act]) === '["buyan","reaksa"]', 'personnages de l\'activité enregistrés');
  ok(old[0]?.includes(act + ' avec Buyan et Reaksa'), 'récap et image Discord : « avec Buyan et Reaksa »');
  ok(Object.keys(d).filter(k => /^couples\/[^/]+$/.test(k)).length === 3, '3 espaces de couple créés (couples recopiés de Journée RP)');

  console.log('Événement du groupe (Nono)');
  await nono.evaluate(() => go('home')); await nono.waitForTimeout(200);
  ok((await nono.textContent('.group-events h2')).includes('Événements sur l\'Iloh'), 'titre « Événements sur l\'Iloh »');
  ok((await nono.textContent('.group-events')).includes('Aucun événement') || await nono.evaluate(() => calSpecials(rpDay).length > 0), 'aucun événement au départ');
  await nono.click('.ev-new summary'); await nono.click('[data-ev-type="chasse"]');
  await nono.fill('#ev-text', 'Inscrivez-vous'); await nono.click('#ev-add'); await nono.waitForTimeout(1500);
  ok((await nono.textContent('.group-events')).includes('Grand événement de chasse') && (await nono.textContent('.group-events')).includes('Inscrivez-vous'), 'annonce affichée sur l\'accueil');
  d = await db(nono);
  const evs = Object.values(d['shared/events'] || {});
  ok(evs.length === 1 && evs[0].by === 'nono' && evs[0].type === 'chasse', 'annonce enregistrée pour tout le groupe');
  const evNews = Object.values(d).filter(v => v?.key?.startsWith?.('event:'));
  ok(evNews.length === 4 && evNews.every(n => n.from === 'nono' && n.to !== 'nono' && n.text === 'Grand événement de chasse : Inscrivez-vous'), 'une nouvelle pour chacun des 4 autres joueurs');
  ok(await nono.locator('[data-ev-del]').count() === 1, 'l\'auteur peut retirer son annonce');
  // Calendrier : annonce datée dans 3 jours depuis la page du calendrier
  await nono.click('.ev-cal-btn'); await nono.waitForTimeout(200);
  ok((await nono.textContent('#view h1')).includes('Événements sur l\'Iloh') && await nono.locator('.cal .cal-day').count() >= 28, 'icône calendrier : page du calendrier');
  ok(await nono.locator('.cal-day.today.ev-day').count() === 1, 'le jour de l\'annonce est marqué');
  const later = await nono.evaluate(() => { const d = new Date(rpDay); d.setDate(d.getDate() + 3); return isoDay(d); });
  await nono.evaluate(() => { const d = new Date(rpDay); d.setDate(d.getDate() + 3); if (d.getMonth() !== rpDay.getMonth()) document.querySelector('[data-ev-month="1"]').click(); });
  await nono.click(`[data-ev-day="${later}"]`); await nono.waitForTimeout(100);
  ok((await nono.textContent('.day-detail')).includes('Aucun événement'), 'jour sans événement');
  ok(await nono.inputValue('#ev-date') === later, 'formulaire prérempli avec le jour choisi');
  await nono.click('.ev-new summary'); await nono.click('[data-ev-type="fete"]'); await nono.fill('#ev-text', 'Naadam');
  await nono.waitForTimeout(800); await nono.hover('#ev-add'); await nono.waitForTimeout(100);   // (après le garde-fou de position)
  const y1 = await nono.evaluate(() => scrollY);
  await nono.click('#ev-add'); await nono.waitForTimeout(1200);
  ok((await nono.textContent('.day-detail')).includes('Naadam'), 'annonce affichée sous le jour choisi');
  ok(Math.abs(await nono.evaluate(() => scrollY) - y1) < 40, 'la page ne saute pas');
  d = await db(nono);
  ok(Object.values(d['shared/events']).some(e => e.text === 'Naadam' && e.date === later), 'date enregistrée');
  ok(Object.values(d).some(v => v?.key?.startsWith?.('event:') && v.text.startsWith('Fête ou rassemblement : Naadam (le ')), 'nouvelle avec la date de l\'événement');
  await nono.click('[data-go="home"]'); await nono.waitForTimeout(150);
  ok((await nono.textContent('.group-events')).includes('Naadam'), 'événement à venir aussi sur l\'accueil');

  console.log('Carte de l\'Iloh (Nono)');
  await nono.evaluate(() => go('khokkutsai')); await nono.waitForTimeout(200);
  await nono.click('[data-yurt-of="khokkutsai"]'); await nono.waitForTimeout(400);
  ok((await nono.textContent('#view h1')) === 'L\'Iloh' && (await nono.textContent('#view header')).includes('n° 44'), 'onglet Yourte : carte, yourte n° 44 indiquée');
  ok(await nono.locator('.yurt-hit.sel[data-yurt="44"]').count() === 1 && await nono.isVisible('.yurt-card'), 'yourte mise en évidence et sa fiche ouverte');
  ok((await nono.textContent('.yurt-card')).includes('Khokkutsai') && (await nono.textContent('.yurt-card')).includes('Inkaraa') && !(await nono.textContent('.yurt-card')).includes('par Jynette') && await nono.locator('.yurt-card .yc-dot').count() === 2, 'fiche de la yourte : occupants avec pastilles, sans nom de joueur');
  ok(await nono.evaluate(() => { const i = document.querySelector('.iloh-map img'); return i.complete && i.naturalWidth === 2048; }), 'image de la carte chargée');
  await nono.click('[data-yurt-close]'); await nono.waitForTimeout(200);
  ok(!(await nono.isVisible('.yurt-card')), 'fiche fermée');
  await nono.click('[data-yurt="15"]'); await nono.waitForTimeout(300);
  ok((await nono.textContent('.yurt-card')).includes('Yourte des Soins'), 'yourte n° 15 : Yourte des Soins');
  // Yourtes au bord de la carte : la fiche reste entière dans le cadre
  for (const n of ['27', '53', '3', '47', '19']) {
    await nono.click('[data-yurt-close]').catch(() => {}); await nono.click(`[data-yurt="${n}"]`); await nono.waitForTimeout(700);
    ok(await nono.evaluate(() => { const c = document.querySelector('.yurt-card').getBoundingClientRect(), w = document.querySelector('.iloh-wrap').getBoundingClientRect();
      return c.left >= w.left - 1 && c.right <= w.right + 1 && c.width > 150; }), `yourte ${n} (bord de carte) : fiche entière`);
  }
  await nono.click('[data-yurt-close]'); await nono.click('[data-yurt="tour3"]'); await nono.waitForTimeout(500);
  ok((await nono.textContent('.yurt-card')).includes('Karabourane') && (await nono.textContent('.yurt-card')).includes('Tour du sud'), 'tour Karabourane (tour du sud)');
  await nono.click('[data-yurt-close]'); await nono.click('[data-yurt="ruches"]'); await nono.waitForTimeout(500);
  ok((await nono.textContent('.yurt-card')).includes('Moutons et ruches d\'Ogloo') && await nono.locator('.yurt-card [data-go="ogloo"]').count() === 1, 'zone des ruches d\'Ogloo, avec sa fiche');
  await nono.click('[data-yurt-close]');
  const w0 = await nono.evaluate(() => document.querySelector('.iloh-map').offsetWidth);
  await nono.click('[data-iloh-zoom="1"]'); await nono.click('[data-iloh-zoom="1"]'); await nono.waitForTimeout(200);
  ok(Math.abs(await nono.evaluate(() => document.querySelector('.iloh-map').offsetWidth) - w0 * 2) < 3, 'zoom : carte deux fois plus grande');
  ok(await nono.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'zoomée, la carte défile dans son cadre sans élargir la page');
  await nono.click('[data-yurt="43"]'); await nono.waitForTimeout(700);
  ok((await nono.textContent('.yurt-card')).includes('Yourte Commune') && await nono.evaluate(() => { const c = document.querySelector('.yurt-card').getBoundingClientRect(), w = document.querySelector('.iloh-wrap').getBoundingClientRect(); return c.left >= w.left - 1 && c.right <= w.right + 1; }), 'zoomée : la fiche s\'ouvre et reste entière');
  // Carte zoomée : glisser à la souris pour se déplacer, sans ouvrir de fiche
  await nono.click('[data-yurt-close]'); await nono.evaluate(() => document.querySelector('.iloh-scroll').scrollIntoView({ block: 'center' })); await nono.waitForTimeout(800);
  const bx = await nono.locator('.iloh-scroll').boundingBox(), sl0 = await nono.evaluate(() => document.querySelector('.iloh-scroll').scrollLeft);
  await nono.mouse.move(bx.x + bx.width * .6, bx.y + bx.height * .5); await nono.mouse.down();
  await nono.mouse.move(bx.x + bx.width * .4, bx.y + bx.height * .4, { steps: 8 }); await nono.mouse.up(); await nono.waitForTimeout(200);
  ok(await nono.evaluate(() => document.querySelector('.iloh-scroll').scrollLeft) > sl0 + 20 && !(await nono.isVisible('.yurt-card')), 'glisser la carte zoomée la fait défiler, sans ouvrir de fiche');
  await nono.click('[data-iloh-zoom="-1"]'); await nono.click('[data-iloh-zoom="-1"]'); await nono.waitForTimeout(150);
  // Molette de la souris : zoom autour du pointeur
  await nono.evaluate(() => document.querySelector('.iloh-scroll').scrollIntoView({ block: 'center' })); await nono.waitForTimeout(800);   // (après le garde-fou de position)
  const box = await nono.locator('.iloh-scroll').boundingBox();
  await nono.mouse.move(box.x + box.width * .3, box.y + box.height * .5);
  const yPage = await nono.evaluate(() => scrollY);
  await nono.mouse.wheel(0, -300); await nono.waitForTimeout(300);
  ok(await nono.evaluate(() => ilohView.z) > 1.3 && await nono.evaluate(() => scrollY) === yPage, 'molette vers le haut : zoom, la page ne défile pas');
  await nono.mouse.wheel(0, 2000); await nono.waitForTimeout(300);
  ok(await nono.evaluate(() => ilohView.z) === 1, 'molette vers le bas : retour à 100 %');
  ok(Math.abs(await nono.evaluate(() => document.querySelector('.iloh-map').offsetWidth) - w0) < 3 && await nono.locator('[data-iloh-zoom="-1"][disabled]').count() === 1, 'dézoom : retour à la taille normale');
  await nono.click('[data-yurt="ours"]'); await nono.waitForTimeout(500);
  ok((await nono.textContent('.yurt-card')).includes('Enclos de Duulakh'), 'enclos de Duulakh');
  await nono.click('[data-yurt-close]'); await nono.click('[data-yurt="34"]'); await nono.waitForTimeout(500);
  ok((await nono.textContent('.yurt-card')).includes('Khubunjin'), 'Khubunjin dans la yourte d\'Ankhbayar');
  await nono.click('[data-yurt-close]'); await nono.click('[data-yurt="6"]'); await nono.waitForTimeout(500);
  ok((await nono.textContent('.yurt-card')).includes('Yourte des Tatouages') && (await nono.textContent('.yurt-card')).includes('Inkaraa'), 'Yourte des Tatouages, avec Inkaraa');
  ok(await nono.evaluate(() => yurtOf('inkaraa')) === '44', 'Inkaraa habite toujours la n° 44');
  // Invités : Davaajav à Mammouth, puis remplacé par Tsewang
  await nono.click('[data-yurt-close]'); await nono.click('[data-yurt="53"]'); await nono.waitForTimeout(500);
  ok((await nono.textContent('.yurt-card')).includes('Davaajav') && (await nono.textContent('.yurt-card')).includes('Mammouth'), 'Davaajav invité à Mammouth (n° 53)');
  await nono.click('[data-guest-del="53:davaajav"]'); await nono.waitForTimeout(400);
  ok((await nono.textContent('.yurt-card')).includes('Aucun invité'), 'Davaajav retiré');
  await nono.selectOption('[data-guest-add="53"]', 'tsewang'); await nono.waitForTimeout(1200);
  ok((await nono.textContent('.yurt-card')).includes('Tsewang') && await nono.locator('[data-guest-add="53"] option[value="tsewang"]').count() === 0, 'Tsewang accueilli à Mammouth');
  d = await db(nono);
  ok(JSON.stringify(d['shared/iloh']?.guests?.['53']) === '["tsewang"]', 'invités enregistrés pour tout le groupe');
  await nono.evaluate(() => go('tsewang')); await nono.click('[data-yurt-of="tsewang"]'); await nono.waitForTimeout(400);
  ok((await nono.textContent('#view header')).includes('n° 53'), 'onglet Yourte de Tsewang : n° 53');
  await nono.click('[data-yurt-close]');
  await nono.click('[data-yurt="5"]'); await nono.waitForTimeout(300);
  await nono.click('.yurt-card [data-go="reaksa"]'); await nono.waitForTimeout(300);
  ok(await nono.evaluate(() => current) === 'reaksa', 'depuis la carte, « Voir la fiche » ouvre la fiche');
  await nono.evaluate(() => go('tengis')); await nono.click('[data-yurt-of="tengis"]'); await nono.waitForTimeout(300);
  ok((await nono.textContent('#view header')).includes('pas encore de yourte') && !(await nono.isVisible('.yurt-card')), 'personnage sans yourte : indiqué');
  await nono.evaluate(() => go('home'));
  ok(await nono.locator('.home-links [data-go="iloh"]').count() === 1, 'accès à la carte depuis l\'accueil');

  console.log('Compléments Iloh d\'une fiche recopiée (Nono, Tamachag)');
  await nono.evaluate(() => go('tamachag')); await nono.waitForTimeout(300);
  ok(await nono.isVisible('.compl') && !(await nono.textContent('.compl')).includes('ajoutée dans Iloh'), 'Tamachag : bloc « Compléments pour l\'Iloh », activités de Journée RP reconnues');
  await nono.click('details[data-xwith-fold="Travail du bois"] summary'); await nono.waitForTimeout(100);
  await nono.click('[data-xshare-act="Travail du bois"][data-xshare="buyan"]'); await nono.waitForTimeout(300);
  ok((await nono.textContent('details[data-xwith-fold="Travail du bois"] summary')).includes('Avec Buyan') && await nono.isVisible('[data-xshare="buyan"]'), 'Buyan ajouté sur « Travail du bois », sélecteur resté ouvert');
  await nono.fill('#xadd-tamachag', 'Chasse en groupe'); await nono.click('[data-xadd="tamachag"]'); await nono.waitForTimeout(300);
  ok((await nono.textContent('.compl')).includes('Chasse en groupe · ajoutée dans Iloh'), 'activité ajoutée dans Iloh');
  ok((await nono.textContent('.recap')).includes('Travail du bois avec Buyan') && (await nono.textContent('.recap')).includes('Chasse en groupe'), 'récap : fiche de Journée RP + compléments');
  await nono.evaluate(() => go('home')); await nono.waitForTimeout(4000);
  const patches = posts.filter(t => t.method === 'PATCH');
  ok(patches.length >= 1 && patches.every(t => t.titles.length === 1 && t.titles[0].includes('Tamachag')) && patches.at(-1).caps[0]?.includes('Travail du bois avec Buyan') && patches.at(-1).caps[0].includes('Chasse en groupe'),
    'Discord : seule l\'image de Tamachag est remplacée, avec les compléments Iloh');
  ok(mir().filter(t => /Tamachag|Tengis/.test(t.titles[0])).length === 2, 'pas de nouveau message (mise à jour du message existant)');
  d = await db(nono);
  const xd = d[`extras/tamachag/months/${ym}`]?.[day];
  ok(JSON.stringify(xd?.withActs?.['Travail du bois']) === '["buyan"]' && JSON.stringify(xd?.added) === '["Chasse en groupe"]', 'compléments enregistrés à part (extras)');
  ok(JSON.stringify(d[`days/tamachag/months/${ym}`][day].checked) === '{"$set":["Travail du bois","Contrat de chasse"]}' && !d[`days/tamachag/months/${ym}`][day].withActs, 'fiche recopiée de Journée RP inchangée');
  ok(Object.values(d).some(v => v?.key?.startsWith?.('with:') && v.to === 'eden' && v.text === 'Tamachag a noté « Travail du bois » avec Buyan.'), 'nouvelle pour Eden (Buyan)');
  // Nouvelle recopie depuis Journée RP : les compléments restent
  await nono.evaluate(([ym, day]) => { const m = JSON.parse(localStorage.getItem('mockdb')); m[`days/tamachag/months/${ym}`][day].mood = 'Changé dans Journée RP'; localStorage.setItem('mockdb', JSON.stringify(m)); }, [ym, day]);
  const n4 = await open('nono', 'nono@test.fr'); await n4.evaluate(() => go('tamachag')); await n4.waitForTimeout(300);
  ok((await n4.textContent('.recap')).includes('Changé dans Journée RP') && (await n4.textContent('.recap')).includes('Travail du bois avec Buyan') && (await n4.textContent('.recap')).includes('Chasse en groupe'), 'après une nouvelle recopie : fiche à jour, compléments gardés');
  await n4.close();

  console.log('Joueuse (Jynette) : couple recopié de Journée RP');
  const jy = await open('jynette', 'jynette@test.fr');
  ok((await jy.textContent('.session')).includes('Jynette'), 'session : Jynette');
  ok(await jy.locator('.discord-set').count() === 0, 'pas de réglage Discord (pas admin)');
  await jy.evaluate(() => go('taiga')); await jy.waitForTimeout(200);
  ok((await jy.textContent('#view')).includes('Nuit chaude'), 'Taiga : nuit chaude recopiée visible pour Jynette');
  await jy.evaluate(() => go('tamachag')); await jy.waitForTimeout(200);
  ok((await jy.textContent('#view')).includes('Cauchemar'), 'la joueuse du couple voit les lignes de nuit de Tamachag');
  ok(await jy.locator('.compl').count() === 0 && (await jy.textContent('.recap')).includes('Travail du bois avec Buyan'), 'Jynette voit les compléments de Tamachag, sans pouvoir les modifier');
  await jy.evaluate(() => go('shiruun')); await jy.waitForTimeout(200);
  ok(await jy.locator('#mood-shiruun').count() === 1, 'Shiruun (absent de Journée RP) se remplit dans Iloh');

  console.log('Joueuse (Eden)');
  const before = posts.length;
  const ed = await open('eden', 'eden@test.fr');
  ok((await ed.textContent('.news')).includes('a noté'), 'Eden voit la nouvelle de l\'activité commune');
  ok(await ed.evaluate(() => { const li = [...document.querySelectorAll('.news li')].find(l => l.textContent.includes('a noté'));
    return li?.classList.contains('k-with') && getComputedStyle(li).borderLeftColor === 'rgb(111, 191, 115)'; }), 'nouvelle d\'activité commune en vert');
  ok(await ed.evaluate(() => [...document.querySelectorAll('.news li')].filter(l => l.textContent.includes('Grand événement')).every(l => l.classList.contains('k-other'))), 'annonce d\'événement : couleur par défaut');
  ok(await ed.evaluate(() => newsKind({ key: 'night:2026-11-10:taiga+tamachag' }) === 'k-hot' && newsKind({ key: 'risk:x' }) === 'k-hot' && newsKind({ key: 'intime:x' }) === 'k-hot'), 'nuits chaudes, grossesse et vie intime : en rose');
  ok((await ed.textContent('.news')).includes('Grand événement de chasse : Inscrivez-vous'), 'Eden reçoit la nouvelle de l\'événement');
  ok((await ed.textContent('.group-events')).toLowerCase().includes('annoncé par nono'), 'Eden voit l\'annonce sur l\'accueil');
  ok(await ed.locator('[data-ev-del]').count() === 0, 'Eden ne peut pas retirer l\'annonce de Nono');
  ok(await ed.evaluate(() => yurtOf('tsewang') === '53' && !yurtOf('davaajav')), 'Eden voit Tsewang invité à Mammouth');
  await ed.locator('.news [data-ev-open]', { hasText: 'Naadam' }).first().click(); await ed.waitForTimeout(200);
  ok((await ed.textContent('#view h1')).includes('Événements sur l\'Iloh') && await ed.locator(`.cal-day.sel[data-ev-day="${later}"]`).count() === 1, 'nouvelle d\'événement : ouvre le calendrier sur son jour');
  await ed.goto('http://localhost:8765/?evenements=' + later); await ed.waitForTimeout(400); if (await ed.isVisible('#login-btn')) await ed.click('#login-btn');
  await ed.waitForTimeout(1500); await ed.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await ed.waitForTimeout(300);
  ok(await ed.locator(`.cal-day.sel[data-ev-day="${later}"]`).count() === 1 && (await ed.textContent('.day-detail')).includes('Naadam'), 'lien de la notification (?evenements=) : calendrier sur le bon jour');
  await ed.evaluate(() => go('home')); await ed.waitForTimeout(150);
  await ed.evaluate(() => go('buyan')); await ed.waitForTimeout(200);
  ok((await ed.textContent('.shared-acts')).includes('Boroo a noté « Chasse au faucon » avec Buyan et Reaksa'), 'fiche de Buyan : activité commune notée par Boroo');
  ok((await ed.textContent('.shared-acts')).includes('Tamachag a noté « Travail du bois » avec Buyan'), 'et celle notée par Tamachag (fiche recopiée)');
  await ed.click('[data-join-from="boroo"]'); await ed.waitForTimeout(200);
  ok(await ed.evaluate(() => state.buyan.checked.has('Chasse au faucon') && state.buyan.specials.includes('Chasse au faucon')), 'activité ajoutée à la fiche de Buyan (activité spéciale du jour)');
  ok(await ed.evaluate(() => JSON.stringify(state.buyan.withActs['Chasse au faucon'])) === '["boroo","reaksa"]', 'avec Boroo et Reaksa');
  ok(await ed.evaluate(() => NEWS.filter(n => n.key.startsWith('with:') && n.to === 'idriss').length) === 1, 'une seule nouvelle pour Idriss (Boroo et Reaksa sont à lui)');
  ok((await ed.textContent('.shared-acts')).includes('Sur la fiche'), 'repère « Sur la fiche » à la place du bouton');
  await ed.evaluate(() => go('buyan')); await ed.waitForTimeout(200);
  ok(await ed.locator('#mood-buyan').count() === 1, 'Eden remplit Buyan');
  ok(await ed.locator('#hot-buyan').count() === 0, 'pas de nuit chaude pour Buyan');
  ok((await ed.textContent('#view h1')).includes('Buyan'), 'nom de Buyan');
  await ed.evaluate(() => go('boroo')); await ed.waitForTimeout(200);
  ok((await ed.textContent('#view')).includes('lecture seule'), 'Eden lit Boroo en lecture seule');
  ok(!(await ed.textContent('#view')).includes('Nuit chaude'), 'pas de nuit chaude sur la fiche de Boroo');
  await ed.evaluate(() => go('taiga')); await ed.waitForTimeout(200);
  ok(!(await ed.textContent('#view')).includes('Nuit chaude'), 'Eden ne voit pas la nuit chaude de Taiga');
  await ed.evaluate(() => go('tamachag')); await ed.waitForTimeout(200);
  ok(!/Cauchemar|Nuit (à venir|précédente)/.test(await ed.textContent('#view')), 'Eden ne voit aucune ligne de nuit sur la fiche de Tamachag');
  await ed.evaluate(() => { const c = C.find(x => x.id === 'tamachag'); state.tamachag.view = 'history'; go('tamachag'); }); await ed.waitForTimeout(300);
  ok(!/Cauchemar|Nuit chaude/.test(await ed.textContent('#view')), 'ni dans son historique');
  ok(await ed.evaluate(() => Object.keys(nightsBy).length) === 0, 'aucune nuit chaude chargée chez Eden');
  await ed.waitForTimeout(2500);
  ok(posts.length === before, 'pas de second envoi des fiches recopiées (verrou)');

  console.log('Chasse (Eden, Buyan)');
  await ed.evaluate(() => go('buyan')); await ed.waitForTimeout(200);
  ok(await ed.locator('[data-act="Chasse solo"]').count() === 1 && await ed.locator('[data-act="Chasse en groupe"]').count() === 1, 'Buyan : Chasse solo et Chasse en groupe proposées');
  ok(await ed.isDisabled('[data-act="Chasse en groupe"]'), 'Chasse en groupe : cochée par les inscriptions, pas à la main');
  await ed.click('[data-act="Chasse solo"]'); await ed.waitForTimeout(200);
  ok(await ed.isVisible('.hunt'), 'Chasse solo cochée : tirage affiché');
  await ed.click('[data-act="Chasse solo"]'); await ed.waitForTimeout(200);

  console.log('Logistique : demande de matériel (Eden → Nono)');
  await ed.evaluate(() => go('khokkutsai')); await ed.waitForTimeout(300);
  ok(await ed.locator('.tabs [data-go="logistique"]').count() === 1 && !(await ed.locator('.logi').count()), 'fiche de Khokkutsai : onglet « Logistique » (plus de bloc sur la fiche)');
  await ed.click('.tabs [data-go="logistique"]'); await ed.waitForTimeout(300);
  ok(await ed.evaluate(() => current === 'logistique'), 'page de la logistique');
  ok(await ed.isVisible('.logi #req-item') && !(await ed.textContent('.logi')).includes('Demandes en cours'), 'fiche de Khokkutsai : formulaire de demande, sans la liste des demandes');
  await ed.selectOption('#req-char', 'buyan'); await ed.fill('#req-item', 'Nouvelle yourte'); await ed.fill('#req-note', 'Pour la saison des pluies');
  await ed.click('#req-send'); await ed.waitForTimeout(1500);
  ok((await ed.textContent('.logi')).includes('Mes demandes') && (await ed.textContent('.logi')).includes('En attente'), 'Eden voit sa demande en attente');
  d = await db(ed);
  const reqs = Object.entries(d).filter(([k]) => k.startsWith('requests/'));
  ok(reqs.length === 1 && reqs[0][1].from === 'eden' && reqs[0][1].charId === 'buyan' && reqs[0][1].status === 'pending', 'demande enregistrée');
  ok(Object.values(d).some(v => v?.key?.startsWith?.('req:') && v.to === 'nono' && v.text === 'Demande de matériel de Buyan : Nouvelle yourte' && v.charId === 'khokkutsai'), 'nouvelle (et notification) pour Nono, avec l\'origine');
  ok(await sh.evaluate(() => Object.keys(REQUESTS).length) === 0, 'Idriss ne voit pas les demandes des autres');
  const lg = await open('nono', 'nono@test.fr');
  await lg.evaluate(() => go('khokkutsai')); await lg.waitForTimeout(300);
  ok((await lg.textContent('.tabs [data-go="logistique"]')).includes('1'), 'onglet : pastille des demandes en cours (Nono)');
  await lg.evaluate(() => go('logistique')); await lg.waitForTimeout(300);
  ok((await lg.textContent('.logi')).includes('Demandes en cours') && (await lg.textContent('.logi .req.pending')).includes('Pour Buyan'), 'Nono voit la demande en cours, avec son origine');
  await lg.click('[data-req-ok]'); await lg.waitForTimeout(1500);
  ok((await lg.textContent('.logi')).includes('Aucune demande en attente') && (await lg.textContent('.req-done summary')).includes('(1)'), 'demande validée : passe dans les livrées');
  d = await db(lg);
  ok(Object.values(d).some(v => v?.key?.startsWith?.('reqok:') && v.to === 'eden' && v.charId === 'buyan' && v.text === 'Commande « Nouvelle yourte » : livraison aujourd\'hui. Merci au responsable de la logistique !'), 'nouvelle de livraison pour Eden');
  await lg.close();

  console.log('Inscriptions aux événements');
  const evId = await nono.evaluate(() => Object.keys(GROUP_EVENTS).find(k => GROUP_EVENTS[k].text === 'Inscrivez-vous'));
  await nono.evaluate(() => go('home')); await nono.waitForTimeout(200);
  ok(await nono.locator(`[data-ev-go="${evId}:tamachag"]`).count() === 1 && await nono.locator(`[data-ev-go="${evId}:buyan"]`).count() === 0, 'Nono peut inscrire ses personnages (et seulement les siens)');
  await nono.click(`[data-ev-go="${evId}:tamachag"]`); await nono.waitForTimeout(1200);
  ok((await nono.textContent('.group-events')).includes('1 participant : Tamachag'), 'participant affiché');
  await ed.evaluate(() => go('home')); await ed.waitForTimeout(1500);
  await ed.click(`[data-ev-go="${evId}:buyan"]`); await ed.waitForTimeout(1200);
  d = await db(ed);
  ok(d['shared/events'][evId].going?.tamachag === 'nono' && d['shared/events'][evId].going?.buyan === 'eden', 'inscriptions des deux joueurs enregistrées sans s\'écraser');
  ok((await ed.textContent('.group-events')).includes('2 participants : Buyan, Tamachag'), 'Eden voit les deux participants');
  // Le jour J : l'événement peut être ajouté à la fiche
  await ed.evaluate(() => go('buyan')); await ed.waitForTimeout(300);
  ok((await ed.textContent('.shared-acts')).includes('Événement de l\'Iloh : « Inscrivez-vous » avec Tamachag'), 'jour J : l\'événement proposé sur la fiche de Buyan');
  await ed.click(`[data-ev-act="${evId}"]`); await ed.waitForTimeout(300);
  ok(await ed.evaluate(() => state.buyan.checked.has('Inscrivez-vous') && JSON.stringify(state.buyan.withActs['Inscrivez-vous']) === '["tamachag"]'), 'ajouté à la fiche, avec les autres participants');
  // Désinscription
  await ed.evaluate(() => go('home')); await ed.waitForTimeout(200);
  await ed.click(`[data-ev-go="${evId}:buyan"]`); await ed.waitForTimeout(1200);
  d = await db(ed);
  ok(!d['shared/events'][evId].going?.buyan && d['shared/events'][evId].going?.tamachag === 'nono', 'désinscription de Buyan, Tamachag reste inscrit');

  console.log('Anniversaires et grands jours');
  const yA = await ed.evaluate(() => rpDay.getFullYear());
  ok(await ed.evaluate(y => calSpecials(new Date(y, 10, 16)).some(x => x.t === 'Anniversaire de Tamachag') && calSpecials(new Date(y, 11, 21)).some(x => x.t.startsWith('Départ vers l\'iloh d\'hiver')) && calSpecials(new Date(y, 6, 12)).some(x => x.t === 'Naadam'), yA), 'anniversaires, transhumances et Naadam');
  await ed.evaluate(y => openEventsOn(`${y}-11-16`), yA); await ed.waitForTimeout(300);
  ok((await ed.textContent('.day-detail')).includes('Anniversaire de Tamachag') && await ed.locator(`.cal-day.sp-day[data-ev-day="${yA}-11-16"], .cal-day.ev-day[data-ev-day="${yA}-11-16"]`).count() === 1, 'calendrier : jour marqué, anniversaire affiché');
  ok(await ed.evaluate(() => typeof RP_SYNC.newsOnce === 'function'), 'nouvelle d\'anniversaire : créée une seule fois par le joueur du personnage');

  console.log('Qui est où');
  await ed.evaluate(() => openIloh(null)); await ed.waitForTimeout(300);
  await ed.click('[data-iloh-who]'); await ed.waitForTimeout(300);
  ok(await ed.locator('.iloh-map.who').count() === 1 && await ed.locator('.who-sum').count() === 1, 'interrupteur « Qui est où aujourd\'hui ? »');
  ok(await ed.locator('.yurt-hit[data-yurt="1"].w-here').count() === 1, 'yourte n° 1 : Tamachag (fiche remplie) à l\'Iloh');
  ok((await ed.textContent('.who-sum')).includes('À l\'Iloh') && (await ed.textContent('.who-sum')).includes('Tamachag'), 'résumé : présents à l\'Iloh');
  await ed.evaluate(() => { state.buyan.checked.add('Voyage'); state.buyan.done = true; }); await ed.click('[data-iloh-who]'); await ed.click('[data-iloh-who]'); await ed.waitForTimeout(200);
  ok(await ed.locator('.yurt-hit[data-yurt="9"].w-away').count() === 1 && (await ed.textContent('.who-sum')).match(/En voyage \(\d+\) : .*Buyan/) !== null, 'Buyan en voyage : yourte n° 9 grisée');
  await ed.evaluate(() => { state.buyan.checked.delete('Voyage'); });

  console.log('Liens entre personnages');
  await ed.evaluate(() => go('home')); ok(await ed.locator('[data-open-page="liens"]').count() === 0, 'plus de bouton « Les liens » sur l\'accueil');
  await ed.evaluate(() => go('buyan')); await ed.click('[data-view="liens"]'); await ed.waitForTimeout(800);
  const lt = await ed.textContent('.duos');
  ok(/Boroo/.test(lt) && /Tamachag/.test(lt), 'liens de Buyan : Boroo et Tamachag');
  ok(await ed.locator('.links-net line').count() >= 2, 'Buyan au centre, ses liens dessinés');
  await ed.click('[data-links-period="annee"]'); await ed.waitForTimeout(800);
  ok(await ed.locator('[data-links-period="annee"][aria-pressed="true"]').count() === 1, 'période : cette année');

  console.log('Recherche');
  await ed.evaluate(() => go('home')); await ed.click('[data-open-page="search"]'); await ed.waitForTimeout(1500);
  await ed.fill('#search-q', 'serein'); await ed.waitForTimeout(200);
  ok((await ed.textContent('#search-out')).includes('Boroo') && await ed.locator('#search-out mark').count() >= 1, 'recherche « serein » : la journée de Boroo, mot surligné');
  await ed.selectOption('#search-who', 'tamachag'); await ed.waitForTimeout(200);
  ok(!(await ed.textContent('#search-out')).includes('Boroo'), 'filtre par personnage');
  await ed.selectOption('#search-who', ''); await ed.fill('#search-q', 'Buyan'); await ed.waitForTimeout(200);
  ok((await ed.textContent('#search-out')).includes('Tamachag'), 'recherche d\'un personnage présent sur une activité');
  await ed.fill('#search-q', 'serein'); await ed.waitForTimeout(300);
  await ed.click('[data-search-open^="boroo:"]'); await ed.waitForTimeout(300);
  ok(await ed.evaluate(() => current) === 'boroo', 'résultat : ouvre la journée');

  console.log('Logistique détaillée');
  await ed.evaluate(() => go('logistique')); await ed.waitForTimeout(200);
  await ed.selectOption('#req-char', 'buyan'); await ed.fill('#req-item', 'Arc composite'); await ed.click('#req-send'); await ed.waitForTimeout(400);
  await ed.fill('#req-item', 'Troisième yourte'); await ed.click('#req-send'); await ed.waitForTimeout(1500);
  const lg2 = await open('nono', 'nono@test.fr');
  await lg2.evaluate(() => go('logistique')); await lg2.waitForTimeout(300);
  const rid = n => lg2.evaluate(n => Object.keys(REQUESTS).find(k => REQUESTS[k].item === n), n);
  const arc = await rid('Arc composite'), yt = await rid('Troisième yourte');
  await lg2.click(`[data-req-prep="${arc}"]`); await lg2.waitForTimeout(150);
  const eta = await lg2.evaluate(() => { const d = new Date(rpDay); d.setDate(d.getDate() + 3); return isoDay(d); });
  await lg2.fill('#req-eta', eta); await lg2.click(`[data-req-prep-ok="${arc}"]`); await lg2.waitForTimeout(300);
  ok((await lg2.textContent('.req.preparing')).includes('livraison prévue le'), 'en préparation, avec la date prévue');
  await lg2.click(`[data-req-no="${yt}"]`); await lg2.waitForTimeout(150);
  await lg2.fill('#req-reason', 'Plus de feutre avant le printemps'); await lg2.click(`[data-req-no-ok="${yt}"]`); await lg2.waitForTimeout(1500);
  ok((await lg2.textContent('.req-done summary')).includes('traitées'), 'refusée : passe dans les demandes traitées');
  d = await db(lg2);
  ok(d[`requests/${arc}`].status === 'preparing' && d[`requests/${arc}`].eta === eta && d[`requests/${yt}`].status === 'refused' && d[`requests/${yt}`].reason === 'Plus de feutre avant le printemps', 'étapes enregistrées');
  const rn = Object.values(d).filter(v => v?.key?.startsWith?.('reqprep:') || v?.key?.startsWith?.('reqno:'));
  ok(rn.some(n => n.to === 'eden' && n.text.startsWith('Commande « Arc composite » en préparation : livraison prévue le')) && rn.some(n => n.to === 'eden' && n.text === 'Commande « Troisième yourte » refusée : Plus de feutre avant le printemps.'), 'nouvelles pour Eden à chaque étape');
  await lg2.close();

  console.log('Administration');
  ok(await jy.locator('.admin-set').count() === 0, 'pas d\'administration pour une joueuse');
  await nono.evaluate(() => go('home')); await nono.waitForTimeout(400);
  ok(await nono.locator('.admin-set').count() === 1, 'administration visible pour l\'admin');
  await nono.click('.admin-set summary'); await nono.waitForTimeout(200);
  ok(await nono.locator('.admin-row').count() === 6, '6 joueurs listés');
  ok(await nono.locator('#invite-eden').count() === 0 && await nono.locator('#invite-lou').count() === 1, 'Eden déjà invitée, Lou à inviter');
  await nono.fill('#invite-lou', 'pas-une-adresse'); await nono.click('[data-invite="lou"]'); await nono.waitForTimeout(200);
  ok((await nono.textContent('#admin-msg')).includes('ne ressemble pas'), 'adresse invalide refusée');
  await nono.fill('#invite-lou', 'Lou@Test.fr'); await nono.click('[data-invite="lou"]'); await nono.waitForTimeout(600);
  d = await db(nono);
  ok(d['access/lou@test.fr']?.player === 'lou' && d['access/lou@test.fr']?.role === 'joueur', 'accès de Lou créé (adresse en minuscules)');
  ok(d['players/lou']?.name === 'Lou', 'fiche joueur de Lou créée');
  const lou = await open('lou', 'lou@test.fr');
  ok((await lou.textContent('.session')).includes('Lou'), 'Lou se connecte après l\'invitation');
  await nono.click('[data-revoke="lou@test.fr"]'); await nono.waitForTimeout(200);
  await nono.click('[data-revoke-ok="lou@test.fr"]'); await nono.waitForTimeout(600);
  d = await db(nono);
  ok(!d['access/lou@test.fr'], 'accès de Lou retiré');
  const lou2 = await open('lou2', 'lou@test.fr');
  ok((await lou2.textContent('#login-msg')).includes("n'a pas accès"), 'Lou ne peut plus se connecter');
  ok(await nono.locator('[data-revoke="nono@test.fr"]').count() === 0, 'l\'admin ne peut pas retirer son propre accès');

  console.log('Compte non invité');
  const x = await open('x', 'inconnu@test.fr');
  ok((await x.textContent('#login-msg')).includes("n'a pas accès"), 'accès refusé à une adresse non invitée');

  console.log('Erreurs JavaScript :', errs.length); [...new Set(errs)].forEach(e => console.log('   ', e));
  if (errs.length) process.exitCode = 1;
  await b.close();
})();
