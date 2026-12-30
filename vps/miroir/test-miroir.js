// Test du service de recopie avec deux Firestore simulés (aucun accès réseau) : node test-miroir.js
'use strict';
const Module = require('module');
const path = require('path');
let fails = 0;
const ok = (c, l) => { console.log((c ? '  ok  ' : '  ÉCHEC ') + l); if (!c) fails++; };

// ---------- Firestore simulé ----------
const DEL = Symbol('delete');
class FieldPath { constructor(...s) { this.s = s; } }
const FieldValue = { delete: () => DEL, serverTimestamp: () => 'TS' };
const stores = {}, listeners = {};
const getAt = (o, segs) => segs.reduce((a, k) => a == null ? undefined : a[k], o);
let broken = false, tried = 0;   // coupure simulée : toutes les écritures échouent
function fakeDb(name) {
  const st = stores[name] ||= {}, ls = listeners[name] ||= [];
  const fire = p => ls.filter(l => l.path === p).forEach(l => l.cb(snap(p)));
  const snap = p => ({ id: p.split('/').pop(), exists: p in st, data: () => st[p] ? JSON.parse(JSON.stringify(st[p])) : undefined });
  const doc = p => ({
    path: p, id: p.split('/').pop(),
    get: async () => snap(p),
    set: async (data, opt) => {
      if (broken) { tried++; const e = new Error('14 UNAVAILABLE'); e.code = 14; throw e; }
      if (opt?.mergeFields) {
        const d = st[p] ||= {};
        for (const fp of opt.mergeFields) {
          const v = getAt(data, fp.s); let o = d;
          fp.s.slice(0, -1).forEach(k => { o = (o[k] && typeof o[k] === 'object') ? o[k] : (o[k] = {}); });
          if (v === DEL || v === undefined) delete o[fp.s.at(-1)]; else o[fp.s.at(-1)] = JSON.parse(JSON.stringify(v));
        }
      } else st[p] = JSON.parse(JSON.stringify(data));
      fire(p);
    },
    _put: async data => { st[p] = JSON.parse(JSON.stringify(data)); fire(p); },   // écrit par une appli, pas par le service
    create: async data => { if (p in st) { const e = new Error('6 ALREADY_EXISTS: document exists'); e.code = 6; throw e; } st[p] = JSON.parse(JSON.stringify(data)); fire(p); },
    delete: async () => { delete st[p]; fire(p); },
    onSnapshot: cb => { const l = { path: p, cb }; ls.push(l); setTimeout(() => cb(snap(p)), 0); return () => { ls.splice(ls.indexOf(l), 1); }; },
  });
  return { doc, collection: p => ({ listDocuments: async () => Object.keys(st).filter(k => k.startsWith(p + '/') && k.split('/').length === p.split('/').length + 1).map(doc) }),
    _store: st, _doc: doc };
}
const fakeAdmin = { credential: { cert: k => k }, initializeApp: (opts, name) => ({ firestore: () => fakeDb(name) }) };
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'firebase-admin') return fakeAdmin;
  if (req === 'firebase-admin/firestore') return { FieldPath, FieldValue };
  if (/(journal-rp|khurdans)\.json$/.test(req)) return { project_id: req.includes('journal-rp') ? 'journal-rp' : 'khurdans-afc03' };
  return origLoad.call(this, req, ...rest);
};
process.env.RETRY_MS = '150,150,150,150,150,150';
process.env.SRC_KEY = '/x/journal-rp.json'; process.env.DST_KEY = '/x/khurdans.json';

// ---------- Données de Journée RP ----------
process.env.TZ = 'Europe/Paris';
const pad = n => String(n).padStart(2, '0');
const rp = new Date(Date.now() - 5 * 3600e3), ym = `${rp.getFullYear()}-${pad(rp.getMonth() + 1)}`, day = String(rp.getDate());
const iso = `${ym}-${pad(rp.getDate())}`;
const S = stores['journee-rp'] = {
  [`days/tamachag/months/2026-03`]: { '4': { mood: 'Ancien', checked: { $set: ['Travail du bois', 'Sexe avec Taiga'] }, night: { hot: true, with: 'taiga' }, intime: 'secret' } },
  [`days/tamachag/months/${ym}`]: { [day]: { mood: 'Aujourd\'hui', done: true, night: { hot: true, with: 'taiga' },
    checked: { $set: ['Course de chevaux', 'Sexe avec Taiga', 'Instant coquin'] }, specials: { $set: ['Instant coquin'] }, slots: { 'Instant coquin': ['soir'] },
    withActs: { 'Course de chevaux': ['shiruun', 'taiga', 'buyan', 'eoor'], 'Sexe avec Taiga': ['taiga'], 'Instant coquin': ['buyan', 'taiga'] } } },
  [`days/tengis/months/2026-03`]: { '4': { mood: 'Seul', night: { hot: true, with: 'Une passante' } } },
  [`days/eoor/months/2026-03`]: { '4': { mood: 'Hors groupe' } },
  [`shared/day-${iso}`]: { nights: { tamachag: { hot: true, with: 'taiga' }, taiga: { hot: true, with: 'tamachag' }, eoor: { hot: true, with: 'yasmeen' } },
    protect: { tamachag: true }, shell: { taiga: true }, rp: { tamachag: 'eoor' }, calm: {} },
  'shared/global': { privActs: { $set: ['Instant coquin'] }, lovers: { tamachag: ['ogloo', 'Une voyageuse'], viggo: ['Jais'] }, protect: { tamachag: true, viggo: false },
    alerts: { ankhbayar: 'En exil temporaire', khopses: 'Malade' }, milestones: { tamachag: [{ key: '2026-1-1', type: 'Mariage', with: 'taiga' }] } },
  'characters/tamachag': { player: 'corentin', addedActs: ['Pêche', 'Sexe avec Taiga', 'Instant coquin'] },
  'today/tamachag': { mood: 'ok', activities: ['Pêche', 'Sexe avec Taiga', 'Instant coquin'], place: 'Khurdan Iloh' },
  // Nuit chaude de Davaajav (invité, hors couple) avec Taiga, passée et du jour
  [`days/davaajav/months/2026-03`]: { '5': { mood: 'Nuit agitée', done: true, checked: { $set: ['Travail du bois', 'Sexe avec Taiga'] }, slots: { 'Sexe avec Taiga': ['nuit'] },
    night: { hot: true, with: 'taiga' }, nightNotes: { 'Nuit chaude': 'Sous la yourte des invités' }, intime: 'détails', intimeWith: { $set: ['taiga'] } } },
  [`days/taiga/months/2026-03`]: { '5': { mood: 'Rêveuse', done: true, checked: { $set: ['Sexe avec Davaajav'] }, night: { hot: true, with: 'davaajav' }, nightNotes: { 'Nuit chaude': 'Avec Davaajav' } } },
  [`days/davaajav/months/${ym}`]: { [day]: { mood: 'Invité comblé', done: true, checked: { $set: ['Sexe avec Taiga'] }, night: { hot: true, with: 'taiga' } } },
  // Capture du jour de Tamachag (document à côté des mois)
  [`days/tamachag/months/${iso}~shot`]: { img: 'data:image/jpeg;base64,QUJD', at: 5 },
};
S[`shared/day-${iso}`].nights.davaajav = { hot: true, with: 'taiga' };
// Compléments acceptés dans Iloh (écrits par l'appli Iloh)
stores['iloh-khurdan'] = { [`extras/tamachag/months/${ym}`]: { [day]: { added: ['Chasse en groupe', 'Sexe avec Taiga'], withActs: { 'Travail du bois': ['buyan', 'taiga'], 'Sexe avec Taiga': ['taiga'] } } },
  'extras/buyan/months/2026-03': { '4': { added: ['Pêche'] } } };
const before = JSON.stringify(Object.fromEntries(Object.entries(S).filter(([k]) => !k.startsWith('iloh/'))));

// ---------- 1. Recopie complète ----------
process.argv.push('--tout');
const realExit = process.exit;
process.exit = code => {
  process.exit = realExit;
  const D = stores['iloh-khurdan'];
  console.log('Recopie complète (code ' + code + ')');
  ok(JSON.stringify(Object.fromEntries(Object.entries(S).filter(([k]) => !k.startsWith('iloh/')))) === before, 'Journée RP : journées, fiches et réglages jamais modifiés');
  ok(D[`days/tamachag/months/${iso}~shot`]?.img === 'data:image/jpeg;base64,QUJD' && !Object.keys(D).some(k => /~shot/.test(k) && k !== `days/tamachag/months/${iso}~shot`), 'capture du jour recopiée telle quelle (pas traitée comme un mois)');
  ok(Object.keys(S).filter(k => k.startsWith('iloh/')).sort().join() === `iloh/_noms/months/liste,iloh/tamachag/months/${ym}`, 'retour : seulement iloh/…, seulement pour les personnages recopiés (et la liste des noms)');
  const noms = S['iloh/_noms/months/liste']?.chars || {};
  ok(noms.shiruun?.name === 'Shiruun' && noms.buyan?.name === 'Buyan' && !noms.tamachag && !noms.taiga && Object.keys(noms).length === 13 && noms.sheyen?.name === 'Sheyen' && noms.qaikagan?.name === 'Qaikagan' && noms.uranchimeg?.name === 'Uranchimeg', 'noms des 13 personnages propres à Iloh déposés dans Journée RP (dont Sheyen, Qaikagan et Uranchimeg)');
  const N = Object.entries(D).filter(([k]) => k.startsWith('news/'));
  ok(N.length === 2 && D[`news/with:${rp.getFullYear()}-${rp.getMonth() + 1}-${rp.getDate()}:tamachag:shiruun:Course de chevaux`]?.to === 'jynette', 'nouvelle dans Iloh pour Shiruun (joueuse : Jynette)');
  ok(N.some(([, n]) => n.charId === 'buyan' && n.to === 'eden' && n.text === 'Tamachag a noté « Course de chevaux » avec Buyan.'), 'nouvelle pour Buyan : « Tamachag a noté « Course de chevaux » avec Buyan. »');
  ok(!N.some(([, n]) => n.charId === 'taiga' || n.charId === 'eoor' || /Sexe/.test(n.text)), 'pas de nouvelle pour Taiga (déjà prévenue dans Journée RP), Eoor ni l\'intime');
  ok(JSON.stringify(D[`days/tamachag/months/${ym}`]?.[day]?.withActs) === '{"Course de chevaux":["shiruun","taiga","buyan"]}', 'activité commune recopiée sans Eoor');
  ok(!JSON.stringify(D).includes('Instant coquin'), 'activité marquée intime dans Journée RP : jamais recopiée (journée, fiche, encart, nouvelles)');
  ok(!JSON.stringify(D['shared/global'] || {}).includes('privActs'), 'la liste des activités intimes n\'est pas recopiée');
  ok(JSON.stringify(S[`iloh/tamachag/months/${ym}`]) === JSON.stringify({ [day]: { added: ['Chasse en groupe'], with: { 'Travail du bois': ['Buyan', 'taiga'] } } }), 'retour : activités communes, sans rien d\'intime');
  ok(D['days/tamachag/months/2026-03']?.['4']?.mood === 'Ancien', 'journée passée recopiée');
  ok(!JSON.stringify(D['days/tamachag/months/2026-03']).match(/intime|night|Sexe avec/), 'journée recopiée sans rien d\'intime');
  ok(D['couples/taiga-tamachag/months/2026-03']?.['4']?.nights?.tamachag?.hot === true, 'nuit chaude passée dans l\'espace du couple');
  ok(!Object.keys(D).some(k => k.includes('eoor')), 'personnage hors groupe (Eoor) jamais recopié');
  ok(!JSON.stringify(D).includes('Une passante'), 'nuit chaude d\'un personnage hors couple (Tengis) non reprise');
  ok(D[`couples/taiga-tamachag/months/${ym}`]?.[day]?.nights?.taiga?.hot === true, 'nuit du jour (Taiga) prise dans shared/day');
  ok(D[`couples/taiga-tamachag/months/${ym}`]?.[day]?.protect?.tamachag === true && D[`couples/taiga-tamachag/months/${ym}`]?.[day]?.shell?.taiga === true, 'protection et coquillage du jour dans l\'espace du couple');
  ok(!JSON.stringify(D[`shared/day-${iso}`] || {}).match(/hot|protect|shell/), 'rien d\'intime dans la journée partagée');
  ok(D[`shared/day-${iso}`]?.rp?.tamachag === 'Eoor', 'journée jouée en RP recopiée (partenaire hors groupe → nom)');
  ok(JSON.stringify(D['couples/taiga-tamachag/state/main']?.lovers?.tamachag) === '["Une voyageuse"]', 'amants : PNJ seulement, dans l\'espace du couple');
  ok(D['couples/taiga-tamachag/state/main']?.protect?.tamachag === true && !('viggo' in (D['couples/taiga-tamachag/state/main']?.protect || {})), 'protection retenue : couple seulement');
  ok(D['shared/global']?.alerts?.ankhbayar === 'En exil temporaire' && !('khopses' in (D['shared/global']?.alerts || {})), 'alertes : personnages recopiés seulement');
  ok(!JSON.stringify(D['shared/global'] || {}).match(/lovers|"protect"/), 'ni amants ni protection dans les réglages partagés');
  ok(D['characters/tamachag']?.addedActs?.length === 1 && !('player' in D['characters/tamachag']), 'fiche recopiée, sans activité intime ni joueur de Journée RP');
  ok(D['today/tamachag']?.activities?.length === 1, 'encart public sans activité intime');
  ok(Object.keys(D).every(k => /^(days|couples|shared|characters|today|extras|news)\//.test(k)), 'écriture seulement dans les collections prévues');
  const dv = JSON.stringify(D['days/davaajav/months/2026-03'] || {}) + JSON.stringify(D[`days/davaajav/months/${ym}`] || {});
  ok(D['days/davaajav/months/2026-03']?.['5']?.mood === 'Nuit agitée' && !/"night"|intime|Sexe avec|Nuit chaude|Sous la yourte/.test(dv), 'Davaajav : fiche recopiée sans sa nuit chaude avec Taiga');
  ok(!Object.keys(D).some(k => k.startsWith('couples/') && k.includes('davaajav')), 'Davaajav (hors couple) : aucun espace de couple créé');
  ok(D['couples/taiga-tamachag/months/2026-03']?.['5']?.nights?.taiga?.with === 'davaajav' && !JSON.stringify(D['days/taiga/months/2026-03']).match(/"night"|Sexe avec|Nuit chaude|Davaajav/),
    'Taiga : nuit avec Davaajav seulement dans l\'espace du couple Taiga-Tamachag');
  ok(!JSON.stringify(D[`shared/day-${iso}`] || {}).includes('davaajav'), 'rien de la nuit de Davaajav dans la journée partagée');
  // Un champ écrit par un joueur d'Iloh ne doit pas être écrasé
  D[`shared/day-${iso}`].rp.buyan = 'cheyenne';
  live(D);
};
require('./miroir.js');

// ---------- 2. Écoute en direct ----------
async function live(D) {
  console.log('Écoute en direct');
  process.argv.pop();
  delete require.cache[require.resolve('./miroir.js')];
  const src = fakeDb('journee-rp');
  global.D_doc = fakeDb('iloh-khurdan')._doc;
  require('./miroir.js');
  await new Promise(r => setTimeout(r, 50));
  await src._doc(`days/tamachag/months/${ym}`).set({ [day]: { mood: 'Changé', done: true, intime: 'non' } });
  await new Promise(r => setTimeout(r, 50));
  ok(D[`days/tamachag/months/${ym}`]?.[day]?.mood === 'Changé' && !D[`days/tamachag/months/${ym}`][day].intime, 'modification de la journée recopiée aussitôt');
  ok(!Object.keys(D).some(k => k.startsWith('news/')), 'activité commune retirée : nouvelles retirées dans Iloh');
  D['news/with:2026-1-1:x:y:z'] = { from: 'jynette', key: 'with:2026-1-1:x:y:z' };
  ok(D[`couples/taiga-tamachag/months/${ym}`]?.[day]?.nights?.tamachag?.hot === true, 'nuit du jour gardée (shared/day fait foi pour aujourd\'hui)');
  const g = JSON.parse(JSON.stringify(S['shared/global'])); g.alerts.ankhbayar = null;
  await src._doc('shared/global').set(g);
  await new Promise(r => setTimeout(r, 50));
  ok(!D['shared/global']?.alerts?.ankhbayar, 'alerte retirée dans Journée RP → retirée dans Iloh');
  const dd = JSON.parse(JSON.stringify(S[`shared/day-${iso}`])); dd.nights = {};
  await src._doc(`shared/day-${iso}`).set(dd);
  await new Promise(r => setTimeout(r, 50));
  ok(!D[`couples/taiga-tamachag/months/${ym}`]?.[day]?.nights?.tamachag, 'nuit chaude décochée → retirée dans Iloh');
  ok(D[`shared/day-${iso}`]?.rp?.buyan === 'cheyenne', 'données des joueurs d\'Iloh intactes');
  // Activité masquée ce jour-là, puis toujours masquée (réglage dans shared/global)
  await src._doc(`days/tamachag/months/${ym}`).set({ [day]: { mood: 'Changé', done: true, checked: { $set: ['Pêche', 'Travail du bois'] }, hideIloh: { $set: ['Pêche'] } } });
  await new Promise(r => setTimeout(r, 50));
  ok(JSON.stringify(D[`days/tamachag/months/${ym}`]?.[day]?.checked) === '{"$set":["Travail du bois"]}', 'activité masquée ce jour-là absente d\'Iloh');
  const g2 = JSON.parse(JSON.stringify(S['shared/global'])); g2.hideIloh = { tamachag: { $set: ['Travail du bois'] } };
  await src._doc('shared/global').set(g2);
  await new Promise(r => setTimeout(r, 200));
  ok(JSON.stringify(D[`days/tamachag/months/${ym}`]?.[day]?.checked) === '{"$set":[]}', 'activité toujours masquée : retirée aussitôt');
  ok(!JSON.stringify(D['days/tamachag/months/2026-03'] || {}).includes('Travail du bois'), 'et retirée de l\'historique déjà recopié');
  ok(!JSON.stringify(D['shared/global']).includes('hideIloh'), 'le réglage lui-même n\'est pas recopié');
  // Retour en direct : complément retiré dans Iloh → retiré dans Journée RP
  await D_doc(`extras/tamachag/months/${ym}`).set({ [day]: { added: [], withActs: {} } });
  await new Promise(r => setTimeout(r, 100));
  ok(!(`iloh/tamachag/months/${ym}` in S), 'complément retiré dans Iloh : retiré aussi dans Journée RP');
  await D_doc(`extras/tamachag/months/${ym}`).set({ [day]: { withActs: { 'Pêche': ['shiruun'] } } });
  await new Promise(r => setTimeout(r, 100));
  ok(JSON.stringify(S[`iloh/tamachag/months/${ym}`]?.[day]?.with) === '{"Pêche":["Shiruun"]}', 'nouveau complément dans Iloh : aussitôt dans Journée RP');
  ok(D['news/with:2026-1-1:x:y:z']?.from === 'jynette', 'nouvelles écrites par les joueurs d\'Iloh jamais touchées');
  { const T2 = require('./transform'), o = T2.publicEntry({ checked: { $set: ['Chasse solo', 'Chasse en groupe'] }, hideIloh: { $set: ['Chasse en groupe'] },
      huntRes: { 'Chasse solo': { catches: [{ name: 'Lapin', qty: 1 }], bird: { name: 'Aigle royal', catches: [] } }, 'Chasse en groupe': { catches: [] } } });
    ok(o.huntRes?.['Chasse solo']?.bird?.name === 'Aigle royal' && !o.huntRes['Chasse en groupe'], 'tirages de chasse figés recopiés (sauf activité masquée)'); }
  // Naadam : heure de la première saisie du jour (seulement quand elle est vue en direct)
  ok(!D[`shared/selle-${ym}`]?.[day]?.tamachag, 'journée déjà remplie au démarrage du service : pas d\'heure inventée');
  const t0 = Date.now();
  await src._doc(`days/khokkutsai/months/${ym}`).set({ [day]: { mood: 'Au fourneau' } });
  await new Promise(r => setTimeout(r, 80));
  const h = D[`shared/selle-${ym}`]?.[day]?.khokkutsai;
  ok(h >= t0 && h <= Date.now(), 'journée remplie dans Journée RP : heure notée pour le Naadam');
  await src._doc(`days/khokkutsai/months/${ym}`).set({ [day]: { mood: 'Au fourneau, encore' } });
  await new Promise(r => setTimeout(r, 80));
  ok(D[`shared/selle-${ym}`]?.[day]?.khokkutsai === h, 'retouche : l\'heure ne bouge pas');
  await src._doc(`days/inkaraa/months/${ym}`).set({ [day]: { checked: { $set: [] } } });
  await new Promise(r => setTimeout(r, 80));
  ok(!D[`shared/selle-${ym}`]?.[day]?.inkaraa, 'journée encore vide : rien de noté');
  // Coupure pendant un envoi : refait tout seul, sans attendre une nouvelle modification
  const wait = ms => new Promise(r => setTimeout(r, ms)), err = console.error; console.error = () => {};
  broken = true;
  await src._doc(`days/khokkutsai/months/${ym}`)._put({ [day]: { mood: 'Écrit pendant la coupure' } });
  await D_doc(`extras/tamachag/months/${ym}`)._put({ [day]: { withActs: { 'Pêche': ['buyan'] } } });
  await wait(60);
  ok(tried >= 2 && D[`days/khokkutsai/months/${ym}`]?.[day]?.mood !== 'Écrit pendant la coupure', 'coupure : l\'envoi échoue');
  broken = false; await wait(400);
  ok(D[`days/khokkutsai/months/${ym}`]?.[day]?.mood === 'Écrit pendant la coupure', 'retour du réseau : recopié sans nouvelle modification');
  ok(JSON.stringify(S[`iloh/tamachag/months/${ym}`]?.[day]?.with) === '{"Pêche":["Buyan"]}', 'retour vers Journée RP refait aussi');
  // Deux versions pendant la coupure : seule la dernière part
  broken = true;
  await src._doc(`days/khokkutsai/months/${ym}`)._put({ [day]: { mood: 'Ancienne' } }); await wait(40);
  await src._doc(`days/khokkutsai/months/${ym}`)._put({ [day]: { mood: 'Dernière' } }); await wait(40);
  broken = false; await wait(400);
  ok(D[`days/khokkutsai/months/${ym}`]?.[day]?.mood === 'Dernière', 'plusieurs versions pendant la coupure : la dernière gagne');
  // Activité rendue « toujours masquée » pendant une coupure : retirée dès le retour du réseau
  await src._doc(`days/khokkutsai/months/${ym}`).set({ [day]: { mood: 'Dernière', checked: { $set: ['Cuisine secrète'] } } }); await wait(40);
  ok(JSON.stringify(D[`days/khokkutsai/months/${ym}`][day]).includes('Cuisine secrète'), 'activité visible avant le réglage');
  broken = true;
  await src._doc('shared/global')._put({ ...S['shared/global'], hideIloh: { khokkutsai: { $set: ['Cuisine secrète'] } } }); await wait(40);
  broken = false; await wait(500);
  ok(!JSON.stringify(D[`days/khokkutsai/months/${ym}`][day]).includes('Cuisine secrète'), 'activité masquée pendant une coupure : retirée au nouvel essai');
  console.error = err;
  console.log(fails ? `${fails} échec(s)` : 'Tout est bon.');
  process.exit(fails ? 1 : 0);
}
