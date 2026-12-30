// Iloh Khurdan ↔ Journée RP : le « pont » du service de recopie, pour remplir entièrement les fiches Khurdans depuis Journée RP.
//
// 1. Résumé de l'Iloh déposé dans Journée RP (iloh/_live/months/{AAAA-MM-JJ}, lecture seule là-bas) :
//    événements (dont l'événement du jour et ses actions), activités communes notées dans l'Iloh avec les personnages recopiés,
//    fiches validées du jour (pour « J'y participe aussi »), demandes de participation, nombre de messages et de demandes
//    de logistique en attente (sans leur contenu), projets de l'Iloh en cours (étapes, actions ouvertes ou verrouillées),
//    chasse (rangs, oiseaux, dernières prises rares : Journée RP tire les chasses avec les mêmes règles), résultat des gestes déjà traités.
// 2. Gestes faits dans Journée RP : le joueur les note sur la fiche du jour de SON personnage (champ ilohOps, jamais recopié).
//    Seul le joueur d'un personnage peut écrire sa fiche : le geste vient donc bien de lui. Le pont le vérifie et l'exécute
//    dans l'Iloh, comme s'il avait été fait dans l'appli (avec les mêmes nouvelles), puis note son résultat (pont/ops-{jour}).
'use strict';
const { FieldPath, FieldValue } = require('firebase-admin/firestore');
const T = require('./transform');

const NOMS = T.noms();
const PLAYERS = ['nono', 'jynette', 'eden', 'lou', 'idriss'];
const PLAYER_NAME = { nono: 'Nono', jynette: 'Jynette', eden: 'Eden', lou: 'Lou', idriss: 'Idriss' };
const EV_LABEL = { info: "Information importante pour l'Iloh", chasse: 'Grand événement de chasse', fete: 'Fête ou rassemblement', ceremonie: 'Cérémonie', autre: 'Annonce à la tribu' };
const nameOf = id => NOMS[id]?.name || (id ? id[0].toUpperCase() + id.slice(1) : '?');
const playerOf = id => NOMS[id]?.player || null;
const isChar = id => typeof id === 'string' && !!NOMS[id];
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
const canShareAct = l => typeof l === 'string' && l !== 'Voyage' && !/^Sexe avec /i.test(l) && !T.isPrivateAct(l);
const J = v => JSON.stringify(v ?? null);
const pad = n => String(n).padStart(2, '0');
const isoPlus = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
// Mêmes règles que l'appli Iloh Khurdan.
const evStart = e => e.date || (e.at ? new Date(e.at).toISOString().slice(0, 10) : '');
const evOn = (e, iso) => evStart(e) <= iso && iso <= (e.until || evStart(e));
const evActLabel = e => e.text.length <= 60 ? e.text : (EV_LABEL[e.type] || EV_LABEL.autre);
const evDayActLabel = (e, a) => a.text.length + e.text.length <= 56 ? `${a.text} (${e.text})` : a.text;
const setOf = v => new Set(Array.isArray(v?.$set) ? v.$set : Array.isArray(v) ? v : []);
const withOf = (wa, l) => (Array.isArray(wa?.[l]) ? wa[l] : []).filter(x => typeof x === 'string');

// ==== Chasses de groupe : code commun à Journée RP, Iloh Khurdan et pont.js (garder les copies identiques) ====
// Trois chasses de groupe par semaine (lundi → dimanche) : une le matin (8 h), une l'après-midi (14 h), une de nuit (22 h),
// trois jours différents, tirés à partir de la date du lundi (même résultat partout, sans rien enregistrer).
// Elles sont annoncées le dimanche pour la semaine suivante. Inscriptions : shared/battues de l'Iloh.
const BATTUE_START = '2026-12-28';
const BATTUE_ACT = 'Chasse en groupe';
const BATTUE_SLOTS = [{ id: 'matin', label: 'Matin', h: 8 }, { id: 'aprem', label: 'Après-midi', h: 14 }, { id: 'nuit', label: 'Nuit', h: 22 }];
const battueIso = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const battueMonday = iso => battueIso(iso, -((new Date(iso + 'T12:00:00').getDay() + 6) % 7));
const battueWeek = monday => {
  if (monday < BATTUE_START) return [];
  let h = 2166136261; for (const ch of 'battue:' + monday) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const next = n => { const r = h % n; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return r; };
  const days = [0, 1, 2, 3, 4, 5, 6], slots = [0, 1, 2], out = [];
  for (let i = 0; i < 3; i++) { const d = days.splice(next(days.length), 1)[0], s = BATTUE_SLOTS[slots.splice(next(slots.length), 1)[0]];
    const iso = battueIso(monday, d); out.push({ hid: iso + ':' + s.id, iso, slot: s.id, label: s.label, h: s.h }); }
  return out.sort((a, b) => a.iso.localeCompare(b.iso));
};
// Chasses à venir vues un jour donné : celles de la semaine (à partir de ce jour) et, le dimanche, celles de la semaine suivante.
const battuesFrom = iso => { const m = battueMonday(iso), L = battueWeek(m);
  if (new Date(iso + 'T12:00:00').getDay() === 0) L.push(...battueWeek(battueIso(m, 7)));
  return L.filter(b => b.iso >= iso); };
const battueOf = hid => battueWeek(battueMonday(String(hid).slice(0, 10))).find(b => b.hid === hid) || null;
const battueStart = b => new Date(`${b.iso}T${String(b.h).padStart(2, '0')}:00:00`).getTime();   // heure de l'appareil (Paris)
const battueDayTxt = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
// ==== Fin du code commun des chasses de groupe ====
// Chasses de groupe à venir, avec leurs inscrits (personnages connus seulement).
const battueList = () => battuesFrom(S.iso).map(b => ({ ...b, who: Object.keys(S.battues[b.hid] || {}).filter(isChar).sort() }));
const battueTxt = b => `${battueDayTxt(b.iso)} (${b.label.toLowerCase()}, ${b.h} h)`;
// Nouvelles de la journée (une seule fois, même après un redémarrage) : le dimanche, les chasses de la semaine suivante pour tous
// les joueurs de l'Iloh ; le jour d'une chasse, un rappel aux joueurs des inscrits.
async function battueNews() {
  const iso = S.iso, put = async (to, key, text) => { const ref = S.dst.doc('news/' + key.replace(/\//g, '_'));
    if ((await ref.get()).exists) return; await ref.set({ to, text, charId: null, key, read: false, from: 'pont', createdAt: FieldValue.serverTimestamp() }); };
  if (new Date(iso + 'T12:00:00').getDay() === 0) { const m = battueIso(battueMonday(iso), 7), L = battueWeek(m);
    if (L.length) for (const p of PLAYERS.filter(x => Object.values(NOMS).some(n => n.player === x)))
      await put(p, `battues:${m}:${p}`, `Chasses de groupe de la semaine : ${L.map(battueTxt).join(', ')}. Inscriptions dans « Chasses de groupe », sur l'accueil.`); }
  const b = battueWeek(battueMonday(iso)).find(x => x.iso === iso); if (!b) return;
  const who = Object.keys(S.battues[b.hid] || {}).filter(isChar).sort();
  for (const p of [...new Set(who.map(playerOf).filter(Boolean))])
    await put(p, `battue-jour:${b.hid}:${p}`, `Chasse de groupe aujourd'hui (${b.label.toLowerCase()}, ${b.h} h) : ${andList(who.map(nameOf))}.`);
}
// Projets de l'Iloh : mêmes règles que l'appli (étapes à la suite ou ensemble, actions d'étape ou pour tout le projet).
const projSteps = p => {
  const one = [{ name: null, goal: Math.max(1, +p.goal || 1), acts: [], who: [] }];
  if (p.v === 2) return p.steps?.length ? p.steps.map(x => ({ name: x.name || '', goal: Math.max(1, +x.goal || 1), acts: x.acts || [], who: (x.who || []).filter(isChar) })) : one;
  const L = (p.steps || []).filter(x => typeof x === 'string' && x); if (!L.length) return one;
  let prev = 0; return L.map((name, i) => { const at = Math.max(prev + 1, Math.round(p.goal * (i + 1) / L.length)), goal = at - prev; prev = at; return { name, goal, acts: [], who: [] }; });
};
const projNamed = p => projSteps(p)[0].name !== null;
const projMode = p => p.v === 2 && p.mode === 'ensemble' ? 'ensemble' : 'suite';
const projTotal = p => projSteps(p).reduce((a, x) => a + x.goal, 0);
const projCounts = p => { const S_ = projSteps(p), n = S_.map(() => 0), loose = [];
  Object.entries(p.contrib || {}).sort((a, b) => a[0].split(':').pop().localeCompare(b[0].split(':').pop()))
    .forEach(([, x]) => Number.isInteger(x?.s) && x.s >= 0 && x.s < S_.length ? n[x.s]++ : loose.push(x));
  loose.forEach(() => { const i = S_.findIndex((x, j) => n[j] < x.goal); n[i < 0 ? S_.length - 1 : i]++; });
  return n; };
const projOpenSteps = (p, n = projCounts(p)) => { const S_ = projSteps(p), first = S_.findIndex((x, i) => n[i] < x.goal);
  return S_.map((x, i) => n[i] < x.goal && (projMode(p) === 'ensemble' || i === first)); };
const projAllDone = (p, n = projCounts(p)) => projSteps(p).every((x, i) => n[i] >= x.goal);
const projCount = p => { const S_ = projSteps(p), n = projCounts(p); return S_.reduce((a, x, i) => a + Math.min(n[i], x.goal), 0); };
const projActsAll = p => [...new Set([...projSteps(p).flatMap(x => x.acts), ...(p.acts || [])])];
// cid : personnage qui participerait (étape réservée à certains personnages) ; sans cid : pour n'importe qui.
const projAllowed = (st, cid) => !cid || !st.who?.length || st.who.includes(cid);
const projTarget = (p, l, n = projCounts(p), cid) => { const S_ = projSteps(p), open = projOpenSteps(p, n), ok = j => open[j] && projAllowed(S_[j], cid);
  const i = S_.findIndex((x, j) => ok(j) && x.acts.includes(l)); if (i >= 0) return i;
  if (!(p.acts || []).includes(l)) return -1;
  const cand = S_.map((x, j) => j).filter(ok); if (!cand.length) return -1;
  return cand.sort((a, b) => n[a] / S_[a].goal - n[b] / S_[b].goal || a - b)[0]; };
const projWho = p => [...new Set(Object.values(p.contrib || {}).map(x => x?.c))].filter(isChar).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'fr'));
const projOn = () => Object.entries(S.projects).filter(([, p]) => p && p.title && !p.done && projActsAll(p).length).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));

let S = null;   // état de la journée suivie
const log = (...a) => console.log(new Date().toLocaleString('fr-FR'), 'pont :', ...a);

// Fiche du jour telle qu'Iloh l'affiche : journée (recopiée ou propre à l'Iloh) + compléments Iloh des fiches recopiées.
function entryOf(id) {
  const e = S.days[id] || null, x = S.extras[id] || null;
  if (!x) return e;
  const out = JSON.parse(JSON.stringify(e || {})), set = setOf(out.checked);
  (x.added || []).forEach(l => set.add(l));
  out.checked = { $set: [...set] };
  out.withActs = { ...(out.withActs || {}), ...(x.withActs || {}) };
  if (x.slots) out.slots = { ...(out.slots || {}), ...x.slots };
  if (x.withFrom) out.withFrom = { ...(out.withFrom || {}), ...x.withFrom };
  return out;
}

// ---------- 1. Résumé ----------
function digest() {
  const iso = S.iso, events = [], shared = {}, fiches = {};
  for (const [id, e] of Object.entries(S.events)) {
    if (!e || typeof e.text !== 'string') continue;
    const st = evStart(e); if (!(evOn(e, iso) || (st > iso && st <= isoPlus(iso, 14)))) continue;
    events.push({ id, type: e.type || 'autre', label: EV_LABEL[e.type] || EV_LABEL.autre, text: e.text, date: st, until: e.until || null, daily: !!e.daily,
      by: PLAYER_NAME[e.by] || '?', going: Object.keys(e.going || {}).filter(isChar),
      acts: e.daily ? Object.entries(e.acts || {}).filter(([, a]) => a && a.text).sort((a, b) => a[1].at - b[1].at)
        .map(([aid, a]) => ({ id: aid, text: a.text, by: a.by, who: Object.keys(a.who || {}).filter(isChar) })) : [] });
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  for (const m of T.MIRROR) {
    const items = [];
    // Activités notées dans l'Iloh avec ce personnage, sur une fiche validée (propre à l'Iloh, ou complément Iloh d'une fiche recopiée).
    for (const x of T.ILOH) {
      if (x === m) continue;
      const e = entryOf(x); if (!e?.done) continue;
      const checked = setOf(e.checked), base = S.days[x] || {};
      for (const [l, ids] of Object.entries(e.withActs || {})) {
        if (!Array.isArray(ids) || !ids.includes(m) || !checked.has(l) || e.withFrom?.[l] || !canShareAct(l)) continue;
        if (T.MIRROR.includes(x) && withOf(base.withActs, l).includes(m)) continue;   // déjà dans Journée RP
        items.push({ kind: 'with', from: x, act: l, others: ids.filter(o => o !== m && typeof o === 'string'), slots: Array.isArray(e.slots?.[l]) ? e.slots[l] : [] });
      }
    }
    for (const ev of events.filter(v => evOn(S.events[v.id], iso))) {
      const e = S.events[ev.id];
      if (ev.daily) ev.acts.filter(a => a.who.includes(m)).forEach(a => items.push({ kind: 'evday', ev: ev.id, aid: a.id, evText: ev.text, text: a.text,
        act: evDayActLabel(e, a), others: a.who.filter(o => o !== m) }));
      else if (ev.going.includes(m)) items.push({ kind: 'ev', ev: ev.id, evText: ev.text, act: evActLabel(e), others: ev.going.filter(o => o !== m) });
    }
    if (items.length) shared[m] = items;
  }
  // Fiches validées du jour : activités où l'on peut dire « J'y participe aussi ».
  for (const x of T.ILOH) {
    const e = entryOf(x); if (!e?.done) continue;
    const acts = [...setOf(e.checked)].filter(canShareAct); if (!acts.length) continue;
    fiches[x] = { player: playerOf(x), acts: acts.map(l => ({ act: l, with: withOf(e.withActs, l), slots: Array.isArray(e.slots?.[l]) ? e.slots[l] : [] })) };
  }
  const joins = Object.entries(S.joins).filter(([, j]) => j && j.day === iso)
    .map(([id, j]) => ({ id, host: j.host, act: j.act, chars: j.chars || [], p: j.p, status: j.status, applied: !!j.applied, via: j.via || null }));
  // Projets en cours : de quoi afficher leur catégorie sur les fiches recopiées (actions ouvertes ou verrouillées, participation du jour).
  const projects = projOn().map(([id, p]) => { const st = projSteps(p), n = projCounts(p), open = projOpenSteps(p, n), named = projNamed(p);
    return { id, title: p.title, named, mode: projMode(p), prog: projCount(p), total: projTotal(p),
      steps: named ? st.map((x, i) => ({ name: x.name, goal: x.goal, n: n[i], open: open[i] })) : [],
      acts: projActsAll(p).map(l => { const t = projTarget(p, l, n), si = st.findIndex(x => x.acts.includes(l));
        // Personnages recopiés pour qui l'action est ouverte à d'autres mais pas à eux (étape réservée).
        const deny = t >= 0 ? T.MIRROR.filter(m => projTarget(p, l, n, m) < 0) : [];
        return { act: l, open: t >= 0, ...(deny.length ? { deny, only: andList(st[t].who.map(nameOf)) } : {}), tag: !named ? '' : t >= 0 ? (si >= 0 && t === si ? `Étape ${si + 1}` : 'Tout le projet') : n[si] >= st[si].goal ? `Étape ${si + 1} terminée` : `Étape ${si + 1} verrouillée` }; }),
      mine: Object.fromEntries(T.MIRROR.map(m => [m, p.contrib?.[m + ':' + iso]?.l]).filter(x => x[1])) }; });
  // Chasse : rangs et oiseaux tenus par le Maître de chasse (valeurs de départ dans les applis tant que rien n'est enregistré),
  // dernière prise rare de chaque chasseur (registres des 4 derniers mois).
  const rare = {};
  for (const [ym, m] of Object.entries(S.ledger)) for (const [id, days] of Object.entries(m || {})) for (const [dd, x] of Object.entries(days || {})) {
    if (!x?.r) continue; const d = `${ym}-${pad(+dd)}`; if (!rare[id] || d > rare[id]) rare[id] = d; }
  const hunt = S.chasse ? { ranks: Object.fromEntries(Object.entries(S.chasse.ranks || {}).map(([k, r]) => [k, typeof r === 'string' ? r : r?.rank]).filter(([, r]) => r)),
    birds: S.chasse.birds || {}, rare } : { ranks: null, birds: null, rare };
  hunt.fem = Object.fromEntries(T.ILOH.map(x => [x, NOMS[x]?.gender === 'f']));
  return { iso, at: Date.now(), events, shared, fiches, joins, projects, hunt, battues: battueList(), todo: { mail: S.mailNew, logi: S.logiOpen },
    ops: S.done, names: Object.fromEntries(T.ILOH.map(x => [x, nameOf(x)])), players: PLAYER_NAME };
}
let digestTimer = 0, lastDigest = '';
const pushDigest = () => { clearTimeout(digestTimer); digestTimer = setTimeout(async () => {
  if (!S) return;
  const d = digest(), j = J({ ...d, at: 0 }); if (j === lastDigest) return; lastDigest = j;
  try { await S.src.doc(`iloh/_live/months/${S.iso}`).set(d); } catch (e) { console.error('pont, résumé :', e.message || e); if (lastDigest === j) lastDigest = ''; setTimeout(pushDigest, 30e3); }
}, 400); };

// ---------- 2. Gestes venus de Journée RP ----------
const news = (to, from, key, text, charId = null) => to && to !== from
  ? S.dst.doc('news/' + key.replace(/\//g, '_')).set({ to, text, charId, key, read: false, from, createdAt: FieldValue.serverTimestamp() }) : null;
const dropNews = key => S.dst.doc('news/' + key.replace(/\//g, '_')).delete().catch(() => {});
async function runOp(carrier, opId, o) {
  const p = playerOf(carrier), iso = S.iso, evRef = S.dst.doc('shared/events');
  if (!p || !o || typeof o !== 'object') return 'geste illisible';
  if (o.day && o.day !== iso) return 'journée passée';
  const ev = typeof o.ev === 'string' ? S.events[o.ev] : null;
  switch (o.op) {
    case 'evGo': {   // participer (ou plus) à un événement
      if (!ev || ev.daily) return 'événement introuvable';
      if (ev.until && ev.until < iso) return 'événement terminé';
      await evRef.update(new FieldPath(o.ev, 'going', carrier), o.on ? p : FieldValue.delete());
      return 'ok';
    }
    case 'evdayAct': {   // proposer une action pour l'événement du jour
      const text = typeof o.text === 'string' ? o.text.trim().replace(/\s+/g, ' ').slice(0, 120) : '';
      if (!ev?.daily || !text) return 'action illisible';
      if (evStart(ev) < iso) return 'événement passé';
      const aid = 'j' + opId.replace(/[^a-z0-9]/gi, '').slice(-10), at = Date.now();
      await evRef.update(new FieldPath(o.ev, 'acts', aid), { text, by: carrier, p, at, who: { [carrier]: p } });
      await Promise.all(PLAYERS.filter(x => x !== p).map(x => news(x, p, `evday:${o.ev}:${aid}:${x}`, `${nameOf(carrier)} propose « ${text} » pour l'événement du jour « ${ev.text} ».`)));
      return 'ok';
    }
    case 'evdayWho': {   // rejoindre (ou quitter) une action de l'événement du jour
      const a = ev?.daily ? ev.acts?.[o.aid] : null;
      if (!a) return 'action introuvable';
      if (evStart(ev) < iso) return 'événement passé';
      if (a.by === carrier) return 'ok';
      await evRef.update(new FieldPath(o.ev, 'acts', o.aid, 'who', carrier), o.on ? p : FieldValue.delete());
      const key = `evday:${o.ev}:${o.aid}:go-${carrier}`;
      if (o.on) await news(playerOf(a.by), p, key, `${nameOf(carrier)} rejoint l'action « ${a.text} » proposée par ${nameOf(a.by)} (${ev.text}).`, a.by);
      else await dropNews(key);
      return 'ok';
    }
    case 'joinAsk': {   // « J'y participe aussi » sur la fiche validée d'un autre joueur
      const host = o.host, e = isChar(host) ? entryOf(host) : null;
      if (!e?.done || !setOf(e.checked).has(o.act) || !canShareAct(o.act)) return 'activité introuvable';
      if (playerOf(host) === p) return 'fiche de ce joueur';
      if (withOf(e.withActs, o.act).includes(carrier)) return 'déjà noté';
      if (Object.values(S.joins).some(j => j && j.day === iso && j.host === host && j.act === o.act && j.status === 'asked' && (j.chars || []).includes(carrier))) return 'déjà demandé';
      const id = 'j' + opId.replace(/[^a-z0-9]/gi, '').slice(-12), at = Date.now();
      await S.dst.doc('joins/' + id).set({ host, act: o.act, chars: [carrier], p, day: iso, at, status: 'asked', via: 'jrp' });
      await news(playerOf(host), p, `join:${id}`, `${nameOf(carrier)} a aussi participé à « ${o.act} » avec ${nameOf(host)}. À accepter sur sa fiche.`, host);
      return 'ok';
    }
    case 'joinCancel': {
      const j = S.joins[o.jid]; if (!j || j.p !== p || j.status !== 'asked') return 'demande introuvable';
      await S.dst.doc('joins/' + o.jid).delete(); await dropNews(`join:${o.jid}`); return 'ok';
    }
    case 'joinAnswer': {   // réponse du joueur de la fiche d'origine (l'ajout est déjà fait sur sa fiche dans Journée RP)
      const j = S.joins[o.jid]; if (!j || j.host !== carrier || j.status !== 'asked') return 'demande introuvable';
      const ok = !!o.ok; await S.dst.doc('joins/' + o.jid).update({ status: ok ? 'ok' : 'no' }); await dropNews(`join:${o.jid}`);
      await news(j.p, p, `join:${o.jid}:${ok ? 'ok' : 'no'}`, ok ? `${nameOf(carrier)} accepte : ${andList((j.chars || []).map(nameOf))} ${(j.chars || []).length > 1 ? 'sont ajoutés' : 'est ajouté·e'} à « ${j.act} ».`
        : `${nameOf(carrier)} n'a pas retenu la participation de ${andList((j.chars || []).map(nameOf))} à « ${j.act} ».`, (j.chars || [])[0] || null);
      return 'ok';
    }
    case 'joinApplied': {   // ajoutée sur la fiche (dans Journée RP) du personnage qui s'est joint
      const j = S.joins[o.jid]; if (!j || j.p !== p || j.status !== 'ok') return 'demande introuvable';
      await S.dst.doc('joins/' + o.jid).update({ applied: true }); return 'ok';
    }
    case 'projDo': {   // participer (ou plus) à un projet de l'Iloh avec une activité de sa catégorie
      const pr = typeof o.pid === 'string' ? S.projects[o.pid] : null; if (!pr || !pr.title) return 'projet introuvable';
      const key = carrier + ':' + iso, cur = pr.contrib?.[key], ref = S.dst.doc('shared/projects');
      if (!o.on) { if (!cur || cur.l !== o.act) return 'ok';
        await ref.update(new FieldPath(o.pid, 'contrib', key), FieldValue.delete()); delete pr.contrib[key];
        if (pr.done && !projAllDone(pr)) { await ref.update(new FieldPath(o.pid, 'done'), null); pr.done = null; }
        return 'ok'; }
      if (pr.done) return 'projet terminé';
      if (cur) return cur.l === o.act ? 'ok' : 'déjà une participation aujourd\'hui';
      const st = projSteps(pr), before = projCounts(pr), si = projTarget(pr, o.act, before, carrier);
      if (si < 0) return !projActsAll(pr).includes(o.act) ? 'action introuvable' : projTarget(pr, o.act, before) >= 0 ? 'étape réservée à d\'autres personnages' : 'étape pas encore débloquée';
      const c = { c: carrier, l: o.act, p, s: si };
      await ref.update(new FieldPath(o.pid, 'contrib', key), c); (pr.contrib ||= {})[key] = c;
      const pnews = (kind, text) => Promise.all(PLAYERS.filter(x => x !== p).map(x => news(x, p, `proj:${o.pid}:${kind}:${x}`, text)));
      const n = projCounts(pr);
      if (projAllDone(pr, n)) { pr.done = Date.now(); await ref.update(new FieldPath(o.pid, 'done'), pr.done);
        await pnews('fin', `Projet « ${pr.title} » terminé grâce à ${andList(projWho(pr).map(nameOf))} !`); return 'ok'; }
      if (projNamed(pr)) { const open = projOpenSteps(pr, n);
        for (const [i, x] of st.entries()) if (before[i] < x.goal && n[i] >= x.goal) { const next = projMode(pr) === 'suite' ? st.findIndex((y, j) => open[j]) : -1;
          await pnews('etape' + i, `Projet « ${pr.title} » : étape « ${x.name} » terminée${next >= 0 ? `, l'étape « ${st[next].name} » est débloquée` : ''} (${projCount(pr)}/${projTotal(pr)}).`); } }
      return 'ok';
    }
    case 'battue': {   // s'inscrire (ou se désinscrire) à une chasse de groupe de la semaine
      const b = battueOf(o.hid); if (!b || !battuesFrom(iso).some(x => x.hid === b.hid)) return 'chasse introuvable';
      const cur = S.battues[b.hid]?.[carrier], ref = S.dst.doc('shared/battues');
      if (!o.on) { if (cur) { await ref.update(new FieldPath(b.hid, carrier), FieldValue.delete()); delete S.battues[b.hid][carrier]; } return 'ok'; }
      if (cur) return 'ok';
      const before = Object.keys(S.battues[b.hid] || {}).filter(isChar), v = { p, at: Date.now() };
      await ref.set({ [b.hid]: { [carrier]: v } }, { merge: true }); (S.battues[b.hid] ||= {})[carrier] = v;
      await Promise.all([...new Set(before.map(playerOf).filter(x => x && x !== p))].map(x =>
        news(x, p, `battue:${b.hid}:${carrier}:${x}`, `${nameOf(carrier)} rejoint la chasse de groupe de ${battueTxt(b)}.`, carrier)));
      return 'ok';
    }
    default: return 'geste inconnu';
  }
}
let opsBusy = Promise.resolve();
const opsOf = (id, month) => { const e = month?.[S.day]; return e && typeof e.ilohOps === 'object' ? e.ilohOps : {}; };
function onJrpMonth(id, month) {
  const ops = opsOf(id, month);
  for (const [opId, o] of Object.entries(ops).sort((a, b) => (a[1]?.at || 0) - (b[1]?.at || 0))) {
    if (opId in S.done || S.running.has(opId)) continue;
    S.running.add(opId);
    opsBusy = opsBusy.then(async () => {
      let r; try { r = await runOp(id, opId, o); } catch (e) { r = 'erreur : ' + (e.message || e); }
      S.done[opId] = r; S.running.delete(opId);
      await S.dst.doc(`pont/ops-${S.iso}`).set({ [opId]: r }, { merge: true }).catch(() => {});
      log(`${nameOf(id)} : ${o?.op} → ${r}`); pushDigest();
    });
  }
}

// ---------- Écoute ----------
function start(src, dst, today) {
  stop();
  const iso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`, ym = iso.slice(0, 7), day = String(today.getDate());
  S = { src, dst, iso, ym, day, battues: {}, battueNewsDone: false, events: {}, projects: {}, chasse: null, ledger: {}, joins: {}, days: {}, extras: {}, mailNew: 0, logiOpen: 0, done: {}, running: new Set(), subs: [] };
  const sub = (label, ref, fn) => S.subs.push(ref.onSnapshot(s => { try { fn(s); } catch (e) { console.error('pont,', label, e.message || e); } pushDigest(); },
    e => console.error('pont,', label, e.message || e)));
  sub('événements', dst.doc('shared/events'), s => { S.events = s.data() || {}; });
  sub('projets', dst.doc('shared/projects'), s => { S.projects = s.data() || {}; });
  sub('chasses de groupe', dst.doc('shared/battues'), s => { S.battues = s.data() || {};
    if (!S.battueNewsDone) { S.battueNewsDone = true; battueNews().catch(e => console.error('pont, nouvelles des chasses', e.message || e)); } });
  sub('chasse', dst.doc('shared/chasse'), s => { S.chasse = s.exists ? s.data() : null; });
  for (let i = 0; i < 4; i++) { const d = new Date(today.getFullYear(), today.getMonth() - i, 1), m = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    sub('registre ' + m, dst.doc('shared/chasse-' + m), s => { S.ledger[m] = s.data() || {}; }); }
  sub('participations', dst.collection('joins').where('day', '==', iso), s => { S.joins = Object.fromEntries(s.docs.map(x => [x.id, x.data()])); });
  sub('boîte', dst.collection('mailbox').where('status', '==', 'new'), s => { S.mailNew = s.size; });
  sub('logistique', dst.collection('requests').where('status', 'in', ['pending', 'preparing']), s => { S.logiOpen = s.size; });
  for (const id of T.ILOH) sub('fiche ' + id, dst.doc(`days/${id}/months/${ym}`), s => { S.days[id] = (s.data() || {})[day] || null; });
  for (const id of T.MIRROR) sub('compléments ' + id, dst.doc(`extras/${id}/months/${ym}`), s => { S.extras[id] = (s.data() || {})[day] || null; });
  // Wrap : résumé de l'année dans l'Iloh des Khurdans recopiés (écrit par l'appli Iloh), relayé tel quel dans Journée RP.
  const wy = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
  S.subs.push(dst.doc(`shared/wrapjrp-${wy}`).onSnapshot(s => { if (!s.exists) return;
    const v = Object.fromEntries(Object.entries(s.data() || {}).filter(([id]) => T.MIRROR.includes(id)));
    src.doc(`iloh/_live/months/wrap-${wy}`).set(v).then(() => log(`wrap ${wy} relayé (${Object.keys(v).length} personnages)`)).catch(e => console.error('pont, wrap', e.message || e)); },
    e => console.error('pont, wrap', e.message || e)));
  // Gestes notés dans Journée RP (d'abord ceux déjà traités, pour ne rien refaire après un redémarrage).
  dst.doc(`pont/ops-${iso}`).get().then(s => {
    Object.assign(S.done, s.data() || {});
    for (const id of T.MIRROR) S.subs.push(src.doc(`days/${id}/months/${ym}`).onSnapshot(s => onJrpMonth(id, s.data()), e => console.error('pont, gestes', id, e.message || e)));
  }).catch(e => console.error('pont, démarrage', e.message || e));
  log(`journée du ${iso}`);
}
function stop() { if (S) S.subs.forEach(u => { try { u(); } catch {} }); S = null; lastDigest = ''; }

module.exports = { start, stop, digest: () => S && digest(), _state: () => S };
