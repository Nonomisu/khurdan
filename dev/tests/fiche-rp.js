// Icônes au choix sur les fiches de personnage, et bouton « Reprendre ma fiche RP » (personnages de Nono seulement).
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/fiche-rp.js [largeur]
// FICHES_RP=dossier du dépôt fiches-rp (par défaut à côté de celui-ci). CAPTURES=dossier : enregistre des images.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420), OUT = process.env.CAPTURES, RP = process.env.FICHES_RP || path.join(__dirname, '../../../fiches-rp');
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 900 }, ...(OUT ? { deviceScaleFactor: 2 } : {}) });
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  if (!OUT) { await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' })); await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' })); }
  let down = false; const asked = [];
  // Page servie : la vraie, avec les résistances et l'inventaire de Tamachag remis « À compléter » (le test vérifie ces rubriques vides).
  const site = f => { if (f !== 'index.html') return fs.readFileSync(path.join(RP, f)); let h = fs.readFileSync(path.join(RP, f), 'utf8'); const a = h.indexOf('<div class="fiche" data-char="tamachag"'), z = h.indexOf('<div class="fiche"', a + 9);
    return h.slice(0, a) + h.slice(a, z).replace(/(<h3>(?:Résistances|Inventaire)<\/h3>\s*)<dl[\s\S]*?<\/dl>/g, '$1<ul class="people"><li class="todo">À compléter</li></ul>') + h.slice(z); };
  await ctx.route('https://nonomisu.github.io/fiches-rp/**', r => { const f = decodeURIComponent(new URL(r.request().url()).pathname.replace('/fiches-rp/', '')) || 'index.html'; asked.push(f);
    return down ? r.fulfill({ status: 503, body: '' }) : r.fulfill({ body: site(f), contentType: f.endsWith('.html') ? 'text/html' : 'image/jpeg', headers: { 'access-control-allow-origin': '*' } }); });
  const errs = [], seed = Object.fromEntries(['nono', 'jynette', 'eden'].map(p => [`access/${p}@test.fr`, { player: p, role: p === 'nono' ? 'admin' : 'joueur' }]));
  // Déjà rempli à la main : ni les textes ni les icônes choisies ne doivent bouger.
  seed['days/khokkutsai/months/fiche'] = { race: 'Xaela des steppes', compagnons: [{ ic: 'patte', n: 'Tsokhikh', d: 'Mon oiseau' }, { ic: 'rapace', n: 'Jad' }], amities: [{ n: 'Ankhbayar' }, { n: 'Une amie à moi' }], froid: [{ n: 'Un marchand' }] };
  const open = async (name, first) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !(down && /503/.test(m.text()))) errs.push(name + ' console: ' + m.text()); });
    p.on('dialog', d => { errs.push('alerte: ' + d.message()); d.dismiss(); });
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, first ? seed : null]);
    await p.goto('http://localhost:8765/'); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200); await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300); return p; };
  const db = (p, id) => p.evaluate(i => (fpFlushAll(), JSON.parse(localStorage.getItem('mockdb')))['days/' + i + '/months/fiche'], id);
  const click = (p, s) => p.evaluate(x => document.querySelector(x).click(), s);
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.fp').getBoundingClientRect().right <= document.querySelector('#view').getBoundingClientRect().right + 1);
  const fiche = async (p, id) => { await p.evaluate(x => { fpEdit.clear(); go(x); }, id); await p.waitForTimeout(150); await click(p, '.tabs [data-view="fiche"]'); await p.waitForTimeout(500); };
  const edit = async (p, id) => { await fiche(p, id); await click(p, '[data-fp-edit]'); await p.waitForTimeout(200); };
  const shot = async (p, n, full = true) => { if (OUT) { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, `${n}-${W}.png`), fullPage: full }); } };
  const imports = async p => { await click(p, '[data-fp-rp]'); await p.waitForFunction(() => document.querySelector('[data-fp-rp]:not([disabled])'), null, { timeout: 60000 }); await p.waitForTimeout(500); return p.textContent('.fp-rp [role=status]'); };
  const nono = await open('nono', true), eden = await open('eden');

  console.log('Icônes');
  const lib = await nono.evaluate(async () => { const F = new DOMParser().parseFromString(await (await fetch(FP_RP_URL)).text(), 'text/html');
    const mine = Object.keys(FP_IC_NAME).map(k => fpSig(new DOMParser().parseFromString(FP_SVG[k], 'text/html').querySelector('svg')));
    const s = [...F.querySelectorAll('.people svg, .stats.rows svg')].map(fpSig); return { n: new Set(s).size, miss: s.filter(x => !mine.includes(x)).length, dup: mine.length - new Set(mine).size, bad: Object.keys(FP_IC_NAME).filter(k => !FP_SVG[k]) }; });
  ok(lib.n > 30 && !lib.miss && !lib.dup && !lib.bad.length, `les ${lib.n} icônes du site Fiches RP sont proposées dans Iloh`);
  await edit(eden, 'cheyenne');
  ok(await eden.locator('[data-fp-rp]').count() === 0, 'pas de reprise pour les personnages des autres joueurs');
  await eden.evaluate(() => document.querySelectorAll('.fp-form details').forEach(d => { d.open = true; }));
  for (const k of ['passions', 'lieux', 'aime', 'aimepas', 'amours', 'famille', 'amities', 'pro', 'froid', 'compagnons', 'comp', 'armes', 'malus']) { await click(eden, `[data-fp-add="${k}"]`); await eden.waitForTimeout(40); await eden.fill(`[data-fp-l="${k}"][data-fp-c="n"]`, k === 'lieux' ? 'Khurdan Iloh' : 'Essai ' + k); }
  await eden.locator('[data-fp-ic="comp"]').scrollIntoViewIfNeeded(); await eden.waitForTimeout(700);
  const top = () => eden.evaluate(() => document.querySelector('[data-fp-ic="comp"]').getBoundingClientRect().top), y = await top();
  await eden.click('[data-fp-ic="comp"]'); await eden.waitForTimeout(150);
  const g = await eden.evaluate(() => { const d = document.querySelector('.fp-icons[open]'), r = d.getBoundingClientRect(), c = [...d.querySelectorAll('[data-fp-set]')].map(x => x.getBoundingClientRect()), b = d.querySelector('.fp-ic-body');
    return { first: d.querySelector('h3').textContent, n: c.length, min: Math.min(...c.map(x => Math.min(x.width, x.height))), inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, over: b.scrollWidth <= b.clientWidth }; });
  ok(g.first === 'Savoir-faire' && g.n > 38 && g.min >= 44 && g.inside && g.over, `fenêtre des icônes : famille utile en premier, touches assez grandes, rien ne dépasse (${JSON.stringify(g)})`);
  await shot(eden, 'icones', false);
  await eden.click('[data-fp-set="fer"]'); await eden.waitForTimeout(400);
  ok((await db(eden, 'cheyenne')).comp[0].ic === 'fer' && !await eden.locator('.fp-icons[open]').count(), 'icône choisie et enregistrée'); ok(Math.abs(await top() - y) < 3, 'pas de saut de page');
  await eden.click('[data-fp-ic="comp"]'); await eden.click('[data-fp-set=""]'); await eden.waitForTimeout(400); ok(!('ic' in (await db(eden, 'cheyenne')).comp[0]), 'icône retirée');
  await eden.click('[data-fp-ic="comp"]'); await eden.click('[data-fp-set="fer"]');
  await eden.click('[data-fp-ic="lieux"]'); ok((await eden.textContent('[data-fp-set=""]')).includes('Automatique'), 'lieu : icône automatique par défaut'); await eden.keyboard.press('Escape');
  await eden.click('[data-fp-ic="famille"]'); await eden.click('[data-fp-set="maison"]'); await eden.waitForTimeout(300); ok(await wide(eden), 'formulaire : pas de débordement'); await shot(eden, 'saisie');
  for (const [k, fam, ic] of [['aime', 'Qualités', 'joie'], ['aimepas', 'Défauts', 'colere']]) { await eden.click(`[data-fp-ic="${k}"]`); const t = await eden.textContent('.fp-icons h3'); await eden.click(`[data-fp-set="${ic}"]`); await eden.waitForTimeout(300); ok(t === fam && (await db(eden, 'cheyenne'))[k][0].ic === ic, `goûts (${k}) : icône choisie et enregistrée`); }
  ok(await wide(eden), 'goûts : pas de débordement');
  await click(eden, '[data-fp-done]'); await eden.waitForTimeout(300); await click(eden, '.fp-sheet summary'); await eden.waitForTimeout(200);
  ok(await eden.locator('.fp-people svg').count() === 6 && await eden.locator('.fp-stats.rows svg').count() === 2 && await wide(eden), 'icônes affichées sur la fiche');

  console.log('Reprise : fiche vide (Tamachag)');
  await edit(nono, 'tamachag'); await shot(nono, 'reprise-avant', false);
  let say = await imports(nono), d = await db(nono, 'tamachag'); console.log('   ', say);
  ok(d.epithet.startsWith('Protéger et servir') && d.epithet.endsWith('fier père.') && d.music.includes('youtube') && d.race === 'Xaela' && d.fonction === 'Khan Khurdan' && d.pv === '8' && d.destin === '0' && d.equip === 'Intermédiaire', 'textes repris');
  ok(d.stats.con.v === '+200' && d.stats.con.p === '2 + 2 pts' && d.stats.for.v === '+250' && d.comp.length === 5 && d.comp[0].n === 'Archer-cavalier' && d.comp[0].d === 'Spécialiste · 3 pts' && d.comp[0].v === '+300' && d.armes[2].d === 'Amateur · 2 pts', 'fiche de jeu reprise');
  ok(d.passions[0].ic === 'hache' && d.lieux.map(x => x.ic).join() === 'yourte,etal,temple' && d.amours[0].ic === 'coeur' && d.amities.map(x => x.ic).join() === 'meditation,lettre' && d.compagnons.map(x => x.ic).join() === 'rapace,cheval,ours' && d.comp.map(x => x.ic).join() === 'fer,parole,drapeau,livre,hachette' && d.armes.map(x => x.ic).join() === 'arc,lame,bouclier', 'icônes reprises');
  ok(d.bonus.length === 2 && d.bonus[1].d === "15 ans d'expérience (compétences)" && d.malus[1].v === '−300' && d.malus[1].n === 'Colérique' && d.malus.map(x => x.ic).join() === 'yourte,flamme,coeur' && !d.rumeurs && !d.apparence && !/À compléter/.test(JSON.stringify(d)), 'bonus et malus repris, « À compléter » ignorés');
  ok(d.portrait && d.gallery.length === 5 && !asked.some(x => /tamachag-[24]/.test(x)), 'portrait et galerie, sans les deux images de couple');
  const s0 = JSON.stringify({ ...d, updatedAt: 0 }); say = await imports(nono); ok(JSON.stringify({ ...await db(nono, 'tamachag'), updatedAt: 0 }) === s0 && say.startsWith('Aucune'), 'deuxième appui : rien ne change');
  ok(await wide(nono), 'pas de débordement'); await click(nono, '[data-fp-done]'); await nono.waitForTimeout(400); await click(nono, '.fp-sheet summary'); await nono.waitForTimeout(300); ok(await wide(nono), 'fiche : pas de débordement'); await shot(nono, 'tamachag');

  console.log('Rubriques récentes');
  const extra = await nono.evaluate(async () => { const h = await (await fetch(FP_RP_URL)).text(), D = new DOMParser().parseFromString(h, 'text/html'), F = D.querySelector('.fiche[data-char="tamachag"]');
    const vides = ['En froid', 'Aime', "N'aime pas", 'Inventaire'].filter(t => [...D.querySelectorAll('.fiche')].every(f => [...f.querySelectorAll('h3')].filter(x => x.textContent === t).length === 1)).length;
    const put = (t, li) => { [...F.querySelectorAll('h3')].find(x => x.textContent === t).parentElement.querySelector('ul').innerHTML = li; }, r0 = fpReadRP(h, 'tamachag');
    put('En froid', '<li><strong>Un rival</strong><small>Vieille querelle</small></li>'); put('Aime', `<li><strong>${FP_SVG.airag} Le lait fermenté</strong></li><li>Les nuits claires</li>`); put("N'aime pas", '<li><strong>Attendre</strong></li>'); put('Inventaire', '<li><strong>Potion</strong><small>× 2</small></li>');
    const r = fpReadRP(D.documentElement.outerHTML, 'tamachag'); return { vides, r0: [r0.froid, r0.aime, r0.aimepas, r0.inv].flat().length, r: JSON.stringify([r.froid, r.aime, r.aimepas, r.inv]) }; });
  ok(extra.vides === 4 && extra.r0 === 0, 'En froid, Aime, N\'aime pas et Inventaire présents sur les neuf Fiches RP ; vides, rien n\'est repris');
  ok(extra.r === JSON.stringify([[{ n: 'Un rival', d: 'Vieille querelle' }], [{ ic: 'airag', n: 'Le lait fermenté' }, { n: 'Les nuits claires' }], [{ n: 'Attendre' }], [{ n: 'Potion', q: '2' }]]), 'remplies : reprises dans Iloh');

  console.log('Reprise : fiche déjà commencée (Khokkutsai)');
  await edit(nono, 'khokkutsai'); say = await imports(nono); d = await db(nono, 'khokkutsai'); console.log('   ', say);
  ok(d.race === 'Xaela des steppes' && d.compagnons.length === 2 && d.compagnons[0].d === 'Mon oiseau' && d.amities.length === 2 && d.amities[1].n === 'Une amie à moi' && d.froid.length === 1, 'textes déjà écrits gardés');
  ok(d.compagnons[0].ic === 'balbuzard' && d.compagnons[1].ic === 'rapace' && d.amities[0].ic === 'fleches' && !d.amities[1].ic, 'icônes posées là où il en manquait, celles choisies gardées');
  ok(d.fonction === "Élite\nGuerrier\nAdministrateur de l'iloh" && d.amours[1].ic === 'brise' && d.famille[0].n === 'Bator Khurdan' && !d.epithet && d.pv === '10' && !d.destin && d.stats.con.v === '+200' && d.stats.for.v === '+300' && d.stats.agi.v === '+100' && d.resist[0].n === 'Physique' && d.resist[0].d === '(++)', 'rubriques vides remplies');
  ok(d.comp.map(x => x.ic).join() === 'percearmure,poing,javelot,plume' && d.armes.map(x => x.ic).join() === 'lance,baton,javelot' && d.malus.map(x => x.ic + ':' + x.n).join() === 'courageux:Élite Khurdan,gemme:Perfectionnisme abusif,coeur:Inkaraa' && d.inv.length === 9, 'fiche de jeu reprise, malus avec leurs icônes');
  await click(nono, '[data-fp-done]'); await nono.waitForTimeout(400); await nono.evaluate(() => { document.querySelector('.fp-sheet').open = true; }); await nono.waitForTimeout(200);
  ok(await nono.locator('.fp-mods.malus svg').count() === 3 && await wide(nono), 'malus affichés avec leurs icônes'); ok(await nono.locator('.fp-stats .fp-niv').textContent() === '(++)' && await nono.evaluate(() => { const n = document.querySelector('.fp-niv'), t = n.previousSibling, r = document.createRange(); r.selectNode(t); return Math.abs(r.getBoundingClientRect().bottom - n.getBoundingClientRect().bottom) < 8; }), 'résistance : niveau à côté du nom'); await shot(nono, 'khokkutsai');
  await edit(nono, 'ankhbayar'); await imports(nono); d = await db(nono, 'ankhbayar'); ok(d.armes.map(x => x.ic + x.v).join() === 'arc+300,arbalete+100' && d.malus.map(x => x.ic).join() === 'desordre,patte,couronne', 'fiche de jeu reprise (Ankhbayar)');
  await edit(nono, 'tengis'); await imports(nono); d = await db(nono, 'tengis'); ok(!d.portrait && !d.lieux && d.amities.length === 1, 'fiche RP presque vide (Tengis)');
  await edit(nono, 'davaajav'); down = true; say = await imports(nono); ok(/réessaie/.test(say) && !await db(nono, 'davaajav'), 'site injoignable : message clair, rien de changé');
  down = false; await imports(nono); d = await db(nono, 'davaajav'); ok(d.fonction === 'Archéologue indépendant\nExplorateur' && d.lieux.length === 4 && d.amities.length === 3, 'nouvel essai (Davaajav)');

  console.log('Mettre à jour ma fiche de jeu (Ankhbayar)');
  const patch = (id, o) => nono.evaluate(([i, o]) => { Object.assign(FICHES[i], o); Object.keys(o).forEach(k => fpTouch(i, k)); fpFlush(i); }, [id, o]), jeu = x => JSON.stringify([x.stats, x.comp, x.armes, x.resist, x.bonus, x.malus]);
  const maj = async () => { await click(nono, '[data-fp-maj]'); await nono.waitForFunction(() => document.querySelector('[data-fp-maj]:not([disabled])')); await nono.waitForTimeout(300); return nono.locator('.fp-maj[open]').count(); };
  await edit(nono, 'ankhbayar'); const neuf = await db(nono, 'ankhbayar');
  ok(!await maj() && (await nono.textContent('.fp-rp [role=status]')) === 'Ta fiche de jeu est déjà à jour.', 'juste reprise : déjà à jour, aucune fenêtre');
  await patch('ankhbayar', { pv: '5', race: 'À moi', stats: { ...neuf.stats, for: { v: '+200', p: '2 + 2 pts' }, agi: { v: '+500', p: '' } }, resist: [], armes: [{ n: 'Arc', v: '+500', ic: 'lame' }, neuf.armes[1]],
    comp: [...neuf.comp, { n: 'Cuisinier tout-terrain', d: 'Spécialiste · 3 pts', v: '+300' }], bonus: [{ v: '+1', d: neuf.bonus[0].d }] });
  await nono.waitForTimeout(300); const vieux = await db(nono, 'ankhbayar'), sacs = await nono.evaluate(() => JSON.stringify(INV));
  ok(await maj() === 1, 'fenêtre de confirmation'); const txt = (await nono.textContent('.fp-maj')).replace(/\s+/g, ' ');
  ok(/Force : \+200 · 2 \+ 2 pts/.test(txt) && /Force : \+250 · 2 \+ 3 pts/.test(txt) && /RetiréCuisinier tout-terrain/.test(txt) && /AjoutéSurvie · \(\+\) · \+100/.test(txt) && !/Pisteur|Arbalète|Constitution/.test(txt), 'changements montrés, et eux seuls');
  const box = await nono.evaluate(() => { const d = document.querySelector('.fp-maj'), r = d.getBoundingClientRect(), b = d.querySelector('.fp-ic-body'); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && b.scrollWidth <= b.clientWidth && [...d.querySelectorAll('button')].every(x => x.getBoundingClientRect().height >= 44); });
  ok(box, 'fenêtre : rien ne dépasse, touches assez grandes'); await shot(nono, 'maj-fenetre', false);
  await nono.click('.fp-maj-act [data-fp-nav]'); await nono.waitForTimeout(300); ok(JSON.stringify(await db(nono, 'ankhbayar')) === JSON.stringify(vieux), 'Annuler : rien ne change');
  await maj(); const y0 = await nono.evaluate(() => scrollY); await nono.click('[data-fp-ok]'); await nono.waitForTimeout(500); d = await db(nono, 'ankhbayar');
  ok(!await nono.locator('.fp-maj[open]').count() && jeu(d) === jeu(neuf) && d.stats.for.v === '+250' && d.stats.agi.v === '+250' && d.stats.agi.p === '3 + 2 pts', 'Remplacer : fiche de jeu identique à la Fiche RP');
  ok(d.pv === '5' && d.race === 'À moi' && JSON.stringify(d.inv) === JSON.stringify(vieux.inv) && await nono.evaluate(() => JSON.stringify(INV)) === sacs, 'PV, reste de la fiche et inventaire gardés');
  ok(await nono.evaluate(() => scrollY) === y0 && await wide(nono) && /mise à jour/.test(await nono.textContent('.fp-rp [role=status]')), 'pas de saut ni de débordement, message affiché'); await shot(nono, 'maj-apres', false); ok(!await maj(), 'deuxième appui : déjà à jour');
  await patch('ankhbayar', { comp: [] }); await maj(); await patch('ankhbayar', { malus: [] }); await nono.click('[data-fp-ok]'); await nono.waitForTimeout(300);
  ok(await nono.locator('.fp-maj[open]').count() === 1 && !(await db(nono, 'ankhbayar')).malus.length && /Malus/.test(await nono.textContent('.fp-maj')), 'fiche changée entre-temps : les changements sont remontrés'); await nono.click('[data-fp-ok]'); await nono.waitForTimeout(300); ok(jeu(await db(nono, 'ankhbayar')) === jeu(d), 'puis remplacés');
  await edit(nono, 'tamachag'); await patch('tamachag', { resist: [{ n: 'Mental', d: '(+)', v: '+100' }], malus: [] }); await maj(); ok(/tel quel ici : Résistances/.test(await nono.textContent('.fp-maj')), 'rubrique à compléter sur la Fiche RP : signalée'); await nono.click('[data-fp-ok]'); await nono.waitForTimeout(400);
  d = await db(nono, 'tamachag'); ok(d.resist[0]?.n === 'Mental' && d.malus.length === 3, 'et gardée dans Iloh');
  await edit(nono, 'tengis'); ok(!await maj() && /encore vide/.test(await nono.textContent('.fp-rp [role=status]')), 'Fiche RP sans fiche de jeu (Tengis) : rien à reprendre');
  down = true; ok(!await maj() && /réessaie/.test(await nono.textContent('.fp-rp [role=status]')), 'site injoignable : message clair'); down = false;
  await fiche(eden, 'tamachag'); await eden.waitForTimeout(500); ok((await eden.textContent('.fp')).includes('Khan Khurdan') && await eden.locator('.fp-portrait img:visible').count() === 1 && await eden.locator('[data-fp-rp], [data-fp-maj]').count() === 0, 'vue par une autre joueuse');
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
