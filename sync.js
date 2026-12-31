// Iloh Khurdan — connexion Google et synchronisation avec Firestore.
// app.js (chargé avant) expose window.RP_APP ; ce module charge les données, lance l'appli,
// enregistre les changements et applique ceux des autres joueurs en direct.
import { firebaseConfig, FIREBASE_SDK } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut }
  from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js';
import { initializeFirestore, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot,
  FieldPath, deleteField, serverTimestamp, runTransaction } from 'https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js';

void FIREBASE_SDK;
const sha256 = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const A = window.RP_APP;
const $ = id => document.getElementById(id);
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = initializeFirestore(fb, { ignoreUndefinedProperties: true });

const J = v => JSON.stringify(v ?? null);
// Texte stable d'une valeur (clés triées) : même résultat d'un lancement à l'autre.
const stableJ = v => JSON.stringify(v ?? null, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);
const clone = v => v === undefined ? undefined : JSON.parse(J(v));
const isMap = v => v && typeof v === 'object' && !Array.isArray(v) && !Array.isArray(v.$set) && typeof v.$date !== 'string';
const ymOf = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`;
const prevYm = ym => { const [y, m] = ym.split('-').map(Number); return m === 1 ? ymOf(y - 1, 11) : ymOf(y, m - 2); };
const rpIso = () => { const d = new Date(Date.now() - 5 * 3600e3); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const gRef = doc(db, 'shared', 'global');
const dRef = doc(db, 'shared', 'day-' + A.iso);
const monthRef = (id, ym) => doc(db, 'days', id, 'months', ym);
// Compléments Iloh des fiches recopiées de Journée RP (personnages présents, activités communes) : à part, jamais écrasés.
const extrasRef = (id, ym) => doc(db, 'extras', id, 'months', ym);
const EXTRA = {}, RAWM = {};   // mois en cours : compléments et mois bruts (tels que recopiés) des fiches recopiées
const mergedMonth = (id, raw, ex) => { const out = { ...(raw || {}) }; Object.entries(ex || {}).forEach(([d, x]) => { out[d] = A.mergeExtra(id, raw?.[d], x); }); return out; };
const ficheRef = (id, k) => doc(db, 'days', id, 'months', k ? 'fiche~' + k : 'fiche');
const fichesOn = new Set(), FSEEN = {};   // fiches suivies ; dernière version connue de chacune
const shotRef = id => doc(db, 'days', id, 'months', A.iso + '~shot'), shotsOn = {};
const charRef = id => doc(db, 'characters', id);
const todayRef = id => doc(db, 'today', id);
// Espace privé d'un couple : couples/{couple}, puis months/{AAAA-MM} (un champ par jour) et state/main.
const coupleRef = cid => doc(db, 'couples', cid);
const coupleMonthRef = (cid, ym) => doc(db, 'couples', cid, 'months', ym);
const coupleStateRef = cid => doc(db, 'couples', cid, 'state', 'main');
// Notifications push : clé publique VAPID du service du VPS (la clé privée reste sur le VPS).
// Clé propre à Iloh Khurdan (~/secrets/iloh-vapid.json sur le VPS, service iloh-notifs).
const VAPID_PUBLIC = 'BISJ56MxcuAx2cLBCjqkmm6AUjosL0aLNe-2wCAeb1739mO_BZr4aiZny6tpm6XKCWdlGGa5FmoDiLTQOl_jDp8';
const pushSupported = () => !!VAPID_PUBLIC && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const swReg = pushSupported() ? navigator.serviceWorker.register('sw.js').catch(e => { console.error(e); return null; }) : Promise.resolve(null);
const b64u = s => { const b = atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const subRef = async endpoint => doc(db, 'pushSubs', me, 'subs', (await sha256(endpoint)).slice(0, 40));
// Réservation par appareil (et non par joueur) : le PC et l'iPhone (ou deux onglets) d'un même joueur ne peuvent plus envoyer la même fiche en double.
const DEVICE = (() => { try { let d = sessionStorage.getItem('rp-device'); if (!d) sessionStorage.setItem('rp-device', d = Math.random().toString(36).slice(2, 10)); return d; } catch { return Math.random().toString(36).slice(2, 10); } })();
const claimer = () => me + ':' + DEVICE;
const recapsRef = () => doc(db, 'shared', 'recaps-' + A.iso);
const evRef = doc(db, 'shared', 'events');
// Projets de l'Iloh : un seul document, une entrée par projet.
const prRef = doc(db, 'shared', 'projects');
const potRef = doc(db, 'shared', 'potions'), invRef = doc(db, 'shared', 'inventaires');
const chRef = doc(db, 'shared', 'chasse');
const stRef = doc(db, 'shared', 'steppe');
// Naadam (course de chevaux) : shared/selle-AAAA-MM = { jour: { personnage: heure de la première saisie } }.
// Le premier enregistrement gagne : une saisie plus tardive (autre appareil, retouche) ne change jamais l'heure.
const selleDone = new Set();
const selleMark = id => runTransaction(db, async tx => {
  const ref = doc(db, 'shared', 'selle-' + A.ym), s = await tx.get(ref);
  if (s.data()?.[A.day]?.[id]) return;
  tx.set(ref, { [A.day]: { [id]: Date.now() } }, { merge: true });
}).catch(() => {});
// Registres de chasse : un document par mois depuis le nouveau système (novembre 2026).
const ledgerMonths = ym => { const out = []; let [y, m] = [2026, 11]; const [Y, M] = ym.split('-').map(Number); while (y < Y || (y === Y && m <= M)) { out.push(`${y}-${String(m).padStart(2, '0')}`); if (++m > 12) { m = 1; y++; } } return out; };
// null → champ supprimé (fusion profonde).
const potDel = v => v === null ? deleteField() : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, potDel(x)])) : v;
// Tableau de l'iloh (public) ; la boîte aux lettres (privée) est la collection « mailbox ».
const boardRef = doc(db, 'shared', 'board');
const cornesRef = doc(db, 'shared', 'cornes');   // messages de la corne archivés, par joueur
const ilohRef = doc(db, 'shared', 'iloh');   // carte de l'Iloh : invités des yourtes (guests)   // événements du groupe : un champ par événement
const newsRef = key => doc(db, 'news', String(key).replace(/\//g, '_'));

// ---------------------------------------------------------------- lecture unique
// Lu et suivi en direct par une seule écoute (lire puis écouter le même document compte deux fois dans le quota Firebase).
// first : première version venue de la base (échec sans réseau, comme getDoc) ; on(f) : f reçoit la dernière version, puis les suivantes.
const lives = [];
const live = ref => {
  let last, fn = null, prev, got = false, ok, ko;
  const first = new Promise((a, b) => { ok = a; ko = b; }); first.catch(() => {});
  const sig = s => s.docs ? null : J([s.exists(), s.data()]);
  lives.push(onSnapshot(ref, { includeMetadataChanges: true }, s => {
    if (!got) {
      // Pas encore la réponse de la base : on attend, sauf sans réseau.
      if (s.metadata.fromCache) { if (navigator.onLine === false || !(s.docs ? s.docs.length : s.exists())) ko(Object.assign(new Error('Pas de connexion à la base'), { code: 'unavailable' })); return; }
      if (s.metadata.hasPendingWrites) return;   // saisie renvoyée à l'ouverture (replay) : version complète juste après
      got = true; last = s; prev = sig(s); return ok(s);
    }
    // Seul l'état d'envoi a changé, pas le contenu : rien à faire.
    if (s.docs ? !s.docChanges().length : sig(s) === prev) return;
    last = s; prev = sig(s); fn?.(s);
  }, e => { ko(e); if (got) console.warn('Écoute interrompue :', ref.path || '', e.message); }));
  return { first, on: f => { fn = f; if (last) f(last); } };
};
// Nouvelles : à l'ouverture, seulement les non lues et celles du jour (depuis 5 h) ; les anciennes, déjà lues, restent dans la base
// et ne sont lues qu'à l'ouverture du tableau, pour les messages de la corne (loadAllNews). Celles du jour demandent l'index
// « news : to, createdAt » (console Firebase) ; tant qu'il manque, tout est lu comme avant.
const myNewsQ = (...w) => query(collection(db, 'news'), where('to', '==', me), ...w);
const openNews = () => {
  const parts = [live(myNewsQ(where('read', '==', false))), live(myNewsQ(where('createdAt', '>=', new Date(A.iso + 'T05:00:00'))))];
  const docs = ss => [...new Map(ss.flatMap(s => s.docs).map(x => [x.id, x])).values()].sort((a, b) => a.id < b.id ? -1 : 1);
  const N = { all: false, unread: null };
  N.first = Promise.all(parts.map(p => p.first)).then(ss => { N.unread = keysOf(ss[0]); return { docs: docs(ss) }; }, e => {
    if (e?.code !== 'failed-precondition') throw e;
    console.warn('Index des nouvelles absent : toutes les nouvelles sont lues.');
    N.all = true; parts.splice(0, 2, live(myNewsQ())); return parts[0].first; });
  N.first.catch(() => {});
  N.on = f => parts.forEach((p, i) => p.on(s => f(s, !N.all && i === 0)));
  return N;
};
const keysOf = s => new Set(s.docs.map(x => x.data().key));
let L = null;   // écoutes ouvertes au chargement (boot), branchées sur l'affichage par listen()
const openLives = () => {
  lives.splice(0).forEach(stop => stop());
  const by = (ids, ref) => Object.fromEntries(ids.map(id => [id, live(ref(id))])), pairs = A.myCouples().map(k => k.id);
  L = { global: live(gRef), day: live(dRef), events: live(evRef), iloh: live(ilohRef), projects: live(prRef),
    news: viewAs ? null : openNews(),   // aperçu : nouvelles d'un autre joueur illisibles pour l'admin
    months: by(A.ids, id => monthRef(id, A.ym)), extras: by(A.mirrors(), id => extrasRef(id, A.ym)),
    couples: by(pairs, id => coupleMonthRef(id, A.ym)), states: by(pairs, coupleStateRef) };
};

// Nouvelles venues de la base (list) ou sorties des non lues (gone) : reportées à l'écran si elles changent quelque chose.
const takeNews = (docs, gone = [], show = true) => {
  const list = docs.filter(n => !base.news.has(n.key) || base.news.get(n.key) !== !!n.read);
  if (!list.length && !gone.length) return;
  list.forEach(n => base.news.set(n.key, !!n.read)); gone.forEach(k => base.news.set(k, true));
  A.applyNews(list, gone); if (show) A.rerender();
};

let me = null, started = false, timer = null, base = null, viewAs = null;
// Copie de test (test/index.html) : même base, mais rien n'y est jamais enregistré ni envoyé.
const TEST_COPY = !!window.RP_TEST_COPY, noWrites = TEST_COPY;
const loaded = new Set();               // mois déjà chargés (AAAA-MM)
const seenToday = {};                   // dernière version distante de la journée du jour, par personnage
const seenCouple = {};                  // idem pour la journée de chaque couple

// ---------------------------------------------------------------- écran de connexion
const login = (msg, { button = true, logout = false, err = false } = {}) => {
  $('login').hidden = false;
  $('login-msg').textContent = msg; $('login-msg').className = err ? 'err' : '';
  $('login-btn').hidden = !button; $('logout-btn').hidden = !logout;
};
$('login-btn').addEventListener('click', async () => {
  const p = new GoogleAuthProvider();
  try { await signInWithPopup(auth, p); }
  catch (e) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) return signInWithRedirect(auth, p);
    if (e.code !== 'auth/popup-closed-by-user') login('Connexion impossible : ' + (e.message || e.code), { err: true });
  }
});
$('logout-btn').addEventListener('click', () => signOut(auth));
getRedirectResult(auth).catch(e => login('Connexion impossible : ' + (e.message || e.code), { err: true }));

// ---------------------------------------------------------------- indicateur d'enregistrement
let stateTimer = null;
const showState = (txt, err = false) => {
  const el = $('sync-state'); el.textContent = txt; el.className = 'sync-state on' + (err ? ' err' : '');
  clearTimeout(stateTimer); if (!err) stateTimer = setTimeout(() => el.className = 'sync-state', 1600);
};
let failedAt = -1e9;
const report = e => { console.error(e); failedAt = performance.now(); showState(e?.gardee ? 'Refusé : saisie gardée, nouvel essai à la réouverture' : e?.code === 'permission-denied' ? 'Non autorisé' : 'Non enregistré — vérifie la connexion', true); };

// ---------------------------------------------------------------- écritures suivies
// Chaque écriture d'un joueur est notée sur l'appareil (localStorage) jusqu'à la réponse de la base : sans réseau, appli fermée
// ou enregistrement refusé, rien n'est perdu. Refusée, elle est renvoyée ; appli fermée, elle repart à la prochaine ouverture.
// Une écriture : { k: 'set' | 'merge' | 'update' | 'del', p: chemin, u: [[case, valeur, valeurs d'avant connues]] }.
const DEL = deleteField(), NOW = serverTimestamp();
const isMark = (v, m) => !!v && typeof v === 'object' && (v === m || (typeof v.isEqual === 'function' && v.isEqual(m)));
const isPlain = v => !!v && typeof v === 'object' && !isMark(v, DEL) && !isMark(v, NOW) && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const pack = v => isMark(v, DEL) ? { __m: 'del' } : isMark(v, NOW) ? { __m: 'now' } : v instanceof Date ? { __m: 'date', t: v.getTime() }
  : typeof v?.toMillis === 'function' ? { __m: 'date', t: v.toMillis() } : Array.isArray(v) ? v.map(pack)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, pack(x)])) : v ?? null;
const unpack = v => Array.isArray(v) ? v.map(unpack) : !v || typeof v !== 'object' ? v
  : v.__m === 'del' ? deleteField() : v.__m === 'now' ? serverTimestamp() : v.__m === 'date' ? new Date(v.t) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unpack(x)]));
const flat = (o, at = []) => Object.entries(o).flatMap(([k, v]) => v === undefined ? [] : isPlain(v) && Object.keys(v).length ? flat(v, [...at, k]) : [[[...at, k], v]]);
const nest = u => { const out = {}; u.forEach(([s, v]) => { let o = out; s.slice(0, -1).forEach(k => { o = o[k] ||= {}; }); o[s.at(-1)] = v; }); return out; };
const getIn = (o, s) => s.reduce((x, k) => x?.[k], o);
const putIn = (o, [k, ...rest], v) => { const out = { ...(isPlain(o) ? o : {}) }; if (rest.length) out[k] = putIn(out[k], rest, v); else if (v === undefined || isMark(v, DEL)) delete out[k]; else out[k] = v; return out; };
const under = (s, t) => s.every((k, i) => t[i] === k);   // t est la case s, ou une case à l'intérieur
const sameVal = (a, b) => stableJ(pack(a)) === stableJ(pack(b));
const pause = ms => new Promise(r => setTimeout(r, ms));

const out = new Set(), kept = new Set();   // en attente de réponse ; refusées pour de bon, gardées pour la prochaine ouverture
const RETRY = [2000, 8000, 30000], NO_RETRY = ['not-found', 'invalid-argument'], KEEP_DAYS = 30;
const PEND = () => `iloh-attente:${me}:`, TAB = Math.random().toString(36).slice(2, 10);
let seq = 0, safe = true, noting = false, told = false, slowTimer = null;
const noteNow = () => { noting = false; const L = [...kept, ...out].filter(o => o.log && !o.gone).sort((a, b) => a.n - b.n);
  try {
    if (L.length) localStorage.setItem(PEND() + TAB, JSON.stringify(L.map(o => ({ k: o.k, p: o.p, at: o.at, tries: o.tries, u: o.u.map(x => x.map(pack)) }))));
    else localStorage.removeItem(PEND() + TAB);
    safe = true;
  } catch { safe = false; } };
const note = () => { if (!noting) { noting = true; queueMicrotask(noteNow); } };

// Indicateur : « Enregistré » seulement quand plus rien n'attend ; sinon l'avertissement reste affiché.
const paint = loud => {
  if (!out.size) { clearTimeout(slowTimer); slowTimer = null;
    if (told && performance.now() - failedAt > 15e3) showState('Enregistré'); told = false; return; }
  const slow = [...out].some(o => performance.now() - o.t0 > 4900);
  slowTimer ||= setTimeout(() => { slowTimer = null; paint(); }, 5000);
  const here = safe && [...out].every(o => o.log || o.derived);
  if (navigator.onLine === false) { told = true; showState(here ? 'Pas de réseau : saisie gardée ici, envoyée au retour' : 'Pas de réseau : ne ferme pas l’appli', true); }
  else if ([...out].some(o => o.err)) { told = true; showState('Pas encore enregistré : nouvel essai…', true); }
  else if (slow) { told = true; showState(here ? 'Enregistrement en attente : saisie gardée ici' : 'Enregistrement en attente : ne ferme pas l’appli', true); }
  else if (loud && performance.now() - failedAt > 15e3) { told = true; showState('Enregistrement…'); }
};
['online', 'offline'].forEach(t => window.addEventListener(t, () => { if (out.size) paint(); }));

// Une écriture plus récente sur les mêmes cases remplace l'ancienne : un renvoi ne remet jamais un vieux texte.
const supersede = (o, op) => {
  if (o.p !== op.p || o.gone) return;
  if (['set', 'del'].includes(op.k) || o.k === 'del') { o.gone = true; o.u = []; return; }
  if (o.k === 'set') o.k = 'merge';
  if (!o.u.length) return;
  o.u = o.u.filter(x => {
    for (const y of op.u) {
      if (under(y[0], x[0])) {   // même case, ou toute la case qui la contient
        if (y[2] && x[2]) { const rest = x[0].slice(y[0].length); const olds = x[2].map(w => rest.length ? putIn(y[2][0], rest, w ?? undefined) : w); y[2] = [olds[0], ...[...olds.slice(1), ...y[2]].slice(-2)]; }
        return false;
      }
      if (under(x[0], y[0])) x[1] = putIn(x[1], y[0].slice(x[0].length), y[1]);
    }
    return true;
  });
  if (!o.u.length) o.gone = true;
};
const run = o => { const ref = doc(db, ...o.p.split('/'));
  return o.k === 'del' ? deleteDoc(ref) : o.k === 'update' ? updateDoc(ref, ...o.u.flatMap(([s, v]) => [new FieldPath(...s), v]))
    : o.k === 'merge' ? setDoc(ref, nest(o.u), { merge: true }) : setDoc(ref, nest(o.u)); };
// derived : recalculé tout seul à l'ouverture, inutile de le noter ; quiet : refus sans message (nouvelle déjà créée).
function write(k, ref, u, { loud = false, derived = false, quiet = false, tries = 0, at = Date.now() } = {}) {
  const op = { n: ++seq, k, p: ref.path, u, at, tries, derived, t0: performance.now() };
  op.log = !derived && JSON.stringify(pack(u.map(x => x[1]))).length < 200e3;   // pas les images : trop lourdes
  [...kept, ...out].forEach(o => { supersede(o, op); if (o.gone) kept.delete(o); });
  out.add(op); if (op.log) note();
  op.first = new Promise(r => { op.told1 = r; });
  op.done = send(op, quiet); op.done.catch(() => {}); paint(loud);
  return op.done;
}
async function send(op, quiet) {
  try {
    for (let i = 0; ; i++) {
      try { if (!op.gone) await run(op); return; }
      catch (e) {
        op.told1(); if (quiet) return; op.err = e; console.warn('Écriture refusée :', op.p, e?.code || e);
        if (op.gone) return;
        if (i >= RETRY.length || NO_RETRY.includes(e?.code)) { if (op.log && !NO_RETRY.includes(e?.code) && ++op.tries < 3) { kept.add(op); if (e && typeof e === 'object') e.gardee = true; } throw e; }
        paint(); await pause(RETRY[i]);
      }
    }
  } finally { op.told1(); out.delete(op); if (op.log) note(); setTimeout(paint, 0); }
}
const putD = (ref, data, opt, o) => write(opt?.merge ? 'merge' : 'set', ref, flat(data), o);
const updD = (ref, pairs, o) => write('update', ref, Array.isArray(pairs) ? pairs : Object.entries(pairs).map(([k, v]) => [[k], v]), o);
const delD = (ref, o) => write('del', ref, [], o);
const settled = (list, ms) => Promise.race([Promise.allSettled(list), pause(ms)]);
// Écho d'une de nos écritures, ou retour en arrière d'une écriture refusée qui va être renvoyée : l'écran garde la saisie.
const pend = s => s.metadata.hasPendingWrites || (!!s.ref && [...out].some(o => o.p === s.ref.path));

// À l'ouverture : renvoie ce que l'appli n'avait pas pu enregistrer avant d'être fermée. Si la case a changé entre-temps
// sur un autre appareil, rien n'est remplacé : le joueur choisit (bandeau).
const clash = [];
async function replay() {
  const mine = PEND() + TAB, locks = navigator.locks;
  locks?.request(mine, () => new Promise(() => {})).catch(() => {});   // tant que cette page vit, une autre ne renvoie pas ses écritures
  let keys = []; try { keys = Object.keys(localStorage).filter(k => k.startsWith(PEND()) && k !== mine); } catch { return; }
  const firsts = [];
  const take = async key => {
    let L; try { L = JSON.parse(localStorage.getItem(key)) || []; } catch { L = []; }
    for (const o of L) {
      if (Date.now() - o.at > KEEP_DAYS * 864e5) continue;
      const ref = doc(db, ...o.p.split('/')), u = o.u.map(([s, v, w]) => w ? [s, unpack(v), unpack(w)] : [s, unpack(v)]);
      const opt = { tries: o.tries || 0, at: o.at, quiet: o.p.startsWith('news/') };
      let go = u;
      if (u.some(x => x[2])) {
        const now = (await getDoc(ref)).data();
        go = u.filter(([s, v, w]) => { const cur = getIn(now, s); return !sameVal(cur, isMark(v, DEL) ? undefined : v) && (!w || w.some(x => sameVal(cur, x))); });
        const no = u.filter(x => !go.includes(x) && !sameVal(getIn(now, x[0]), isMark(x[1], DEL) ? undefined : x[1]));
        if (no.length) { const c = { n: ++seq, k: o.k, p: o.p, u: no, at: o.at, tries: 0, log: true }; kept.add(c); clash.push(c); }
        if (!go.length) continue;
      }
      write(o.k, ref, go, opt).catch(report); firsts.push([...out].at(-1));
    }
    noteNow(); if (safe) localStorage.removeItem(key);
  };
  for (const k of keys) {
    if (locks) await locks.request(k, { ifAvailable: true }, l => l ? take(k) : null); else await take(k);
  }
  await settled(firsts.map(o => o ? Promise.race([o.first, o.done]) : null), 8000);
}
const askClash = () => { const L = clash.filter(c => kept.has(c) && !c.gone); if (!L.length) return;
  const txt = L.flatMap(c => c.u.map(x => x[1])).filter(v => typeof v === 'string' && v.trim()).map(v => '« ' + (v.length > 90 ? v.slice(0, 90) + '…' : v) + ' »').join(' ');
  A.bar(`Une saisie faite sans réseau n'a pas été envoyée : la même case a changé depuis sur un autre appareil. ${txt}`, [
    ['Remettre ma saisie', () => L.forEach(c => { kept.delete(c); if (!c.gone) write(c.k, doc(db, ...c.p.split('/')), c.u, { loud: true }).then(() => location.reload(), report); })],
    ['Garder l’actuelle', () => { L.forEach(c => kept.delete(c)); note(); }]]); };

// ---------------------------------------------------------------- API utilisée par app.js
window.RP_SYNC = {
  signOut: async () => { await flush(); await signOut(auth); location.reload(); },
  // Une nouvelle absente, ou qui appartient à un autre joueur, ne peut pas être supprimée d'ici : rien à signaler ni à renvoyer.
  dropNews: keys => { if (!started || noWrites) return; keys.forEach(k => { base?.news.delete(k); delD(newsRef(k), { quiet: true }); }); },
  hasMonth: (y, m) => loaded.has(ymOf(y, m)),
  loadMonth: (y, m) => loadMonth(ymOf(y, m)),
  save: () => schedule(),
  saveNow: () => flush(),
  // Nuit précédente : complète la journée d'hier (même nuit) sur la fiche du personnage.
  patchPast: (id, d, patch) => {
    if (noWrites) return;
    if (!A.owned().includes(id)) return;
    const ym = ymOf(d.getFullYear(), d.getMonth());
    putD(monthRef(id, ym), { [String(d.getDate())]: JSON.parse(J(patch)) }, { merge: true }).catch(report);
  },
  // Nuit précédente, partie « nuit chaude » : dans l'espace du couple.
  patchPastNight: (id, d, night) => {
    if (noWrites) return;
    const k = A.myCouples().find(x => x.chars.includes(id)); if (!k) return;
    const ym = ymOf(d.getFullYear(), d.getMonth());
    putD(coupleMonthRef(k.id, ym), { [String(d.getDate())]: { nights: { [id]: JSON.parse(J(night)) } } }, { merge: true }).catch(report);
  },
  // Administration (admin seulement, garanti par les règles) : accès des joueurs.
  listAccess: async () => (await getDocs(collection(db, 'access'))).docs.map(x => ({ email: x.id, ...x.data() })),
  invite: async (email, p) => {
    await setDoc(doc(db, 'access', email), { player: p.id, role: 'joueur', invitedAt: serverTimestamp() });
    await setDoc(doc(db, 'players', p.id), { name: p.name, color: p.color, role: p.admin ? 'admin' : 'joueur' }, { merge: true });
  },
  // Droit de MJ d'un joueur (players/{id}, écrit par l'admin seulement).
  setMj: (p, on) => noWrites ? Promise.resolve() : setDoc(doc(db, 'players', p), { mj: on }, { merge: true }),
  revoke: email => deleteDoc(doc(db, 'access', email)),
  // Webhook Discord (salon commun) : rangé dans Firestore, lisible par les joueurs, modifiable par l'admin ; jamais dans le code.
  saveRequest: (id, r) => noWrites ? Promise.resolve() : putD(doc(db, 'requests', id), r).catch(report),
  updateRequest: (id, patch) => noWrites ? Promise.resolve() : updD(doc(db, 'requests', id), patch).catch(report),
  deleteRequest: id => noWrites ? Promise.resolve() : delD(doc(db, 'requests', id)).catch(report),
  // Inscription d'un personnage à un événement (champ par champ : deux inscriptions simultanées ne s'écrasent pas).
  setGoing: (evId, cid, player) => noWrites ? Promise.resolve() : updD(evRef, [[[evId, 'going', cid], player || deleteField()]]).catch(report),
  // Nouvelle créée une seule fois (même clé depuis plusieurs appareils) : si elle existe déjà, l'écriture est refusée, sans erreur affichée.
  // Toutes les nouvelles du joueur, lues une seule fois (messages de la corne, sur le tableau).
  hasAllNews: () => !L?.news || L.news.all,
  loadAllNews: () => L.news.loading ||= getDocs(myNewsQ()).then(s => { L.news.all = true; takeNews(s.docs.map(x => x.data()), [], false); }).finally(() => { L.news.loading = null; }),
  newsOnce: (key, n) => noWrites ? Promise.resolve() : setDoc(newsRef(key), { ...n, key, read: false, from: me, createdAt: serverTimestamp() }).catch(() => {}),
  saveIloh: d => noWrites ? Promise.resolve() : putD(ilohRef, d, { merge: true }).catch(report),
  // Projets : création ou suppression d'un projet entier ; modification et participations champ par champ (rien ne s'écrase).
  // « J'y participe aussi » (collection « joins » : demandes du jour pour se joindre à l'activité d'une autre fiche).
  saveJoin: (id, j) => noWrites ? Promise.resolve() : putD(doc(db, 'joins', id), j).catch(report),
  updateJoin: (id, patch) => noWrites ? Promise.resolve() : updD(doc(db, 'joins', id), patch).catch(report),
  deleteJoin: id => noWrites ? Promise.resolve() : delD(doc(db, 'joins', id)).catch(report),
  // Shagaï d'Henbilee (collection privée « shagai » : le joueur d'Henbilee et celui qui demande).
  saveShagai: (id, d) => noWrites ? Promise.resolve() : putD(doc(db, 'shagai', id), d).catch(report),
  updateShagai: (id, patch) => noWrites ? Promise.resolve() : updD(doc(db, 'shagai', id), patch).catch(report),
  deleteShagai: id => noWrites ? Promise.resolve() : delD(doc(db, 'shagai', id)).catch(report),
  saveMail: (id, m) => noWrites ? Promise.resolve() : putD(doc(db, 'mailbox', id), m).catch(report),
  updateMail: (id, patch) => noWrites ? Promise.resolve() : updD(doc(db, 'mailbox', id), patch).catch(report),
  deleteMail: id => noWrites ? Promise.resolve() : delD(doc(db, 'mailbox', id)).catch(report),
  saveBoardNote: (id, n) => noWrites ? Promise.resolve() : putD(boardRef, { notes: { [id]: n === null ? deleteField() : n } }, { merge: true }).catch(report),
  // Archiver une annonce (date) ou la remettre au tableau (null) : seul ce champ change.
  setNoteArchived: (id, at) => noWrites ? Promise.resolve() : putD(boardRef, { notes: { [id]: { archivedAt: at || deleteField() } } }, { merge: true }).catch(report),
  // Message de la corne archivé (date) ou remis (null) : seulement sa clé, jamais son texte.
  setHornArchived: (key, at) => noWrites ? Promise.resolve() : putD(cornesRef, { [me]: { [key]: at || deleteField() } }, { merge: true }).catch(report),
  // Capture du jour, à côté de la fiche (document à part : la fiche du mois reste légère).
  saveShot: (id, img) => noWrites ? Promise.resolve() : (img ? putD(doc(db, 'days', id, 'months', A.iso + '~shot'), { img, at: Date.now() })
    : delD(doc(db, 'days', id, 'months', A.iso + '~shot'))).catch(report),
  // Captures du jour : suivies seulement pour une fiche ouverte, ou recopiée et validée (l'image part alors sur Discord).
  // La promesse se termine quand la capture est là (ou n'existe pas), 6 secondes au plus.
  watchShot: id => shotsOn[id] ||= Promise.race([pause(6000), new Promise(done => { let first = true;
    onSnapshot(shotRef(id), s => { const was = first; first = false;
      if (!pend(s) && A.applyShot(id, s.data()?.img || null)) { A.shotShown(id); if (!was) window.RP_DISCORD?.sendMirrors?.(); }
      done(); }, () => { delete shotsOn[id]; done(); }); })]),
  // Fiche de personnage (onglet « Fiche ») : days/{perso}/months/fiche, et une image par document fiche~{clé}.
  // Suivie en direct à partir de sa première ouverture ; seules les rubriques modifiées sont écrites.
  watchFiche: id => { if (!started || fichesOn.has(id)) return; fichesOn.add(id);
    onSnapshot(ficheRef(id), s => { if (pend(s)) return; FSEEN[id] = clone(s.data()); A.applyFiche(id, s.exists() ? s.data() : null); },
      e => { fichesOn.delete(id); report(e); }); },
  saveFiche: (id, f) => { if (noWrites) return Promise.resolve();
    const d = JSON.parse(J(f)), seen = FSEEN[id]; FSEEN[id] = { ...seen, ...d };
    return write('merge', ficheRef(id), [...flat(d).map(([k, v]) => [k, v, [getIn(seen, k)]]), [['updatedAt'], Date.now()]], { loud: true }).catch(report); },
  loadFicheImg: async (id, k) => (await getDoc(ficheRef(id, k))).data()?.img || null,
  saveFicheImg: (id, k, img) => noWrites ? Promise.resolve() : (img ? putD(ficheRef(id, k), { img, at: Date.now() }) : delD(ficheRef(id, k)))
    .then(() => true, e => { report(e); return false; }),
  setCountdown: c => noWrites ? Promise.resolve() : putD(doc(db, 'shared', 'countdown'), c).catch(report),
  setBoardMsg: id => noWrites ? Promise.resolve() : putD(boardRef, { discordMsg: id }, { merge: true }).catch(report),
  saveProject: (id, p) => noWrites ? Promise.resolve() : putD(prRef, { [id]: p === null ? deleteField() : p }, { merge: true }).catch(report),
  saveProjectFields: (id, f) => noWrites ? Promise.resolve() : updD(prRef, Object.entries(f).map(([k, v]) => [[id, k], v])).catch(report),
  // Potions de Cheyenne : écriture fusionnée ; une prise vérifie le stock au moment d'écrire (deux joueurs ne prennent pas la dernière).
  // Maître de chasse et registre des chasses (même résumé calculé sur tous les appareils : réécrire ne crée pas de doublon).
  // Nouvelles de la steppe (bandeau de l'accueil) : null retire une nouvelle.
  steppeSet: f => noWrites ? Promise.resolve() : putD(stRef, potDel(f), { merge: true }).catch(report),
  huntSet: f => noWrites ? Promise.resolve() : putD(chRef, potDel(f), { merge: true }).catch(report),
  huntLedger: (ym, id, d, sum) => noWrites ? Promise.resolve() : setDoc(doc(db, 'shared', 'chasse-' + ym), { [id]: { [d]: sum === null ? deleteField() : sum } }, { merge: true }).catch(report),
  potSet: f => noWrites ? Promise.resolve() : putD(potRef, potDel(f), { merge: true }).catch(report),
  // true : prise ; false : plus assez dans le stock ; null : pas pu être enregistré (réseau).
  potTake: (pot, lid, entry, init, back) => noWrites ? Promise.resolve(true) : runTransaction(db, async tx => {
    const s = await tx.get(potRef), d = s.exists() ? s.data() : init, n = +(d?.stock?.[pot]) || 0, num = entry.n || 1; if (n < num) return false;
    // Rangée dans l'inventaire du personnage, dans la même écriture ; jamais touché : on part de l'ancienne liste de sa fiche.
    const k = 'p_' + pot, had = (await tx.get(invRef)).data()?.[entry.c]?.items?.[k], base = had ? (had.x ? {} : had) : A.invSeed((await tx.get(ficheRef(entry.c))).data())[k] || {};
    tx.set(invRef, { [entry.c]: { items: { [k]: { n: A.potName(pot), at: entry.at, ...base, pot, q: Math.min(999, (+base.q || 0) + num), u: Math.max(0, (+base.u || 0) - (back ? num : 0)), x: deleteField() } } } }, { merge: true });
    tx.set(potRef, s.exists() ? { stock: { [pot]: n - num }, log: { [lid]: entry } } : { ...init, stock: { ...init.stock, [pot]: n - num }, log: { [lid]: entry } }, { merge: true });
    return true; }).catch(e => { report(e); return null; }),
  // Inventaires (shared/inventaires) : champ par champ, null supprime ; l'usage noté par le MJ relit la quantité au moment d'écrire.
  invSet: f => noWrites ? Promise.resolve() : putD(invRef, potDel(f), { merge: true }).catch(report),
  invUse: (id, k, delta, item, last) => noWrites ? Promise.resolve(true) : runTransaction(db, async tx => {
    const had = (await tx.get(invRef)).data()?.[id]?.items?.[k], q = (had ? (had.x ? 0 : +had.q || 0) : item.q) + delta, u = +(had || item).u || 0; if (had?.x || q < 0 || delta > 0 && !u) return false;
    tx.set(invRef, { [id]: { items: { [k]: { ...item, ...had, q: Math.min(999, q), u: Math.max(0, u - delta) } }, last: last || deleteField() } }, { merge: true });
    return true; }).catch(e => { report(e); return false; }),
  setContrib: (id, k, c) => noWrites ? Promise.resolve() : updD(prRef, [[[id, 'contrib', k], c || deleteField()]]).catch(report),
  // Événement du jour : une action (ou son retrait), un participant — champ par champ.
  saveEvDayAct: (evId, aid, a) => noWrites ? Promise.resolve() : updD(evRef, [[[evId, 'acts', aid], a || deleteField()]]).catch(report),
  setEvDayWho: (evId, aid, cid, player) => noWrites ? Promise.resolve() : updD(evRef, [[[evId, 'acts', aid, 'who', cid], player || deleteField()]]).catch(report),
  saveEvent: (id, e) => noWrites ? Promise.resolve() : putD(evRef, { [id]: e === null ? deleteField() : e }, { merge: true }).catch(report),
  setWebhook: url => setDoc(doc(db, 'shared', 'discord'), { webhook: url }, { merge: true }),
  // Toute l'année (pour le wrap) : douze mois, tous personnages.
  // Wrap de l'Iloh : almanach de l'année (écrit par Nono) et heures de la première saisie de décembre (course du Naadam).
  battue: (hid, cid, v) => noWrites ? Promise.resolve() : putD(doc(db, 'shared', 'battues'), { [hid]: { [cid]: v === null ? deleteField() : v } }, { merge: true }).catch(report),
  // Fiches de jeu temporaires du MJ (shared/partie) : champ par champ, null supprime.
  partieSet: f => noWrites ? Promise.resolve() : putD(doc(db, 'shared', 'partie'), potDel(f), { merge: true }).catch(report),
  iwLoad: async y => { const [a, b] = await Promise.all([getDoc(doc(db, 'shared', 'almanach-' + y)), getDoc(doc(db, 'shared', 'selle-' + y + '-12'))]);
    return { alm: a.data() || {}, selle: b.data() || {} }; },
  iwAlm: (y, m, v) => noWrites ? Promise.resolve() : putD(doc(db, 'shared', 'almanach-' + y), { [m]: v === null ? deleteField() : v }, { merge: true }).catch(report),
  iwJrp: (y, v) => noWrites ? Promise.resolve() : putD(doc(db, 'shared', 'wrapjrp-' + y), v).catch(report),
  loadYear: y => Promise.all(Array.from({ length: 12 }, (_, m) => ymOf(y, m)).filter(ym => ym <= A.ym).map(loadMonth)),
  // Signature de la journée telle que recopiée dans la base (et non telle qu'affichée, que l'affichage peut retoucher).
  entrySig: id => stableJ(seenToday[id]) + (A.shotSig?.(id) || ''),   // la capture du jour compte aussi (republiée quand elle arrive)
  rawToday: id => RAWM[id]?.[A.day],
  saveExtra: (id, x) => {
    EXTRA[id] = { ...(EXTRA[id] || {}), [A.day]: x };
    const e = mergedMonth(id, RAWM[id], EXTRA[id])[A.day]; seenToday[id] = clone(e); A.applyMonth(id, A.ym, { [A.day]: e }, false);
    window.RP_DISCORD?.sendMirrors?.();
    if (noWrites) return Promise.resolve();
    const ref = extrasRef(id, A.ym);
    putD(ref, {}, { merge: true }).catch(report);
    return updD(ref, [[[A.day], JSON.parse(J(x))]]).catch(report);
  },
  // Fiches recopiées de Journée RP : un message Discord par fiche et par journée, envoyé une fois puis mis à jour
  // seulement quand la fiche change ; verrou partagé par fiche (shared/recaps-AAAA-MM-JJ → { [id]: { msg, sig, claimedBy, claimedAt } }).
  // Renvoie 'done' si la fiche est déjà envoyée telle quelle, null si un autre appareil l'envoie, sinon { msg, batch }.
  recapClaim: (id, sig) => runTransaction(db, async tx => {
    const ref = recapsRef(), d = (await tx.get(ref)).data() || {}, r = d[id] || {};
    if (r.msg && r.sig === sig) return 'done';
    if (r.claimedAt && Date.now() - r.claimedAt < 120e3 && r.claimedBy !== claimer()) return null;
    tx.set(ref, { [id]: { ...r, claimedBy: claimer(), claimedAt: Date.now() } }, { merge: true });
    return { msg: r.msg || null, batch: d._batch?.msg || null };   // batch : ancien message groupé du jour, à supprimer
  }),
  // Juste avant l'envoi : la fiche est-elle toujours réservée par CET appareil ? (un iPhone mis en veille pendant l'envoi
  // perd sa réservation au bout de 2 min ; un autre appareil a pu l'envoyer entre-temps → on reprend son message.)
  recapRecheck: id => runTransaction(db, async tx => {
    const ref = recapsRef(), r = ((await tx.get(ref)).data() || {})[id] || {};
    if (r.claimedBy !== claimer() && r.claimedAt && Date.now() - r.claimedAt < 120e3) return { lost: true };
    tx.set(ref, { [id]: { claimedBy: claimer(), claimedAt: Date.now() } }, { merge: true });
    return { msg: r.msg || null };
  }),
  recapSent: (id, sig, msg) => setDoc(recapsRef(), { [id]: { msg, sig, claimedBy: null, claimedAt: 0, sentBy: me, sentAt: Date.now() } }, { merge: true }),
  recapFailed: id => setDoc(recapsRef(), { [id]: { claimedAt: 0 } }, { merge: true }),
  recapBatchGone: () => setDoc(recapsRef(), { _batch: { msg: null } }, { merge: true }),
  // Notifications push sur cet appareil : 'unsupported' | 'denied' | 'off' | 'on'
  pushState: async () => {
    if (!pushSupported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    const reg = await swReg; if (!reg) return 'unsupported';
    return Notification.permission === 'granted' && await reg.pushManager.getSubscription() ? 'on' : 'off';
  },
  // À chaque ouverture : l'abonnement de cet appareil est réenregistré (si le service l'avait supprimé), et s'il a disparu
  // du téléphone alors que l'autorisation est toujours donnée (iOS le fait parfois tout seul), on tente de le recréer sans rien demander.
  // welcomedAt : pas de nouvelle notification de bienvenue pour une simple réparation.
  pushHeal: async () => {
    if (!pushSupported() || Notification.permission !== 'granted') return false;
    const reg = await swReg; if (!reg) return false;
    let sub = await reg.pushManager.getSubscription(), healed = false;
    if (!sub) { try { await navigator.serviceWorker.ready; sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUBLIC) }); healed = true; } catch { return false; } }
    const j = sub.toJSON();
    await setDoc(await subRef(j.endpoint), { endpoint: j.endpoint, keys: j.keys, device: navigator.userAgent.slice(0, 200), seenAt: serverTimestamp(), ...(healed ? { welcomedAt: serverTimestamp() } : {}) }, { merge: true }).catch(() => {});
    return healed;
  },
  enablePush: async () => {
    const perm = await Notification.requestPermission();      // doit partir pendant le geste (iOS)
    if (perm !== 'granted') throw new Error('autorisation refusée');
    const reg = await swReg; if (!reg) throw new Error('service worker indisponible');
    await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUBLIC) });
    const j = sub.toJSON();
    await setDoc(await subRef(j.endpoint), { endpoint: j.endpoint, keys: j.keys, device: navigator.userAgent.slice(0, 200), createdAt: serverTimestamp() });
  },
  disablePush: async () => {
    const reg = await swReg, sub = await reg?.pushManager.getSubscription(); if (!sub) return;
    await deleteDoc(await subRef(sub.endpoint)).catch(report);
    await sub.unsubscribe();
  },
};

// ---------------------------------------------------------------- chargement
// Un mois n'est noté comme chargé qu'une fois lu : après une coupure, il est redemandé.
const loading = {};
const loadMonth = ym => loaded.has(ym) ? Promise.resolve() : loading[ym] ||= readMonth(ym).then(() => { loaded.add(ym); }).finally(() => { delete loading[ym]; });
async function readMonth(ym) {
  await Promise.all(A.ids.map(async id => {
    const now = ym === A.ym;   // mois en cours : déjà suivi en direct
    let data = (await (now ? L.months[id].first : getDoc(monthRef(id, ym)))).data() || {};
    if (A.mirrors().includes(id)) {
      const ex = (await (now ? L.extras[id].first : getDoc(extrasRef(id, ym)))).data() || {};
      if (ym === A.ym) { RAWM[id] = data; EXTRA[id] = ex; }
      data = mergedMonth(id, data, ex);
    }
    A.applyMonth(id, ym, data, ym === A.ym && !started);
    if (ym === A.ym) seenToday[id] = clone(data[A.day]);
  }));
  // Nuits chaudes : seulement les couples dont on joue l'un des personnages.
  await Promise.all(A.myCouples().map(async k => {
    const data = (await (ym === A.ym ? L.couples[k.id].first : getDoc(coupleMonthRef(k.id, ym)))).data() || {};
    A.applyCoupleMonth(k.id, ym, data, ym === A.ym && !started);
    if (ym === A.ym) seenCouple[k.id] = clone(data[A.day]);
  }));
}

async function boot() {
  A.setMe(me);
  if (!noWrites) await replay().catch(e => console.error('Saisies en attente :', e));
  openLives();
  const [g, d, cs, ns, dc, ev, il, pr] = await Promise.all([
    L.global.first, L.day.first, getDocs(collection(db, 'characters')), L.news?.first || { docs: [] },
    getDoc(doc(db, 'shared', 'discord')), L.events.first, L.iloh.first, L.projects.first,
  ]);
  if (window.RP_DISCORD) window.RP_DISCORD.webhook = dc.data()?.webhook || null;
  if (!g.exists() && !noWrites) await setDoc(gRef, {});
  if (!d.exists() && !noWrites) await setDoc(dRef, {});
  const chars = {};
  cs.forEach(x => { chars[x.id] = x.data(); });
  const mine = A.owned();
  // Fiches manquantes dans la base : l'admin les crée d'après la configuration (les règles réservent la création à l'admin).
  if (window.RP_ADMIN) await Promise.all(A.ids.filter(id => !chars[id]).map(id => {
    chars[id] = { player: A.playerOf(id), addedActs: [], removedActs: [], addedRegions: [], customPlaces: [] };
    return setDoc(charRef(id), chars[id]);
  }));
  mine.forEach(id => { chars[id] ||= { player: me }; });
  // Espaces des couples : créés par l'admin d'après la configuration (personnages et joueurs).
  if (window.RP_ADMIN) await Promise.all(A.couples().map(async k => {
    if (!(await getDoc(coupleRef(k.id))).exists()) await setDoc(coupleRef(k.id), { chars: k.chars, players: k.players });
  }));
  const coupleStates = Object.fromEntries(await Promise.all(A.myCouples().map(async k => [k.id, (await L.states[k.id].first).data() || {}])));
  Object.entries(coupleStates).forEach(([cid, d]) => A.applyCoupleState(cid, d));
  A.hydrate({ global: g.data() || {}, day: d.data() || {}, chars, news: ns.docs.map(x => x.data()) });
  A.applyEvents(ev.data() || {});
  A.applyProjects(pr.data() || {});
  A.applyIloh(il.data() || {});
  await loadMonth(prevYm(A.ym));
  await loadMonth(A.ym);
  if (!noWrites) await Promise.all(mine.map(id => setDoc(monthRef(id, A.ym), {}, { merge: true })));
  if (!noWrites) await Promise.all(A.myCouples().filter(k => !k.mirror).flatMap(k => [setDoc(coupleMonthRef(k.id, A.ym), {}, { merge: true }), setDoc(coupleStateRef(k.id), {}, { merge: true })]));
  base = {
    global: clone(g.data() || {}), day: clone(d.data() || {}),
    entries: Object.fromEntries(mine.map(id => [id, clone(seenToday[id])])),
    chars: Object.fromEntries(mine.map(id => { const { player, ...rest } = chars[id]; void player; return [id, clone(rest)]; })),
    today: {},
    couples: Object.fromEntries(A.myCouples().map(k => [k.id, { day: clone(seenCouple[k.id]) || {}, state: clone(coupleStates[k.id]) }])),
    news: new Map(ns.docs.map(x => [x.data().key, !!x.data().read])),
  };
  started = true;
  $('login').hidden = true;
  A.start();
  window.RP_PUSH?.refresh(true);   // et répare l'abonnement de cet appareil si besoin
  if (window.RP_ADMIN) window.RP_ADMIN_UI?.refresh();
  // « Mise à jour des fiches » : fiches recopiées de Journée RP validées, envoyées sur le salon commun avant de rendre la main.
  await window.RP_DISCORD?.updateMirrors?.();
  listen();
  ['click', 'change', 'input'].forEach(t => document.addEventListener(t, schedule, true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(); else newDay(true);
  });
  setInterval(newDay, 30e3);
  askClash();
  window.addEventListener('pagehide', () => flush());
}

// Nouvelle journée RP (5 h) : la page est rechargée, pour ne plus écrire sur la veille. Rien n'est coupé en pleine saisie :
// un bandeau prévient, et la page se recharge seule une fois l'appareil au repos.
let lastTouch = Date.now(), dayBar = false;
['pointerdown', 'keydown', 'input', 'wheel', 'touchmove'].forEach(t => document.addEventListener(t, () => { lastTouch = Date.now(); }, { capture: true, passive: true }));
async function newDay(back = false) {
  if (rpIso() === A.iso || navigator.onLine === false) return;   // sans réseau, l'appli ne pourrait pas se rouvrir
  if (!A.busy() && !document.getElementById('mirror-update') && (back === true || Date.now() - lastTouch > 60e3)) { await flush(); if (!out.size) location.reload(); return; }
  if (dayBar) return; dayBar = true;
  A.bar('Une nouvelle journée a commencé (5 h) : ce que tu écris ici va encore sur la veille.', [['Passer à aujourd’hui', async () => { await flush(); location.reload(); }]]);
}

onAuthStateChanged(auth, async user => {
  if (!user) { if (started) location.reload(); else login('Connecte-toi avec ton compte Google pour rejoindre la tribu.'); return; }
  if (started) return;
  login('Chargement du journal…', { button: false });
  const noAccess = () => login(`Le compte ${user.email} n'a pas accès à Iloh Khurdan. Demande à l'admin de t'inviter.`, { button: false, logout: true, err: true });
  try {
    // Qui est qui : access/{adresse Google en minuscules} = { player, role }, rempli par l'admin.
    const acc = await getDoc(doc(db, 'access', (user.email || '').trim().toLowerCase()));
    if (!acc.exists() || !A.isPlayer(acc.data().player)) return noAccess();
    me = acc.data().player; window.RP_ADMIN = acc.data().role === 'admin';
    // Copie de test : l'admin peut voir l'appli comme un autre joueur (?voir=eden) ; pas d'administration ni de réglages.
    if (TEST_COPY) {
      window.RP_TEST_ADMIN = window.RP_ADMIN; window.RP_ADMIN = false;
      const want = new URLSearchParams(location.search).get('voir');
      if (want && window.RP_TEST_ADMIN && A.isPlayer(want) && want !== me) { viewAs = want; me = want; window.RP_VIEW_AS = want; }
    }
    await boot();
  }
  catch (e) {
    console.error(e);
    if (e.code === 'permission-denied') noAccess();
    else login('Erreur de chargement : ' + (e.message || e), { button: false, logout: true, err: true });
  }
});

// ---------------------------------------------------------------- changements des autres joueurs (en direct)
const changedKeys = (remote, prev) => Object.fromEntries(Object.entries(remote).filter(([k, v]) => J(v) !== J(prev?.[k])));
function listen() {
  L.global.on(s => {
    if (pend(s)) return;
    const d = s.data() || {}, ch = changedKeys(d, base.global);
    if (!Object.keys(ch).length) return;
    A.applyGlobal(ch); base.global = { ...base.global, ...clone(ch) }; A.rerender();
  });
  L.day.on(s => {
    if (pend(s)) return;
    const d = s.data() || {}, ch = changedKeys(d, base.day);
    if (!Object.keys(ch).length) return;
    A.applyDay(ch); base.day = { ...base.day, ...clone(ch) }; A.rerender();
    // Une nuit (ou une journée RP) cochée par un autre joueur sur l'un de nos personnages : on met à jour sa fiche enregistrée.
    if ('rp' in ch || 'calm' in ch) schedule();
  });
  // Demandes de matériel : toutes pour le joueur de Khokkutsai (logistique), les siennes pour les autres.
  if (!viewAs) onSnapshot(A.playerOf('khokkutsai') === me ? collection(db, 'requests') : query(collection(db, 'requests'), where('from', '==', me)),
    s => { A.applyRequests(s.docs.map(x => ({ id: x.id, ...x.data() }))); A.rerender(); }, e => console.warn('Demandes de matériel illisibles :', e.message));
  L.iloh.on(s => { if (pend(s)) return; A.applyIloh(s.data() || {}); A.rerender(); });
  onSnapshot(doc(db, 'shared', 'countdown'), s => { if (pend(s)) return; A.applyCountdown(s.data() || null); A.rerender(); }, () => {});
  onSnapshot(boardRef, s => { if (pend(s)) return; A.applyBoard(s.data() || {}); A.rerender(); });
  onSnapshot(cornesRef, s => { if (pend(s)) return; A.applyCornes(s.data() || {}); A.rerender(); }, () => {});
  // Boîte aux lettres : toute la boîte pour le joueur de Javkhaanhun, ses propres messages pour les autres.
  onSnapshot(query(collection(db, 'joins'), where('day', '==', A.iso)), s => { A.applyJoins(s.docs.map(x => ({ id: x.id, ...x.data() }))); A.rerender(); },
    e => console.warn('Participations illisibles :', e.message));
  if (!viewAs) onSnapshot(A.playerOf('henbilee') === me ? collection(db, 'shagai') : query(collection(db, 'shagai'), where('p', '==', me)),
    s => { A.applyShagai(s.docs.map(x => ({ id: x.id, ...x.data() }))); A.rerender(); }, e => console.warn('Shagaï illisible :', e.message));
  if (!viewAs) onSnapshot(A.playerOf('javkhaanhun') === me ? collection(db, 'mailbox') : query(collection(db, 'mailbox'), where('from', '==', me)),
    s => { A.applyMail(s.docs.map(x => ({ id: x.id, ...x.data() }))); A.rerender(); }, e => console.warn('Boîte aux lettres illisible :', e.message));
  // Chasses de groupe : inscriptions de la semaine (l'action est ajoutée sur la fiche du jour de la chasse).
  onSnapshot(doc(db, 'shared', 'battues'), s => { if (pend(s)) return; A.applyBattues(s.data() || {}); A.rerender(); }, () => {});
  // Fiches de jeu du MJ : l'écho de nos propres écritures est appliqué aussi (le module ignore ce qui n'a pas changé).
  onSnapshot(collection(db, 'players'), s => A.applyMj(Object.fromEntries(s.docs.map(x => [x.id, x.data().mj]).filter(([, v]) => typeof v === 'boolean'))), e => console.warn('Droits de MJ illisibles :', e.message));
  onSnapshot(doc(db, 'shared', 'partie'), s => A.applyPartie(s.data() || {}), () => {});
  onSnapshot(stRef, s => { if (pend(s)) return; A.applySteppe(s.exists() ? s.data() : null); A.rerender(); }, () => {});
  onSnapshot(chRef, s => { if (pend(s)) return; A.applyChasse(s.exists() ? s.data() : null); A.rerender(); }, () => {});
  ledgerMonths(A.ym).forEach(ym => onSnapshot(doc(db, 'shared', 'chasse-' + ym), s => { if (pend(s)) return; A.applyLedger(ym, s.data() || {}); A.rerender(); }, () => {}));
  onSnapshot(potRef, s => { if (pend(s)) return; A.applyPotions(s.exists() ? s.data() : null); A.rerender(); }, () => {});
  onSnapshot(invRef, s => { if (pend(s)) return; A.applyInv(s.data() || {}); }, e => console.warn('Inventaires illisibles :', e.message));
  L.projects.on(s => { if (pend(s)) return; A.applyProjects(s.data() || {}); A.rerender(); });
  L.events.on(s => { if (pend(s)) return; A.applyEvents(s.data() || {}); A.rerender(); });
  L.news?.on((s, unread) => {
    if (pend(s)) return;
    // Sortie des non lues : lue (ou effacée) sur un autre appareil.
    let gone = [];
    if (unread) { const now = keysOf(s); gone = [...L.news.unread].filter(k => !now.has(k) && base.news.get(k) === false); L.news.unread = now; }
    takeNews(s.docs.map(x => x.data()), gone);
  });
  A.myCouples().forEach(k => {
    L.couples[k.id].on(s => {
      if (pend(s)) return;
      const data = s.data() || {}, e = data[A.day] || {};
      A.applyCoupleMonth(k.id, A.ym, data, false);
      if (J(e) === J(seenCouple[k.id])) return;
      seenCouple[k.id] = clone(e);
      A.applyCoupleMonth(k.id, A.ym, { [A.day]: e }, true);
      base.couples[k.id].day = clone(e); A.rerender();
    });
    L.states[k.id].on(s => {
      if (pend(s)) return;
      const d = s.data() || {}, ch = changedKeys(d, base.couples[k.id].state);
      if (!Object.keys(ch).length) return;
      A.applyCoupleState(k.id, ch); base.couples[k.id].state = { ...base.couples[k.id].state, ...clone(ch) }; A.rerender();
    });
  });
  const onMonth = (id, data) => {
    const e = data[A.day];
    A.applyMonth(id, A.ym, data, false);
    if (J(e) === J(seenToday[id])) return;
    seenToday[id] = clone(e);
    if (base.entries[id] !== undefined && J(e) === J(base.entries[id])) return;   // notre propre écriture
    A.applyMonth(id, A.ym, { [A.day]: e }, true);
    if (id in base.entries) base.entries[id] = clone(e);
    A.rerender();
    window.RP_DISCORD?.sendMirrors?.();
  };
  A.ids.forEach(id => L.months[id].on(s => {
    if (pend(s)) return;
    let data = s.data() || {};
    if (A.mirrors().includes(id)) { RAWM[id] = data; data = mergedMonth(id, data, EXTRA[id]); }
    onMonth(id, data);
  }));
  A.mirrors().forEach(id => L.extras[id].on(s => {
    if (pend(s)) return;
    EXTRA[id] = s.data() || {};
    onMonth(id, mergedMonth(id, RAWM[id], EXTRA[id]));
  }));
}

// ---------------------------------------------------------------- enregistrement
function schedule() { if (!started || noWrites) return; clearTimeout(timer); timer = setTimeout(flush, 700); }

// Différences sur deux niveaux, pour ne réécrire que ce qui a changé (et ne pas écraser les modifications des autres).
// Fiche du jour : une écriture par case modifiée (champ « jour.case »), une suppression par case retirée.
function entryUps(day, prev, next) {
  const ups = [];
  for (const k of new Set([...Object.keys(prev), ...Object.keys(next)])) {
    if (!(k in next) || next[k] === undefined) { if (k in prev) ups.push([[day, k], deleteField(), [prev[k]]]); }
    else if (J(prev[k]) !== J(next[k])) ups.push([[day, k], next[k], [prev[k]]]);
  }
  return ups;
}
function diff2(prev = {}, next = {}, at = []) {
  const ups = [];
  for (const k of Object.keys(next)) {
    const a = prev[k], b = next[k];
    if (J(a) === J(b)) continue;
    if (isMap(a) && isMap(b)) {
      for (const sk of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (!(sk in b)) ups.push([[...at, k, sk], deleteField(), [a[sk]]]);
        else if (J(a[sk]) !== J(b[sk])) ups.push([[...at, k, sk], b[sk], [a[sk]]]);
      }
    } else ups.push([[...at, k], b ?? null, [a]]);
  }
  return ups;
}

// Tout part (et est noté sur l'appareil) aussitôt, sans attendre la réponse des envois précédents. La promesse rendue
// attend les réponses, 8 secondes au plus : sans réseau, rien ne reste bloqué.
function flush() {
  if (noWrites) return Promise.resolve();   // copie de test : rien n'est enregistré
  if (!started) return Promise.resolve();
  clearTimeout(timer); timer = null;
  try { doFlush(); } catch (e) { report(e); }
  return settled([...out].map(o => o.done), 8000);
}
function doFlush() {
  const snap = A.snapshot(), loud = { loud: true };
  for (const [key, ref] of [['global', gRef], ['day', dRef]]) {
    const ups = diff2(base[key], snap[key]);
    if (ups.length) { base[key] = { ...base[key], ...clone(snap[key]) }; updD(ref, ups, loud).catch(report); }
  }
  // Espaces des couples : seulement ce qui a changé (l'autre joueur du couple écrit dans les mêmes documents).
  for (const [cid, c] of Object.entries(snap.couples)) {
    const b = base.couples[cid];
    const dayUps = diff2(b.day, c.day, [A.day]);
    if (dayUps.length) { b.day = clone(c.day); seenCouple[cid] = clone(c.day); updD(coupleMonthRef(cid, A.ym), dayUps, loud).catch(report); }
    const stUps = diff2(b.state, c.state);
    if (stUps.length) { b.state = clone(c.state); updD(coupleStateRef(cid), stUps, loud).catch(report); }
  }
  for (const id of A.owned()) {
    const e = snap.entries[id];
    const prev = base.entries[id];
    if (J(e) !== J(prev) && (prev || A.meaningful(e))) {
      base.entries[id] = clone(e); seenToday[id] = clone(e);
      // Seulement les cases changées sur CET appareil : un appareil resté en veille avec une version ancienne
      // ne peut plus écraser ce qu'un autre a enregistré entre-temps (validation, activités…).
      const ups = isMap(prev) && isMap(e) ? entryUps(A.day, prev, e) : [[[A.day], clone(e), [prev]]];
      if (ups.length) updD(monthRef(id, A.ym), ups, loud).catch(report);
      // Naadam, « le plus rapide en selle » : heure à laquelle la journée est remplie pour la première fois.
      if (!selleDone.has(id) && A.meaningful(e) && !A.meaningful(prev)) { selleDone.add(id); selleMark(id); }
    }
    if (J(snap.chars[id]) !== J(base.chars[id])) {
      base.chars[id] = clone(snap.chars[id]);
      putD(charRef(id), { ...snap.chars[id], player: me }, { merge: true }, loud).catch(report);
    }
    const t = snap.today[id];
    if (t && J(t) !== J(base.today[id])) {
      base.today[id] = clone(t);
      putD(todayRef(id), { ...t, updatedAt: serverTimestamp() }, null, { loud: true, derived: true }).catch(report);
    }
  }
  for (const n of snap.news) {
    if (!base.news.has(n.key)) { base.news.set(n.key, n.read); if (n.to !== me) putD(newsRef(n.key), { ...n, from: me, createdAt: serverTimestamp() }, undefined, { quiet: n.key.startsWith('ms:') }).catch(report); }   // « ms: » : même clé pour les deux joueurs, l'autre l'a peut-être déjà créée
    else if (n.to === me && base.news.get(n.key) !== n.read) { base.news.set(n.key, n.read); updD(newsRef(n.key), { read: n.read }).catch(report); }
  }
}
