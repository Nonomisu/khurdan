// Nouvelles de la steppe : pas de bandeau sans nouvelle ; ajout (titre, description, signé d'un personnage ou anonyme), bandeau
// défilant sur l'accueil de tous, description déployée au toucher, 3 jours puis archives, retrait par l'auteur ou l'admin, mouvement réduit : liste fixe.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/steppe.js [largeur]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb');
const W = +(process.argv[2] || 420);
const ok = (cond, label) => { console.log((cond ? '  ok  ' : '  ÉCHEC ') + label); if (!cond) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 900 } });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' }));
  await ctx.route('https://discord.com/api/webhooks/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"m"}' }));
  const errs = [];
  const seed = { 'access/nono@test.fr': { player: 'nono', role: 'admin' }, 'access/jynette@test.fr': { player: 'jynette', role: 'joueur' },
    'access/eden@test.fr': { player: 'eden', role: 'joueur' }, 'access/idriss@test.fr': { player: 'idriss', role: 'joueur' }, 'access/lou@test.fr': { player: 'lou', role: 'joueur' } };
  const open = async (name, email, first = false) => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.addInitScript(([n, e, s]) => { window.name = n; window.MOCK_EMAIL = e; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, email, first ? seed : null]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400);
    if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200);
    await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300);
    return p;
  };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')));
  const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const nono = await open('nono', 'nono@test.fr', true);
  const jyn = await open('jynette', 'jynette@test.fr'), eden = await open('eden', 'eden@test.fr');
  await nono.close();
  const txt = (p, s) => p.textContent(s);

  console.log('Sans nouvelle');
  ok(await jyn.locator('.steppe-band').count() === 0, 'pas de bandeau sur l\'accueil');
  ok(await jyn.locator('.home-links [data-go="steppe"]').count() === 1, 'lien « Nouvelles de la steppe » sur l\'accueil');

  console.log('Jynette ajoute une nouvelle, signée Taiga');
  await click(jyn, '.home-links [data-go="steppe"]'); await jyn.waitForTimeout(300);
  await jyn.fill('#steppe-desc', 'Un détail sans titre'); await click(jyn, '#steppe-add'); await jyn.waitForTimeout(200);
  ok(await jyn.inputValue('#steppe-desc') === 'Un détail sans titre' && (await db(jyn))['shared/steppe'] === undefined, 'sans titre : rien n\'est publié, le texte tapé reste');
  await jyn.fill('#steppe-title', 'Arrivage de poisson frais au Ralliement');
  await jyn.fill('#steppe-desc', 'Les pêcheurs du lac sont arrivés à l\'aube.\nTroc possible jusqu\'au soir, contre des peaux.');
  await jyn.selectOption('#steppe-char', 'taiga'); await jyn.dispatchEvent('#steppe-char', 'change');
  await click(jyn, '#steppe-add'); await jyn.waitForTimeout(800);
  let d = await db(jyn); const items = Object.entries(d['shared/steppe']?.items || {});
  ok(items.length === 1 && items[0][1].title === 'Arrivage de poisson frais au Ralliement' && items[0][1].desc.includes('Troc possible') && items[0][1].c === 'taiga' && !items[0][1].anon && items[0][1].p === 'jynette', 'enregistrée (titre, description, personnage)');
  ok((await txt(jyn, '.steppe-ul')).includes('Taiga') && (await txt(jyn, '.steppe-ul')).includes('encore 3 jours'), 'listée « en ce moment », encore 3 jours');
  await jyn.fill('#steppe-title', 'Compétition de tir à l\'arc entre tribus'); await jyn.selectOption('#steppe-char', '__anon'); await jyn.dispatchEvent('#steppe-char', 'change');
  await click(jyn, '#steppe-add'); await jyn.waitForTimeout(800);
  const anon = Object.values((await db(jyn))['shared/steppe'].items).find(x => x.title.includes('tir'));
  ok(anon.anon === true && !anon.c && (await txt(jyn, '.steppe-ul')).includes('Anonyme'), 'nouvelle anonyme');

  console.log('Accueil d\'Eden');
  await eden.reload(); await eden.waitForTimeout(1500); await eden.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await eden.evaluate(() => go('home')); await eden.waitForTimeout(400);
  ok(await eden.locator('.steppe-band').count() === 1 && (await txt(eden, '.steppe-band')).includes('poisson frais') && (await txt(eden, '.steppe-band')).includes('tir à l\'arc'), 'bandeau avec les deux nouvelles');
  ok(await eden.evaluate(() => { const h = document.querySelector('#view header'); return h.nextElementSibling?.classList.contains('steppe-band-wrap'); }), 'juste sous le titre de l\'accueil');
  const x1 = await eden.evaluate(() => document.querySelector('.steppe-run').getBoundingClientRect().x); await eden.waitForTimeout(1200);
  const x2 = await eden.evaluate(() => document.querySelector('.steppe-run').getBoundingClientRect().x);
  ok(x2 < x1, 'le bandeau défile');
  ok(await eden.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'pas de débordement horizontal');
  await eden.evaluate(() => renderHome()); const x3 = await eden.evaluate(() => document.querySelector('.steppe-run').getBoundingClientRect().x);
  ok(Math.abs(x3 - x2) < 40, 'réaffichage de l\'accueil : le défilement continue sans repartir du début');
  ok(!(await txt(eden, '.steppe-band')).includes('Jynette') && (await txt(eden, '.steppe-band')).includes('— Taiga'), 'l\'anonyme ne montre aucun nom');
  await eden.evaluate(() => document.querySelector('.steppe-line .steppe-item.more').click()); await eden.waitForTimeout(300);
  ok(await eden.isVisible('.steppe-open') && (await txt(eden, '.steppe-open')).includes('Troc possible jusqu\'au soir') && await eden.locator('.steppe-run.paused').count() === 1, 'toucher le titre : la description se déploie, le défilement s\'arrête');
  await click(eden, '.steppe-open [data-steppe-open]'); await eden.waitForTimeout(300);
  ok(await eden.locator('.steppe-open').count() === 0 && await eden.locator('.steppe-run.paused').count() === 0, 'refermée, le défilement reprend');
  await click(eden, '.steppe-label'); await eden.waitForTimeout(300);
  ok(await eden.evaluate(() => current === 'steppe') && await eden.locator('[data-steppe-del]').count() === 0, 'clic : page des nouvelles ; Eden ne peut pas retirer celles de Jynette');

  console.log('3 jours plus tard : archives');
  await eden.evaluate(() => go('steppe')); await eden.waitForTimeout(200);
  await eden.locator('.steppe-li', { hasText: 'poisson' }).locator('summary').click(); await eden.waitForTimeout(200);
  ok(await eden.isVisible('.steppe-li[open] .steppe-desc'), 'page : la description se déploie aussi');
  d = await db(eden); const [id1] = Object.entries(d['shared/steppe'].items).find(([, x]) => x.title.includes('poisson'));
  await eden.evaluate(id => { STEPPE.items[id].at = Date.now() - 3 * 864e5 - 1000; go('home'); }, id1); await eden.waitForTimeout(300);
  ok(!(await txt(eden, '.steppe-band')).includes('poisson') && (await txt(eden, '.steppe-band')).includes('tir à l\'arc'), 'plus de 3 jours : retirée du bandeau');
  await eden.evaluate(() => go('steppe')); await eden.waitForTimeout(200);
  ok((await txt(eden, '.steppe-arch')).includes('poisson'), 'dans les archives');
  await eden.evaluate(id => { const it = Object.entries(STEPPE.items).find(([, x]) => x.title.includes('tir'))[0]; STEPPE.items[it].at = Date.now() - 4 * 864e5; go('home'); }); await eden.waitForTimeout(300);
  ok(await eden.locator('.steppe-band').count() === 0, 'plus aucune nouvelle en cours : bandeau caché');

  console.log('Retrait par l\'auteur');
  await jyn.evaluate(() => go('steppe')); await jyn.waitForTimeout(300);
  const n0 = await jyn.locator('.steppe-ul [data-steppe-del]').count();
  await click(jyn, '.steppe-ul .steppe-li summary'); await jyn.waitForTimeout(150); await click(jyn, '.steppe-ul [data-steppe-del]'); await jyn.waitForTimeout(150); await click(jyn, '[data-steppe-del-ok]'); await jyn.waitForTimeout(800);
  d = await db(jyn); ok(Object.keys(d['shared/steppe'].items).length === 1 && n0 === 2, 'nouvelle retirée');
  ok(await jyn.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page : pas de débordement horizontal');

  console.log('Mouvement réduit');
  const rm = await b.newContext({ viewport: { width: W, height: 900 }, reducedMotion: 'reduce' });
  await rm.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  const q = await rm.newPage(); await q.addInitScript(s => { window.MOCK_EMAIL = 'eden@test.fr'; localStorage.setItem('mockdb', JSON.stringify(s)); }, { ...d, 'access/eden@test.fr': { player: 'eden', role: 'joueur' } });
  await q.goto('http://localhost:8765/'); await q.waitForTimeout(500); if (await q.isVisible('#login-btn')) await q.click('#login-btn'); await q.waitForTimeout(2500);
  ok(await q.isVisible('.steppe-list') && !(await q.isVisible('.steppe-track')), 'liste fixe au lieu du défilement');
  await click(q, '.steppe-list .steppe-item'); await q.waitForTimeout(300); ok(await q.isVisible('.steppe-open'), 'détails aussi dans la liste fixe');
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
