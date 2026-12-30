// Fiche de personnage (onglet « Fiche ») : remplie par le joueur du personnage seulement, lue par les autres en direct,
// portrait et galerie, personnages recopiés de Journée RP, textes protégés, pas de saut de page ni de débordement.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/fiche.js [largeur]
// CAPTURES=dossier : enregistre aussi des images des fiches.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420), OUT = process.env.CAPTURES;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, ...(OUT ? { deviceScaleFactor: 2 } : {}) });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  if (!OUT) { await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' })); await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' })); }
  const errs = [], seed = Object.fromEntries(['nono', 'jynette', 'eden'].map(p => [`access/${p}@test.fr`, { player: p, role: p === 'nono' ? 'admin' : 'joueur' }]));
  const open = async (name, first, url = '') => { const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !(url && /ServiceWorker|fetching the script/.test(m.text()))) errs.push(name + ' console: ' + m.text()); });
    p.on('dialog', d => { errs.push(name + ' alerte: ' + d.message()); d.dismiss(); });
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, first ? seed : null]);
    await p.goto('http://localhost:8765/' + url); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200); await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300); return p; };
  const db = p => p.evaluate(() => (fpFlushAll(), JSON.parse(localStorage.getItem('mockdb'))));
  const click = (p, s) => p.evaluate(x => document.querySelector(x).click(), s);
  const wide = p => p.evaluate(() => { const r = x => document.querySelector(x)?.getBoundingClientRect().right || 0;
    return document.documentElement.scrollWidth <= innerWidth && Math.max(r('.fp'), r('.tabs button:last-child')) <= r('#view') + 1; });   // ni la page, ni le cadre de la fiche
  const fiche = async (p, id) => { await p.evaluate(x => go(x), id); await p.waitForTimeout(150); await click(p, '.tabs [data-view="fiche"]'); await p.waitForTimeout(400); };
  const shot = async (p, n) => { if (OUT) { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, `${n}-${W}.png`), fullPage: true }); } };
  const jpg = async (p, col, w, h) => Buffer.from((await p.evaluate(([c, w, h]) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const x = v.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); return v.toDataURL('image/jpeg').split(',')[1]; }, [col, w, h])), 'base64');
  await (await open('nono', true)).close();
  const eden = await open('eden'), jyn = await open('jynette');

  console.log('Règles');
  const R = await eden.evaluate(() => { const c = (d, v) => REGLE.valeur('comp', { d, v }), a = v => REGLE.valeur('armes', { v }), r = d => REGLE.valeur('resist', { d }), p = (p, v) => REGLE.aptitude({ p, v });
    return [[c('Apprenti · 1 pt'), c('Amateur · 2 pts'), c('Spécialiste · 3 pts'), c('Apprenti · racial'), c('Spécialiste', '+500'), c('Amateur', '+300')], [a('+100'), a('+300'), a('+500'), a('Spécialiste'), a('')], [r('(+)'), r('(++)')], [p('3 pts'), p('2 + 1 pts', '+100'), p('0 pt'), p('', '+150'), p('', '')], REGLE.valeur('malus', {})]; });
  ok(JSON.stringify(R) === '[[100,200,300,100,300,200],[100,200,300,300,null],[100,300],[150,150,0,150,null],-300]', 'bonus calculés, anciennes fiches converties ' + JSON.stringify(R));

  console.log('Fiche vide');
  await fiche(jyn, 'cheyenne');
  ok((await jyn.textContent('.fp')).includes("Eden n'a pas encore rempli la fiche de Cheyenne"), 'vue par une autre joueuse : pas encore remplie');
  ok(await jyn.locator('[data-fp-edit]').count() === 0, 'une autre joueuse ne peut pas la remplir');
  await fiche(eden, 'cheyenne');
  ok(await eden.locator('[data-fp-edit]').count() === 1 && await eden.locator('.fp-hero').count() === 1, 'sa joueuse voit le modèle et le bouton');
  ok(await eden.locator('.fp section').count() === 1 && await eden.locator('.fp-sheet').count() === 0, 'rubriques vides masquées (il ne reste que l\'identité)');
  await shot(eden, 'vide');

  console.log('Saisie');
  await click(eden, '[data-fp-edit]'); await eden.waitForTimeout(200);
  await eden.evaluate(() => document.querySelectorAll('.fp-form details').forEach(d => { d.open = true; })); await eden.waitForTimeout(200);
  ok(await wide(eden), 'formulaire : pas de débordement');
  const F = { epithet: 'La steppe <b>soigne</b> ceux qui savent "écouter".', music: 'https://www.youtube.com/watch?v=abc', race: 'Xaela', origine: "Tribu des Khurdans · Steppe d'Azim", fonction: 'Guérisseuse\nHerboriste', apparence: 'Petite et vive.\n\nDes mains tachées de plantes.', caractere: 'Patiente, sauf avant le premier thé.', pv: '7', destin: '1', equip: 'Léger' };
  for (const [k, v] of Object.entries(F)) await eden.fill('#fp-' + k, v);
  await eden.fill('#fp-age', 'Environ 55 ans'); await eden.waitForTimeout(3300);
  const né = async () => { const x = (await db(eden))['days/cheyenne/months/fiche']; return [x.born || '', x.age || '']; };
  ok(JSON.stringify(await né()) === '["-03-06","Environ 55 ans"]', 'âge incertain gardé tel quel, anniversaire connu noté sans année');
  await eden.selectOption('#fp-jour', '31'); await eden.selectOption('#fp-mois', '2');
  ok(await eden.inputValue('#fp-jour') === '29' && await eden.locator('#fp-jour option').count() === 30, 'jours limités à ceux du mois');
  await eden.selectOption('#fp-mois', '5'); await eden.selectOption('#fp-jour', '1'); await eden.waitForTimeout(300);
  ok(JSON.stringify(await né()) === '["-05-01","Environ 55 ans"]', 'jour et mois enregistrés sans âge chiffré');
  await eden.fill('#fp-age', '27'); await eden.waitForTimeout(3300);
  const an = await eden.evaluate(() => rpDay.getFullYear() - 27 - (rpDay.getMonth() < 4 ? 1 : 0));
  ok(JSON.stringify(await né()) === JSON.stringify([an + '-05-01', '']), "année déduite de l'âge, jamais demandée");
  ok(await eden.locator('.fp-form input[type=date]').count() === 0, 'plus de calendrier du navigateur');
  const add = async (k, r) => { const y0 = await eden.evaluate(x => document.querySelector(`[data-fp-add="${x}"]`).closest('fieldset').getBoundingClientRect().top, k);
    await click(eden, `[data-fp-add="${k}"]`); await eden.waitForTimeout(60);
    const y1 = await eden.evaluate(x => document.querySelector(`[data-fp-add="${x}"]`).closest('fieldset').getBoundingClientRect().top, k);
    if (Math.abs(y1 - y0) > 3) ok(false, `saut de page en ajoutant dans ${k} (${y0} → ${y1})`);
    for (const [c, v] of Object.entries(r)) { if (c === 'ic') { await click(eden, `.fp-row:last-of-type [data-fp-ic="${k}"]`); await eden.click(`[data-fp-set="${v}"]`); continue; } const l = eden.locator(`[data-fp-l="${k}"][data-fp-c="${c}"]`).last(); if (await l.evaluate(x => x.matches('select'))) { await l.selectOption(v); continue; } await l.fill(v); } };
  await add('passions', { n: 'Herboristerie', d: 'Tous les matins' }); await add('lieux', { n: 'Khurdan Iloh' }); await add('lieux', { n: 'Le Ralliement', d: 'Les jours de marché' });
  await add('rumeurs', { d: 'Ses potions auraient fait parler un cheval.' });
  await add('aime', { n: "L'odeur des herbes qui sèchent" }); await add('aime', { n: 'Les enfants curieux' }); await add('aimepas', { n: 'Les voleurs <b>de</b> potions' });
  await add('amours', { ic: 'brise', n: 'Un voyageur', d: 'Ancien amour' }); await add('famille', { n: 'Taivan Khurdan', d: 'Proche' }); await add('amities', { n: 'Buyan Khurdan', d: 'Amie' }); await add('froid', { n: 'Un marchand', d: 'Dispute au marché' });
  await add('compagnons', { ic: 'cheval', n: 'Salkhi', d: 'Jument' }); await add('compagnons', { ic: 'rapace', n: 'Tsas', d: 'Faucon' });
  await add('comp', { n: 'Alchimie', d: 'Spécialiste · 3 pts' }); await add('armes', { ic: 'arc', n: 'Arc', d: 'Amateur · 2 pts' }); await add('resist', { n: 'Froid', d: '(++)' });
  await add('bonus', { v: '+1', d: 'Connaît les plantes' }); await add('malus', { n: 'Curieuse', d: 'Goûte ses mélanges avant de les étiqueter.' });
  await eden.fill('[data-fp-s="int"]', '3 + 1 pts'); ok(await eden.textContent('[data-fp-s="int"] + output') === '+200', 'bonus d\'aptitude calculé pendant la saisie : 3 + 1 pts donnent +200');
  await add('famille', {});   // ligne laissée vide
  await eden.waitForTimeout(1000);
  ok(await eden.locator('[data-fp-l="famille"][data-fp-c="n"]').count() === 2, "la ligne vide reste à l'écran pendant la saisie");
  let d = (await db(eden))['days/cheyenne/months/fiche'];
  ok(d?.fonction === F.fonction && d.stats.int.v === '+200' && d.lieux.length === 2 && d.malus[0].n === 'Curieuse', 'enregistrée');
  ok(d.famille.length === 1, 'ligne vide non enregistrée');
  await click(eden, '.fp-form [data-inv-open]'); await eden.fill('[data-inv-f="name"]', 'Potion de soin'); await eden.fill('[data-inv-f="n"]', '2'); await eden.click('.inv-add .inv-go'); await eden.click('[data-inv="close"]');
  const j = await eden.evaluate(() => [ficheJeu('cheyenne'), ficheJeu('taiga')]);
  ok(j[0].pv === 7 && j[0].stats.int === 200 && j[0].stats.con === null && j[0].malus[0].v === -300 && j[0].comps[0].v === 300 && j[0].armes[0].v === 200 && j[0].res[0].v === 300 && j[0].inv[0].q === 2 && j[1] === undefined, 'valeurs de jeu lisibles pour la fiche du MJ (ficheJeu)');
  await eden.setInputFiles('#fp-portrait', { name: 'p.jpg', mimeType: 'image/jpeg', buffer: await jpg(eden, '#6a5a8c', 1500, 2000) }); await eden.waitForTimeout(700);
  await eden.setInputFiles('#fp-gallery', await Promise.all(['#345', '#543', '#354', '#435'].map(async (c, i) => ({ name: i + '.jpg', mimeType: 'image/jpeg', buffer: await jpg(eden, c, 1920, 1080) })))); await eden.waitForTimeout(1500);
  let all = await db(eden), imgs = Object.keys(all).filter(k => k.startsWith('days/cheyenne/months/fiche~'));
  ok(imgs.length === 5 && all['days/cheyenne/months/fiche'].gallery.length === 4, 'portrait et quatre images enregistrés à part');
  ok(await wide(eden), 'formulaire rempli : pas de débordement'); await shot(eden, 'saisie');
  await eden.setInputFiles('#fp-portrait', { name: 'p2.jpg', mimeType: 'image/jpeg', buffer: await jpg(eden, '#4a6a5c', 1500, 2000) }); await eden.waitForTimeout(700);
  await click(eden, '[data-fp-gdel="3"]'); await eden.waitForTimeout(300);
  ok(Object.keys(await db(eden)).filter(k => k.startsWith('days/cheyenne/months/fiche~')).length === 4, 'image remplacée ou retirée : supprimée de la base');
  await click(eden, '[data-fp-done]'); await eden.waitForTimeout(400);

  console.log("Lecture par une autre joueuse");
  await jyn.waitForTimeout(500);
  const t = await jyn.textContent('.fp');
  ok(t.includes('Guérisseuse') && t.includes('La steppe <b>soigne</b>') && await jyn.locator('.fp-epithet b').count() === 0, 'reçue en direct, texte affiché tel quel');
  ok(/27 ans/.test(t) && t.includes('Née le 1er soleil de la 3e lune astrale (Lune de la jument)'), 'âge, lune et accord calculés');
  ok(await jyn.locator('.fp-portrait img:visible').count() === 1 && await jyn.locator('.fp-gal img:visible').count() === 3, 'portrait et galerie affichés');
  ok(await jyn.getAttribute('.fp-music a', 'href') === F.music, 'mood musical');
  ok(!t.includes('Professionnelles') && await jyn.locator('.fp-sub').count() === 10, 'sous-rubrique vide masquée, les autres affichées');
  const T = await jyn.locator('.fp section > h2').allTextContents(), g = jyn.locator('.fp section', { has: jyn.locator('h2', { hasText: 'Goûts' }) });
  ok(T.indexOf('Goûts') === T.indexOf('Activités') + 1 && (await g.locator('h3').allTextContents()).join('|') === "Aime|N'aime pas" && await g.locator('li').count() === 3 && await g.locator('li b').count() === 0, "« Aime » et « N'aime pas » juste après « Activités »");
  ok(await jyn.locator('.fp input, .fp textarea, [data-fp-edit]').count() === 0, 'aucune saisie possible');
  await jyn.evaluate(() => { fpEdit.add('cheyenne'); renderChar('cheyenne'); });
  ok(await jyn.locator('.fp-form').count() === 0, 'même en forçant');
  ok((await jyn.locator('.fp section', { has: jyn.locator('h2', { hasText: 'Relations' }) }).locator('h3').allTextContents()).join('|') === 'Amours|Famille|Amitiés|En froid|Compagnons' && t.includes('Dispute au marché'), '« En froid » dans « Relations »');
  await click(jyn, '.fp-sheet summary'); await jyn.waitForTimeout(150);
  ok(await wide(jyn), 'fiche : pas de débordement'); await shot(jyn, 'fiche');
  await click(jyn, '[data-fp-zoom="1"]'); await jyn.waitForTimeout(200);
  ok(await jyn.locator('.fp-box[open] img').count() === 1, 'image agrandie'); await jyn.keyboard.press('ArrowRight'); await jyn.keyboard.press('Escape');

  console.log('Mise à jour en direct sans saut de page');
  await jyn.evaluate(() => window.scrollTo(0, 700)); await jyn.waitForTimeout(800); const y = await jyn.evaluate(() => scrollY);
  await click(eden, '[data-fp-edit]'); await eden.waitForTimeout(200); await eden.fill('#fp-race', 'Xaela de la steppe'); await eden.waitForTimeout(3300);
  ok((await jyn.textContent('.fp')).includes('Xaela de la steppe'), 'modification reçue');
  ok(Math.abs(await jyn.evaluate(() => scrollY) - y) < 3 && await jyn.locator('.fp-sheet[open]').count() === 1, 'même place, « Fiche de jeu » restée ouverte');
  await eden.evaluate(() => { const s = JSON.parse(localStorage.getItem('mockdb')); s['days/cheyenne/months/fiche'].pv = '9'; localStorage.setItem('mockdb', JSON.stringify(s)); });
  await eden.evaluate(() => document.activeElement.blur()); await eden.waitForTimeout(300);
  await eden.fill('#fp-music', 'javascript:alert(1)'); await eden.waitForTimeout(3300); await jyn.waitForTimeout(300);
  ok(await jyn.locator('.fp-music a').count() === 0, 'lien non valable ignoré');
  ok((await db(eden))['days/cheyenne/months/fiche'].pv === '9', "une rubrique changée depuis un autre appareil n'est pas écrasée");
  await jyn.reload(); await jyn.waitForTimeout(2500); await fiche(jyn, 'cheyenne'); await jyn.waitForTimeout(500);
  ok((await jyn.textContent('.fp')).includes('Guérisseuse') && await jyn.locator('.fp-portrait img:visible').count() === 1, 'toujours là après rechargement');

  console.log('Personnage recopié de Journée RP (Taiga, à Jynette)');
  await fiche(jyn, 'taiga');
  ok((await jyn.textContent('.fp')).includes('Lune de l\'aigle') || (await jyn.textContent('.fp')).includes('lune'), 'anniversaire connu déjà affiché');
  await click(jyn, '[data-fp-edit]'); await jyn.waitForTimeout(200); await jyn.fill('#fp-race', 'Xaela'); await jyn.waitForTimeout(3300);
  ok((await db(jyn))['days/taiga/months/fiche']?.race === 'Xaela', 'sa joueuse peut la remplir ici');
  await fiche(eden, 'taiga'); ok(await eden.locator('[data-fp-edit]').count() === 0, 'pas les autres');

  console.log('Naissance : anciennes dates et anniversaires');
  const calc = (now, f, id = 'cheyenne') => eden.evaluate(([n, f, id]) => { const t0 = rpDay.getTime(); rpDay.setTime(new Date(n + 'T12:00').getTime()); const r = fpBirth(id, f); rpDay.setTime(t0); return r.age + '|' + r.line.replace(/<[^>]+>/g, ''); }, [now, f, id]);
  ok((await calc('2027-04-30', { born: '1999-05-01' })).startsWith('27 ans|Née le 1er soleil') && (await calc('2027-05-01', { born: '1999-05-01' })).startsWith('28 ans'), "ancienne date complète : reprise, l'âge avance le jour de l'anniversaire");
  ok((await calc('2026-12-28', { age: 'Environ 55 ans' }, 'sheyen')) === 'Environ 55 ans|', 'ancien âge en texte : repris');
  ok((await calc('2026-12-28', { born: '-05-01', age: 'Inconnu' })).startsWith('Inconnu|Née le 1er soleil') && (await calc('2026-12-28', { born: '1999-05-' })) === '27 ans|Née pendant la 3e lune astrale (Lune de la jument)', 'saisie incomplète lisible');
  ok((await calc('2027-02-27', { born: '2000-02-29' })).startsWith('26 ans') && (await calc('2027-02-28', { born: '2000-02-29' })).startsWith('27 ans') && (await calc('2028-02-28', { born: '2000-02-29' })).startsWith('27 ans') && (await calc('2028-02-29', { born: '2000-02-29' })).startsWith('28 ans'), 'né un 29 février : fêté le 28 les années non bissextiles');
  ok((await calc('2027-04-30', { born: '1999-05-' })).startsWith('27 ans') && (await calc('2027-05-01', { born: '1999-05-' })).startsWith('28 ans'), "jour inconnu : l'âge avance le 1er du mois");
  const fix = await jyn.evaluate(() => { const go = (id, f) => { fpAgeFix(id, f); clearTimeout(fpTimer[id]); fpDirty[id]?.clear(); return f; }; return [go('taiga', { age: '35 ans' }), go('taiga', { age: 'Environ 35 ans' }), go('sheyen', { age: '35' }), go('taiga', { born: '1990-04-01', age: '12' })]; });
  ok(/^\d{4}-04-01$/.test(fix[0].born) && fix[0].age === '' && !fix[1].born && !fix[2].born && fix[3].born === '1990-04-01', "ancien âge en chiffres, anniversaire connu : l'âge se met à avancer ; les autres ne bougent pas");
  ok((await calc('2026-12-28', { born: '0900-06-12' })).startsWith('1126 ans'), 'personnage millénaire');
  // Fiches remplies avant le changement (date complète, ou âge en texte) : rouvertes puis enregistrées, rien d'autre ne bouge.
  for (const vieux of [{ born: '1971-11-30', age: 'Environ 55 ans' }, { age: '35 ans' }]) {
    const garde = { ...(await db(eden))['days/cheyenne/months/fiche'], ancienne: 'gardée', ...vieux }; if (!vieux.born) delete garde.born;
    await eden.evaluate(v => { const s = JSON.parse(localStorage.getItem('mockdb')); s['days/buyan/months/fiche'] = v; localStorage.setItem('mockdb', JSON.stringify(s)); }, garde);
    await eden.reload(); await eden.waitForTimeout(2000); await fiche(eden, 'buyan'); await click(eden, '[data-fp-edit]'); await eden.waitForTimeout(200);
    await eden.fill('#fp-origine', 'Ailleurs'); await eden.waitForTimeout(3300);
    const x = (await db(eden))['days/buyan/months/fiche'], ch = [...new Set([...Object.keys(garde), ...Object.keys(x)])].filter(k => k !== 'updatedAt' && JSON.stringify(garde[k]) !== JSON.stringify(x[k]));
    // Âge en chiffres et anniversaire connu de l'appli (Buyan, 20 juillet) : l'âge passe dans la date de naissance, pour avancer tout seul.
    const attendu = vieux.born ? ch.join() === 'origine' : ch.sort().join() === 'age,born,origine' && x.age === '' && /^\d{4}-07-20$/.test(x.born);
    ok(attendu, `ancienne fiche (${JSON.stringify(vieux)}) : ${Object.keys(garde).length} rubriques gardées` + (attendu ? '' : ' ; changées : ' + ch)); }
  await fiche(jyn, 'taiga'); await jyn.evaluate(() => document.querySelectorAll('.fp-form details').forEach(d => { d.open = true; }));
  ok(await jyn.inputValue('#fp-jour') === '1' && await jyn.inputValue('#fp-mois') === '4', 'anniversaire connu déjà choisi (Taiga)');
  await jyn.fill('#fp-age', '30'); await jyn.waitForTimeout(3300);
  ok(/^\d{4}-04-01$/.test((await db(jyn))['days/taiga/months/fiche'].born), "il ne reste que l'âge à écrire");
  await jyn.locator('#fp-mois').scrollIntoViewIfNeeded(); await jyn.locator('#fp-mois').click(); await jyn.waitForTimeout(300);
  ok(await jyn.locator('#lst').isVisible() && await wide(jyn), "liste des mois dessinée par l'appli"); if (OUT) await jyn.screenshot({ path: path.join(OUT, `naissance-${W}.png`) });
  await jyn.keyboard.press('Escape');

  console.log('Titres');
  await fiche(eden, 'cheyenne'); await fiche(jyn, 'cheyenne');
  ok(await jyn.locator('[data-fp-fold="cheyenne:titres"]').count() === 0, 'sans titre : rubrique masquée à la lecture');
  await click(eden, '[data-fp-edit]'); await eden.waitForTimeout(200);
  ok((await eden.locator('.fp-form .fp-sum').allTextContents()).join('|').includes('Relations|Titres|Fiche de jeu'), 'saisie : « Titres » juste au-dessus de « Fiche de jeu »');
  await eden.evaluate(() => { document.querySelector('[data-fp-fold="cheyenne:e-titres"]').open = true; }); await eden.waitForTimeout(150);
  await add('titres', { ic: 'honneur', n: 'Gardienne <b>des</b> herbes', d: "Reçu au Naadam.\nA soigné tout l'iloh pendant l'hiver." }); await add('titres', { n: 'Voix de la steppe' }); await add('titres', {});
  await eden.waitForTimeout(1000); ok(await wide(eden), 'saisie : pas de débordement'); await shot(eden, 'titres-saisie');
  const ti = (await db(eden))['days/cheyenne/months/fiche'].titres;
  ok(ti.length === 2 && ti[0].ic === 'honneur' && ti[0].d.includes('\n') && ti[1].n === 'Voix de la steppe', 'enregistrés, ligne vide écartée');
  await click(eden, '[data-fp-done]'); await jyn.waitForTimeout(500);
  const TI = jyn.locator('details[data-fp-fold="cheyenne:titres"]');
  ok((await jyn.locator('.fp .fp-sum').allTextContents()).join('|') === 'Titres|Fiche de jeu' && !await TI.evaluate(x => x.open), 'lecture : reçus en direct, au-dessus de « Fiche de jeu », repliés');
  await TI.locator('summary').click(); await jyn.waitForTimeout(150);
  ok(await TI.locator('li').count() === 2 && await TI.locator('li b').count() === 0 && await TI.locator('li svg').count() === 1 && await TI.locator('small').count() === 1 && await TI.locator('small').isVisible(), 'dépliés : titre, icône et description, texte affiché tel quel');
  ok(await wide(jyn), 'lecture : pas de débordement'); await shot(jyn, 'titres');
  await jyn.evaluate(() => renderChar('cheyenne')); ok(await TI.evaluate(x => x.open), "restent ouverts au rafraîchissement");
  await TI.locator('summary').click(); await jyn.waitForTimeout(100); ok(!await TI.evaluate(x => x.open), 'se replient');

  console.log('Bouton « ? » du tuto');
  await fiche(jyn, 'cheyenne');
  if (!await jyn.evaluate(() => FP_TUTO)) { const o = () => jyn.evaluate(() => document.querySelector('.fp-tuto').closest('details').open), was = await o(), n = ctx.pages().length, u = jyn.url();
    await jyn.locator('button.fp-tuto').click(); await jyn.waitForTimeout(300);
    ok(ctx.pages().length === n && jyn.url() === u && await o() === was, "sans lien : affiché, n'ouvre rien et ne replie pas la rubrique"); }
  else ok(await jyn.evaluate(() => { const a = document.querySelector('a.fp-tuto'); return /^https:\/\/docs\.google\.com\/document\/d\/[\w-]{20,}\//.test(FP_TUTO) && a.href === FP_TUTO && a.target === '_blank'; }), 'le « ? » mène au Google Docs du tuto');
  const LIEN = 'https://docs.google.com/document/d/essai/edit';
  await ctx.route('https://docs.google.com/**', r => r.fulfill({ body: 'tuto', contentType: 'text/html' }));
  await ctx.route(/\/app\.js/, async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace(/const FP_TUTO = '[^']*';/, `const FP_TUTO = '${LIEN}';`) }); });
  for (const [n, sel] of [['jynette', 'lecture'], ['eden', 'saisie']]) { const q = await open(n); await fiche(q, 'cheyenne'); await q.waitForTimeout(500);
    if (sel === 'saisie') { await click(q, '[data-fp-edit]'); await q.waitForTimeout(200); }
    const b1 = q.locator('.fp-tuto'), tip = () => b1.evaluate(x => { const c = getComputedStyle(x, '::after'); return c.visibility + c.content; });
    ok(await b1.count() === 1 && await tip() === 'hidden"Tuto"', `${sel} : bouton présent, « Tuto » caché`);
    await b1.scrollIntoViewIfNeeded(); await b1.hover(); await q.waitForTimeout(250); ok(await tip() === 'visible"Tuto"', `${sel} : « Tuto » au survol`);
    if (OUT) { await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: path.join(OUT, `tuto-${sel}-${W}.png`) }); }
    const was = await q.evaluate(() => document.querySelector('.fp-tuto').closest('details').open), [pop] = await Promise.all([ctx.waitForEvent('page'), b1.click()]);
    await pop.waitForLoadState(); ok(pop.url() === LIEN && await q.evaluate(() => document.querySelector('.fp-tuto').closest('details').open) === was, `${sel} : le tuto s'ouvre à part, la rubrique ne bouge pas`);
    ok(await wide(q), `${sel} : pas de débordement`); await pop.close(); await q.close(); }

  console.log('Onglets et copie de test');
  for (const id of ['shiruun', 'cheyenne', 'khokkutsai', 'henbilee']) { await jyn.evaluate(x => go(x), id); await jyn.waitForTimeout(150); ok(await wide(jyn), `onglets de ${id} : pas de débordement`); }
  const te = await open('eden', false, 'test/'); const n0 = JSON.stringify((await db(te))['days/cheyenne/months/fiche']);
  await fiche(te, 'cheyenne'); await click(te, '[data-fp-edit]'); await te.waitForTimeout(200); await te.fill('#fp-race', 'ESSAI'); await te.waitForTimeout(3300);
  ok(JSON.stringify((await db(te))['days/cheyenne/months/fiche']) === n0, "copie de test : rien n'est enregistré");
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
