// Wrap de l'Iloh : cadeau sur l'accueil (surprise jusqu'au 28 décembre), année de la tribu (chiffres, carte, almanach, prise,
// duos, Naadam avec la course « en selle » et Tsewang, quiz, mot de Nono), fenêtre de choix, wrap d'un personnage,
// almanach écrit par Nono, images et envoi Discord (tribu puis personnages), rien d'intime, pas de débordement.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/wrap-iloh.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 420), SHOTS = process.env.SHOTS;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Base simulée : deux mois de journées pour cinq Khurdans, un projet terminé, des événements, une nouvelle, la course et l'almanach.
const seed = () => {
  const db = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' },
    'shared/discord': { webhook: 'https://discord.com/api/webhooks/1/abc' } };
  const put = (id, d, e) => { const ym = iso(d).slice(0, 7); ((db[`days/${id}/months/${ym}`] ||= {}))[String(d.getDate())] = { done: true, doneAt: d.getTime(), ...e }; };
  const moods = ['Serein et reposé', 'Joyeux, plein d\'entrain', 'Déterminé', 'Fatigué mais satisfait', 'Tendu', 'Heureux'];
  for (let d = new Date(2026, 10, 1); d <= new Date(2026, 11, 27); d.setDate(d.getDate() + 1)) {
    const k = d.getDate(), m = moods[k % moods.length];
    if (k % 7) put('tamachag', d, { mood: m, checked: { $set: ['Travail du bois', 'Tir à l\'arc à cheval'] }, withActs: { 'Travail du bois': ['taiga'] } });
    if (k % 5) put('taiga', d, { mood: m, checked: { $set: ['Chasse en groupe', 'Travail du bois'] }, withActs: { 'Chasse en groupe': ['shiruun'], 'Travail du bois': ['tamachag'] } });
    if (k % 3) put('khokkutsai', d, { mood: m, checked: { $set: ['Garde et défense de l\'iloh', 'Chasse solo'] } });
    if (k % 2) put('shiruun', d, { mood: m, checked: { $set: ['Chasse en groupe'] }, withActs: { 'Chasse en groupe': ['taiga'] } });
    if (k % 4 === 0) put('reaksa', d, { mood: m, checked: { $set: ['Chasse solo'] }, joinedOf: { 'Travail du bois': 'tamachag' } });
  }
  db['shared/projects'] = { p1: { title: 'Nouvelle yourte des invités', by: 'nono', at: Date.parse('2026-11-02'), v: 2, mode: 'suite', steps: [{ name: 'Charpente', goal: 4, acts: ['Travail du bois'] }],
    done: Date.parse('2026-11-20T12:00'), contrib: Object.fromEntries(['2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-09'].map((x, i) => [`${i < 3 ? 'tamachag' : 'taiga'}:${x}`, { c: i < 3 ? 'tamachag' : 'taiga', l: 'Travail du bois', p: i < 3 ? 'nono' : 'jynette', s: 0 }])) } };
  db['shared/events'] = { e1: { type: 'fete', text: 'Grand rassemblement des Khurdans', by: 'nono', at: Date.parse('2026-12-01'), date: '2026-12-05' },
    e2: { daily: true, type: 'info', text: 'Jour de marché', by: 'jynette', at: Date.parse('2026-12-10'), date: '2026-12-10',
      acts: { a1: { text: 'Vendre des peaux', by: 'taiga', who: { taiga: true, tamachag: true } }, a2: { text: 'Troc de chevaux', by: 'taiga', who: { taiga: true } } } } };
  db['shared/steppe'] = { items: { s1: { title: 'Un loup rôde près des enclos', c: 'taiga', p: 'jynette', at: Date.parse('2026-12-12T10:00') } } };
  db['shared/selle-2026-12'] = { 24: { taiga: 1, tamachag: 2 }, 25: { taiga: 1, khokkutsai: 2 }, 26: { tamachag: 1, taiga: 3 }, 27: { taiga: 1 } };
  db['shared/almanach-2026'] = { 0: { ic: '❄️', t: 'Premières neiges sur l\'Iloh' } };
  return db;
};

(async () => { const b = await chromium.launch();
  const ctxOf = async (when, email) => { const ctx = await b.newContext({ viewport: { width: W, height: 860 } }); await ctx.clock.setFixedTime(new Date(when));
    await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'mockfb', r.request().url().split('/').pop())), contentType: 'application/javascript' }));
    await ctx.route('**fonts.g*.com**', r => r.fulfill({ body: '' }));
    await ctx.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: 'window.htmlToImage={toBlob:async el=>{(window.SHOTS||(window.SHOTS=[])).push({len:el.innerHTML.length,quiz:!!el.querySelector(".iw-qbox"),txt:el.textContent});return new Blob(["png"])}};', contentType: 'application/javascript' }));
    const posts = []; await ctx.route('https://discord.com/api/webhooks/**', r => { posts.push(r.request().postData() || ''); r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m' + posts.length + '"}' }); });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', x => errs.push(x.message));
    await p.addInitScript(([e, s]) => { window.MOCK_EMAIL = e; if (!localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [email, seed()]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn'); await p.waitForTimeout(2500);
    return { ctx, p, errs, posts }; };
  const noOverflow = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && (!document.getElementById('iw') || document.getElementById('iw').scrollWidth <= document.getElementById('iw').clientWidth));

  // 1. La veille : aucune trace du wrap pour Jynette.
  let { ctx, p, errs } = await ctxOf('2026-12-27T13:59:00', 'jynette@test.fr');
  ok(!(await p.$('.iw-home')), '27 décembre 13 h 59 : pas de cadeau sur l\'accueil (surprise)');
  ok(!(await p.textContent('body')).includes('surprise'), '27 décembre 13 h 59 : rien ne laisse deviner le wrap');
  await ctx.close();

  // 2. Le 28 : cadeau, année de la tribu, fenêtre de choix, wrap de Taiga.
  ({ ctx, p, errs } = await ctxOf('2026-12-28T10:00:00', 'jynette@test.fr'));
  ok(await p.isVisible('.iw-home .iw-gift'), '28 décembre : le cadeau est sur l\'accueil');
  ok((await p.textContent('.iw-home')).includes('Nono vous a préparé une surprise !'), 'message « Nono vous a préparé une surprise ! »');
  await p.click('[data-iw-gift]'); await p.waitForTimeout(1900);
  if (SHOTS) await p.locator('.iw-home').screenshot({ path: `${SHOTS}/cadeau-${W}.png` });
  ok(await p.isVisible('[data-iw-open]'), 'cadeau ouvert : bouton « Découvrir mon wrap »');
  ok((await p.textContent('.iw-reveal')).includes("L'année 2026 de l'Iloh"), 'cadeau ouvert : « L\'année 2026 de l\'Iloh »');
  await p.click('[data-iw-open]'); await p.waitForTimeout(1500);
  ok(await p.isVisible('#iw'), 'le wrap de la tribu s\'ouvre');
  const txt = await p.textContent('#iw');
  ok(txt.includes("L'année 2026 de l'Iloh") && txt.includes('journées racontées'), 'chiffres de la tribu');
  ok(txt.includes('Premières neiges') && !txt.includes('ajouté par Nono'), 'almanach : moment écrit par Nono, sans la mention « ajouté par Nono » pour les autres');
  ok(txt.includes('Projet terminé : Nouvelle yourte des invités') && txt.includes('Grand rassemblement des Khurdans'), 'almanach : moments tirés des données (novembre, décembre)');
  ok(!(await p.$('[data-iw-alm]')), 'almanach : pas de bouton d\'écriture pour Jynette');
  ok(txt.includes('La carte de l\'Iloh de l\'année') && (await p.$$('.iw-pin')).length >= 3, 'carte : yourtes des Khurdans de l\'année');
  ok(txt.includes('Les inséparables') && /(Tamachag & Taiga|Taiga & Tamachag)/.test(txt) && /(Shiruun & Taiga|Taiga & Shiruun)/.test(txt), 'inséparables : Tamachag & Taiga, Shiruun & Taiga');
  ok(txt.includes('Lutte') && txt.includes('Course de chevaux') && txt.includes('Tsewang') && txt.includes('Sauveur des bidons Khurdans'), 'Naadam : jeux et prix d\'honneur de Tsewang');
  ok(/La plus rapide en selle de la semaine : Taiga.*3 jours sur 4/.test(txt), 'course : la plus rapide en selle, Taiga, 3 jours sur 4');
  ok(txt.includes('Nono vous souhaite de belles fêtes'), 'mot de Nono');
  ok(!/nuit chaude|Sexe|orgasme/i.test(txt), 'rien d\'intime');
  const hasQuiz = !!(await p.$('#iw-qbox'));
  ok(hasQuiz, 'quiz « Qui a fait ça ? »');
  if (hasQuiz) { const n = await p.$$eval('.iw-qopt', L => L.length); ok(n >= 3, 'quiz : au moins trois réponses proposées');
    ok(!(await p.textContent('#iw-qbox')).includes('Journée RP'), 'quiz : pas de mention « Journée RP »'); }
  for (const sel of ['#iw-tour', '#iw-almanach', '#iw-prise', '#iw-duos', '#iw-naadam', '#iw-quiz']) {
    if (!(await p.$(sel))) continue;
    await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), sel); await p.waitForTimeout(2600);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${sel.slice(4)}-${W}.png` }); }
  if (hasQuiz) { for (let i = 0; i < 6 && await p.$('.iw-qopt:not([disabled])'); i++) { await p.click('.iw-qopt:not([disabled])'); await p.waitForTimeout(2500); }
    ok((await p.textContent('#iw-qbox')).includes('Ton score'), 'quiz : score à la fin'); }
  await p.evaluate(() => document.getElementById('iw-endtribe').scrollIntoView({ block: 'center' })); await p.waitForTimeout(4500);
  ok(await p.isVisible('#iw-pick'), 'fin du wrap de la tribu : la fenêtre de choix s\'ouvre');
  const choices = await p.$$eval('[data-iw-char]', L => L.map(x => x.dataset.iwChar));
  ok(choices.includes('taiga') && choices.includes('shiruun') && !choices.includes('tamachag'), 'fenêtre : les personnages de Jynette qui ont vécu l\'année');
  ok(await noOverflow(p), 'wrap de la tribu : pas de débordement horizontal');
  await p.click('[data-iw-char="taiga"]'); await p.waitForTimeout(1500);
  const t2 = await p.textContent('#iw');
  ok(t2.includes('Taiga') && t2.includes('Titre de l\'année') && t2.includes('journées racontées'), 'wrap de Taiga');
  ok(t2.includes('Que réservera l\'année prochaine aux Khurdans ?') && t2.includes('Nono vous souhaite de belles fêtes'), 'fin du wrap de Taiga : la phrase et le mot de Nono');
  ok(!/nuit chaude|Sexe|orgasme/i.test(t2), 'wrap de Taiga : rien d\'intime');
  for (const [i, y] of [[0, 0], [1, 900], [2, 1800], [3, 2700], [4, 3600]]) { await p.evaluate(y => document.getElementById('iw').scrollTo(0, y), y); await p.waitForTimeout(1800);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/taiga${i}-${W}.png` }); }
  ok(await noOverflow(p), 'wrap de Taiga : pas de débordement horizontal');
  await p.click('[data-iw-close]'); await p.waitForTimeout(300);
  ok(!(await p.isVisible('#iw')), 'bouton Fermer');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await ctx.close();

  // 3. Aperçu secret de Nono le 24 : cadeau visible pour lui seul, almanach modifiable ; le 28, envoi Discord (tribu puis personnages).
  let posts;
  ({ ctx, p, errs } = await ctxOf('2026-12-24T10:00:00', 'nono@test.fr'));
  ok(!(await p.$('.iw-home')), '24 décembre sans le lien secret : pas de cadeau pour Nono non plus');
  await p.evaluate(() => { location.hash = '#apercu-wrap'; renderHome(); }); await p.waitForTimeout(500);
  ok(await p.isVisible('.iw-home .iw-gift'), 'aperçu secret : le cadeau apparaît pour Nono');
  await p.click('[data-iw-gift]'); await p.waitForTimeout(1900); await p.click('[data-iw-open]'); await p.waitForTimeout(1500);
  ok((await p.$$('[data-iw-alm]')).length >= 10, 'aperçu de Nono : chaque mois de l\'almanach est modifiable');
  await p.click('[data-iw-alm="1"]'); await p.click('[data-iw-almic="🏮"]'); await p.fill('#iw-almt', 'Tsagaan Sar dans la yourte du khan'); await p.click('[data-iw-almsave]'); await p.waitForTimeout(600);
  ok((await p.textContent('#iw-almanach')).includes('Tsagaan Sar dans la yourte du khan') && (await p.textContent('#iw-almanach')).includes('ajouté par Nono'), 'almanach : le moment de février s\'affiche, avec « ajouté par Nono » pour Nono seulement');
  ok(await p.evaluate(() => { const v = JSON.parse(localStorage.getItem('mockdb'))['shared/almanach-2026']?.[1]; return v?.t === 'Tsagaan Sar dans la yourte du khan' && v.ic === '🏮'; }), 'almanach : enregistré pour tous, avec l\'icône choisie d\'un clic');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await ctx.close();

  ({ ctx, p, errs, posts } = await ctxOf('2026-12-28T10:00:00', 'nono@test.fr'));
  await p.waitForTimeout(4000);
  ok(posts.length === 0, 'Discord : aucun wrap envoyé (envoi supprimé)');
  await p.evaluate(() => IW.open()); await p.waitForTimeout(1500);
  for (const k of ['tribe', 'taiga']) await p.evaluate(k => IW.shot(k, 1), k);
  const shots = await p.evaluate(() => window.SHOTS || []);
  ok(shots.length && !shots.some(s => s.quiz), 'images : sans le quiz (pas de réponses dévoilées)');
  ok(shots.every(s => !/nuit chaude|Sexe|orgasme/i.test(s.txt)), 'images : rien d\'intime');
  ok(shots.every(s => !s.txt.includes('ajouté par Nono')), 'images Discord : pas de mention « ajouté par Nono »');
  const wj = await p.evaluate(() => JSON.parse(localStorage.getItem('mockdb'))['shared/wrapjrp-2026']);
  ok(wj?.tamachag?.title && wj.taiga?.days > 0 && !wj.reaksa && !wj.shiruun, 'pour Journée RP : résumé de l\'Iloh des Khurdans recopiés seulement (shared/wrapjrp-2026)');
  ok(!errs.length, 'aucune erreur ' + errs.join(' | '));
  await ctx.close();
  await b.close(); })();
