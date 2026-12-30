// Fiches de personnage déjà remplies (format d'avant les icônes au choix) : ouvrir, relire, passer en saisie et modifier une
// seule rubrique avec la version actuelle ne doit rien changer d'autre dans la base.
// Usage : python3 -m http.server 8765 (à la racine du dépôt), puis node dev/tests/fiches-gardees.js [largeur]
// ADRESSE=http://… : autre version à vérifier. FICHES=fichier.json : fiches supplémentaires { "days/…/months/fiche": {…} }.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const MOCK = path.join(__dirname, 'mockfb'), W = +(process.argv[2] || 420), URL0 = process.env.ADRESSE || 'http://localhost:8765/';
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) process.exitCode = 1; };
const IMG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
const pleine = n => ({ epithet: `Accroche de ${n}`, music: 'https://youtu.be/abc', race: 'Xaela', born: '1994-04-12', age: '', origine: 'Steppe', fonction: 'Chasse\nTissage', apparence: `Grande.\n\nCicatrice de ${n}.`, caractere: 'Calme', portrait: 'p1', gallery: [{ k: 'g1', alt: 'Au lac' }, { k: 'g2', alt: '' }],
  passions: [{ n: 'Tissage', d: 'Le soir' }], lieux: [{ n: 'Khurdan Iloh' }, { n: 'Un lac', d: 'Seule' }], rumeurs: [{ d: 'On dit que…' }], aime: [{ n: 'La brume' }], aimepas: [{ n: 'Le bruit' }], amours: [{ ic: 'coeur', n: 'Quelqu\'un' }, { ic: 'brise', n: 'Un ancien', d: 'Passé' }],
  famille: [{ n: 'Sa mère', d: 'Tisseuse' }], amities: [{ n: 'Un ami' }], pro: [{ n: 'Un client' }], froid: [{ n: 'Un rival', d: 'Dispute' }], compagnons: [{ ic: 'patte', n: 'Chien' }, { ic: 'cheval', n: 'Jument' }, { ic: 'rapace', n: 'Faucon' }],
  pv: '7', destin: '2', equip: 'Léger', stats: { con: { v: '+100', p: '2 pts' }, cha: { v: '-50' } }, comp: [{ n: 'Pistage', d: 'Amateur', v: '+300' }], armes: [{ ic: 'autre', n: 'Fouet', v: '+100' }, { ic: 'arc', n: 'Arc', v: '+300' }, { ic: 'lame', n: 'Dague' }, { ic: 'bouclier', n: 'Targe' }],
  inv: [{ n: 'Potion', q: '3' }], bonus: [{ v: '+1', d: 'Endurante' }], malus: [{ v: '−300', n: 'Têtue', d: 'Ne cède jamais' }], updatedAt: 1798400000000 });
const QUI = { jynette: ['taiga', 'shiruun'], eden: ['cheyenne', 'taivan'], lou: ['altan', 'uranchimeg'], idriss: ['boroo', 'reaksa'] };
(async () => {
  const seed = Object.fromEntries(['nono', ...Object.keys(QUI)].map(p => [`access/${p}@test.fr`, { player: p, role: p === 'nono' ? 'admin' : 'joueur' }]));
  for (const id of Object.values(QUI).flat()) { seed[`days/${id}/months/fiche`] = pleine(id); for (const k of ['p1', 'g1', 'g2']) seed[`days/${id}/months/fiche~${k}`] = { img: IMG, at: 1 }; }
  // Fiches à moitié remplies : âge en texte, naissance sans âge, une seule rubrique.
  seed['days/taivan/months/fiche'] = { age: 'Environ 55 ans', fonction: 'Forgeron', updatedAt: 1 }; seed['days/reaksa/months/fiche'] = { born: '2001-12-31', amours: [{ n: 'Sans icône' }], armes: [{ n: 'Lance' }], updatedAt: 1 }; seed['days/uranchimeg/months/fiche'] = { froid: [{ n: 'Une voisine' }], updatedAt: 1 };
  if (process.env.FICHES) Object.assign(seed, JSON.parse(fs.readFileSync(process.env.FICHES)));
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: 900 } }), errs = [];
  await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ body: fs.readFileSync(path.join(MOCK, r.request().url().split('/').pop())), contentType: 'application/javascript' }));
  await ctx.route('**fonts.googleapis.com**', r => r.fulfill({ body: '', contentType: 'text/css' })); await ctx.route('**fonts.gstatic.com**', r => r.fulfill({ body: '' }));
  // Une case vide et une case absente disent la même chose : passer dans un champ vide ajoute seulement une valeur vide.
  const vide = v => v === '' || v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length;
  const tri = v => v && typeof v === 'object' ? Array.isArray(v) ? v.map(tri) : Object.fromEntries(Object.keys(v).sort().map(k => [k, tri(v[k])]).filter(([, x]) => !vide(x))) : v;
  const lire = async (p, dates) => { const d = await p.evaluate(() => (fpFlushAll(), JSON.parse(localStorage.getItem('mockdb')))); return Object.fromEntries(Object.entries(d).filter(([k]) => /months\/fiche/.test(k)).map(([k, v]) => { v = { ...v }; if (!dates) delete v.updatedAt; return [k, tri(v)]; }).sort()); };
  const diff = (a, c) => [...new Set([...Object.keys(a), ...Object.keys(c)])].flatMap(k => [...new Set([...Object.keys(a[k] || {}), ...Object.keys(c[k] || {})])].filter(x => JSON.stringify(a[k]?.[x]) !== JSON.stringify(c[k]?.[x])).map(x => k.split('/')[1] + '.' + x));
  const open = async (name, first) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('dialog', d => { errs.push('alerte: ' + d.message()); d.dismiss(); });
    await p.addInitScript(([n, s]) => { window.name = n; window.MOCK_EMAIL = n + '@test.fr'; if (s && !localStorage.getItem('mockdb')) localStorage.setItem('mockdb', JSON.stringify(s)); }, [name, first ? seed : null]);
    await p.goto(URL0); await p.waitForTimeout(400); if (await p.isVisible('#login-btn')) await p.click('#login-btn');
    await p.waitForTimeout(1200); await p.waitForFunction(() => !document.getElementById('mirror-update'), null, { timeout: 60000 }); await p.waitForTimeout(300); return p; };
  const fiche = async (p, id) => { await p.evaluate(x => { fpEdit.clear(); go(x); }, id); await p.waitForTimeout(100); await p.evaluate(() => document.querySelector('.tabs [data-view="fiche"]').click()); await p.waitForTimeout(400); };
  const nono = await open('nono', true), depart = await lire(nono, true), ids = Object.keys(depart).filter(k => k.endsWith('/fiche')).map(k => k.split('/')[1]);
  const vu = [];   // le bonus des compétences et des armes est recalculé (REGLE) : l'ancien chiffre n'est plus affiché, mais reste dans la base
  for (const id of ids) { await fiche(nono, id); const t = (await nono.textContent('.fp')).replace(/\s+/g, ' '), d = depart[`days/${id}/months/fiche`];
    for (const [k, v] of Object.entries(d)) for (const x of Array.isArray(v) ? v.flatMap(r => k === 'gallery' || k === 'inv' ? [] : [r.n, r.d, ['comp', 'armes'].includes(k) ? '' : r.v]) : typeof v === 'string' && !['music', 'portrait', 'born'].includes(k) ? [v] : []) if (x && !t.includes(x.replace(/\s+/g, ' ').replace(/^[«\s]+|[»\s]+$/g, ''))) vu.push(id + '.' + k + ' : ' + x);
    if (d.inv) { await nono.evaluate(x => invOpen(x), id); const s = await nono.textContent('.inv-win'); for (const r of d.inv) if (!s.includes(r.n) || !s.includes('× ' + r.q)) vu.push(id + '.inv : ' + r.n); await nono.evaluate(() => invBox.close()); } }
  ok(!vu.length, `${ids.length} fiches lues par un autre joueur : tout ce qui était saisi est affiché ${vu.join(' ; ')}`);
  let dd = diff(depart, await lire(nono, true)); ok(!dd.length, `lecture : rien de changé dans la base, images comprises ${dd}`);
  for (const [j, L] of Object.entries(QUI)) for (const id of L) { const p = await open(j); const avant = await lire(p, true);
    await fiche(p, id); await p.evaluate(() => document.querySelector('[data-fp-edit]').click()); await p.waitForTimeout(150);
    await p.evaluate(() => document.querySelectorAll('.fp-form details').forEach(d => { d.open = true; })); await p.waitForTimeout(150);
    await p.evaluate(() => document.querySelector('[data-fp-done]').click()); await p.waitForTimeout(900);
    const a = diff(avant, await lire(p, true));
    await p.evaluate(() => document.querySelector('[data-fp-edit]').click()); await p.waitForTimeout(150);
    // Passer dans chaque champ sans rien y changer : tout est renvoyé à la base, à l'identique.
    await p.evaluate(() => document.querySelectorAll('.fp-form input:not([type=file]), .fp-form textarea, .fp-form select:not([data-fp-c="ic"])').forEach(x => { x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); })); await p.waitForTimeout(1000);
    const s0 = Object.fromEntries(Object.entries(avant).map(([k, v]) => { v = { ...v }; delete v.updatedAt; return [k, v]; })), l1 = await lire(p), F = `days/${id}/months/fiche`;
    // Naissance jamais saisie : passer dans le champ peut noter l'anniversaire déjà connu de l'appli (« -MM-JJ »). C'est un ajout, rien n'est perdu.
    if (!('born' in s0[F]) && /^-\d\d-\d\d$/.test(l1[F].born || '')) s0[F] = { ...s0[F], born: l1[F].born };
    const c = diff(s0, l1);
    await p.fill('#fp-origine', 'Nouvelle origine'); await p.waitForTimeout(3300); const e = diff(s0, await lire(p));
    ok(!a.length && !c.length && e.join() === id + '.origine', `${id} (${j}) : ouverte, relue, enregistrée à l'identique, puis une seule rubrique modifiée ${[...a, ...c]}`);
    await p.close(); }
  ok(Object.keys(await lire(nono)).length === Object.keys(depart).length, 'aucune fiche ni image supprimée');
  console.log('erreurs :', errs.length ? errs : 'aucune'); if (errs.length) process.exitCode = 1;
  await b.close();
})();
