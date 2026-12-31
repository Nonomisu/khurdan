
// ---------- Persistance : ce que sync.js lit et enregistre dans Firestore ----------
// Journée d'un personnage (champs enregistrés ; le reste de state[id] ne sert qu'à l'affichage).
const ENTRY_KEYS = ['withFrom', 'mood', 'checked', 'specials', 'slots', 'places', 'region', 'zone', 'trip', 'done', 'doneAt', 'phys', 'physNote',
  'details', 'mental', 'stateNotes', 'nightStates', 'nightNote', 'nightNotes', 'huntSet', 'faits', 'dayEvents', 'infos', 'violet', 'contractOff', 'discordMsg', 'withActs', 'joinedOf', 'huntCrew', 'huntRes', 'battue'];
const freshEntry = () => ({ mood:'', checked:new Set(), specials:[], slots:{}, places:new Set(), done:false, phys:new Set(), mental:new Set(), stateNotes:{}, nightStates:new Set() });
// Firestore ne connaît ni les Set ni les Date : on les encode.
const enc = v => v instanceof Set ? { $set: [...v].map(enc) } : v instanceof Date ? { $date: v.toISOString() }
  : Array.isArray(v) ? v.map(enc)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, enc(x)]))
  : v === undefined ? null : v;
const dec = v => Array.isArray(v) ? v.map(dec)
  : v && typeof v === 'object' ? (Array.isArray(v.$set) ? new Set(v.$set.map(dec)) : typeof v.$date === 'string' ? new Date(v.$date)
    : typeof v.toDate === 'function' ? v.toDate() : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])))
  : v;
const replaceObj = (target, src) => { Object.keys(target).forEach(k => delete target[k]); Object.assign(target, src || {}); };
const replaceArr = (target, src) => { target.length = 0; (src || []).forEach(x => target.push(x)); };
const owns = id => C.find(c => c.id === id)?.player === me && !isMirror(id);
// Activités et lieux privés : jamais copiés dans l'encart public « Aujourd'hui » des fiches.
const isPrivateAct = a => /^Sexe avec /i.test(a);

const entryOf = id => {
  const s = state[id], o = {};
  ENTRY_KEYS.forEach(k => { if (s[k] !== undefined) o[k] = s[k]; });
  // La nuit chaude n'est pas sur la fiche (lue par tout le groupe) : elle est dans l'espace du couple.
  o.rp = rpPlayed[id] || null;
  o.calmWith = calmBy[id]?.with || null;
  return enc(o);
};
const isEmptyVal = v => v === '' || v === false || v === null || v === undefined || (Array.isArray(v) && !v.length)
  || (v && typeof v === 'object' && (Array.isArray(v.$set) ? !v.$set.length : !Object.keys(v).length));
const meaningful = e => !!e && (e.night?.hot || Object.entries(e).some(([k, v]) => k !== 'night' && !isEmptyVal(v)));
const applyEntry = (id, e) => {
  const s = state[id];
  ENTRY_KEYS.forEach(k => delete s[k]);
  const d = dec(e || {}); delete d.night; delete d.rp; delete d.calmWith;
  Object.assign(s, freshEntry(), d);
  // Anciennes fiches : le moral était rangé avec l'état physique.
  MORAL.forEach(m => { if (s.phys?.has?.(m)) { s.phys.delete(m); s.mental.add(m); } });
};
const charDocOf = c => enc({ addedActs: c.addedActs || [], removedActs: [...(c.removedActs || [])],
  addedRegions: [...(c.added || [])], customPlaces: c.customPlaces || [], customCats: c.customCats || [], actCat: c.actCat || {}, catNames: c.catNames || {} });
const applyChar = (c, d) => {
  if (!d) return;
  (d.addedActs || []).forEach(a => { if (!allActs(c).includes(a)) (c.acts.quotidien ||= []).push(a); });
  c.addedActs = [...(d.addedActs || [])];
  c.removedActs = new Set(d.removedActs || []);
  (d.addedRegions || []).forEach(r => { if (REGIONS[r] && !c.regions.includes(r)) { c.regions = REGION_ORDER.filter(x => x === r || c.regions.includes(x)); (c.added ||= new Set()).add(r); } });
  c.customPlaces = [...(d.customPlaces || [])];
  c.customPlaces.forEach(p => { PLACE_REGION[p.name] ||= p.region; if (p.zone) ZONE_OF[p.name] ||= p.zone; if (!c.places.includes(p.name)) c.places.push(p.name); });
  c.customCats = [...(d.customCats || [])]; c.actCat = { ...(d.actCat || {}) }; c.catNames = { ...(d.catNames || {}) }; applyActLayout(c);
};
const globalOf = () => enc({ alerts, events: EVENTS, arcs: ARCS, arcSeq,
  milestones: MILESTONES, contracts: CONTRACTS, workdays: WORKDAYS });
const applyGlobal = g => {
  const d = dec(g || {});
  if ('alerts' in d) replaceObj(alerts, d.alerts);
  if ('events' in d) replaceArr(EVENTS, d.events);
  if ('arcs' in d) replaceObj(ARCS, d.arcs);
  if ('arcSeq' in d) arcSeq = Math.max(arcSeq, d.arcSeq || 1);
  if ('milestones' in d) replaceObj(MILESTONES, d.milestones);
  if ('contracts' in d) replaceObj(CONTRACTS, d.contracts);
  if ('workdays' in d) replaceObj(WORKDAYS, d.workdays);
};
const dayOf = () => enc({ calm: calmBy, rp: rpPlayed });

// ---------- Espace privé des couples (couples/{couple}/…) : lisible par les deux joueurs du couple seulement ----------
// Couples qui ont l'option nuit chaude ; identifiant = les deux personnages, triés, séparés par un tiret.
const COUPLES = PAIRS.filter(p => p.every(hasHot)).map(p => { const chars = [...p].sort(); return { id: chars.join('-'), chars, players: [...new Set(chars.map(playerOf))], mirror: chars.some(isMirror) }; });
const myCouples = () => COUPLES.filter(k => k.players.includes(me));
const COUPLE_NIGHT = {};   // id → { clé du jour → { hot, with } } : nuits chaudes passées (historique, wrap)
const attachNight = (id, key) => { const n = COUPLE_NIGHT[id]?.[key]; if (!n) return; const h = HISTORY[id] ||= {}; (h[key] ||= {}).night = n; };
// Journée du couple : nuits chaudes, « se protège », coquillage offert.
const coupleDayOf = k => enc({
  nights: Object.fromEntries(k.chars.map(x => [x, nightsBy[x]?.hot ? { hot: true, with: nightsBy[x].with ?? null } : null])),
  protect: Object.fromEntries(k.chars.map(x => [x, !!state[x].protect])),
  shell: Object.fromEntries(k.chars.map(x => [x, !!state[x].shell])) });
const applyCoupleDay = (k, d) => {
  d = dec(d || {});
  if (d.nights) k.chars.forEach(x => { if (d.nights[x]?.hot) nightsBy[x] = { hot: true, with: d.nights[x].with ?? null }; else delete nightsBy[x]; });
  if (d.protect) k.chars.forEach(x => { state[x].protect = !!d.protect[x]; });
  if (d.shell) k.chars.forEach(x => { state[x].shell = !!d.shell[x]; });
};
// Réglages durables du couple : amants (PNJ) et dernier choix « se protège ».
const ownProtectKey = (k, key) => k.chars.some(x => key === x || key.startsWith('pnj:' + x + ':'));
const coupleStateOf = k => enc({
  lovers: Object.fromEntries(k.chars.map(x => [x, LOVERS[x] || []])),
  protect: Object.fromEntries(Object.entries(lastProtect).filter(([key]) => ownProtectKey(k, key))) });
const applyCoupleState = (k, d) => {
  d = dec(d || {});
  if (d.lovers) k.chars.forEach(x => { LOVERS[x] = [...(d.lovers[x] || [])]; });
  if (d.protect) { Object.keys(lastProtect).filter(key => ownProtectKey(k, key)).forEach(key => delete lastProtect[key]); Object.assign(lastProtect, d.protect); }
};
// Heure de création d'une nouvelle venue de Firestore (horodatage serveur, ou texte ISO dans les tests).
const newsAt = n => n.createdAt?.toMillis?.() ?? (n.createdAt ? Date.parse(n.createdAt) : null);
const applyDay = g => {
  const d = dec(g || {});
  if ('rp' in d) replaceObj(rpPlayed, d.rp);
  if ('calm' in d) { const was = new Set(Object.keys(calmBy)); replaceObj(calmBy, d.calm); C.forEach(c => { if (calmBy[c.id] || was.has(c.id)) syncCalmState(c.id); }); }
};
// Encart public « Aujourd'hui » : humeur, activités publiques et lieu, seulement une fois la journée validée.
const todayOf = id => {
  const s = state[id]; if (!s.done) return null;
  const place = [...s.places].find(pl => !PRIVATE_PLACES[pl]) || (s.zone && zoneOf(s)?.label) || (s.region && REGIONS[s.region]?.label) || '';
  return { mood: s.mood || '', activities: [...s.checked].filter(a => !isPrivateAct(a)), place };
};
const dayNum = String(rpDay.getDate());
const curYm = `${rpDay.getFullYear()}-${String(rpDay.getMonth() + 1).padStart(2, '0')}`;
let typingDirty = false;
// Données reçues d'un autre joueur : réaffichage, sauf pendant une saisie de texte (repris quand on quitte le champ).
// Une case à cocher ou un bouton qui garde le focus (Firefox) ne bloque pas le réaffichage.
// Une liste déroulante ouverte (#lst) compte comme une saisie.
const isTyping = f => f && (f.id === 'lst' || document.getElementById('view').contains(f)
  && (f.tagName === 'TEXTAREA' || f.tagName === 'SELECT' || (f.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset|range|color)$/.test(f.type))));
// Texte tapé mais pas encore publié (nouvelle, projet, message, commande…) : gardé quand la page se réaffiche parce qu'un autre
// joueur a fait quelque chose. Un champ dont la valeur enregistrée a changé entre-temps montre la nouvelle valeur.
const draftFields = () => { const n = {};
  return [...document.querySelectorAll('#view input, #view textarea, #view select')].filter(f => !/^(button|submit|reset|file|hidden|image)$/.test(f.type)).map(f => {
    const tick = /^(checkbox|radio)$/.test(f.type), sel = f.tagName === 'SELECT', opt = sel ? ([...f.options].find(o => o.defaultSelected) || f.options[0]) : null;
    const base = f.id || [f.tagName, f.name, f.type, tick ? f.value : '', f.placeholder || '', ...Object.entries(f.dataset).map(([k, v]) => k + '=' + v)].join('|');
    const key = base + '#' + (n[base] = (n[base] || 0) + 1);
    return { f, key, tick, was: tick ? f.defaultChecked : sel ? opt?.value ?? '' : f.defaultValue, now: tick ? f.checked : f.value }; }); };
const keepDrafts = render => {
  const page = current, L = draftFields().filter(x => x.now !== x.was); render(); if (!L.length || page !== current) return;
  const by = Object.fromEntries(draftFields().map(x => [x.key, x]));
  L.forEach(x => { const y = by[x.key]; if (!y || y.was !== x.was || y.now === x.now) return;
    if (x.tick) y.f.checked = x.now; else y.f.value = x.now;
    const d = y.f.closest('details'); if (d && !d.open && y.f.tagName !== 'SELECT' && !x.tick) d.open = true; });
};
// Champs qui attendent un bouton (« Ajouter », « Publier »…) : le reste de la fiche s'enregistre tout seul.
const hasDraft = () => draftFields().some(x => !x.tick && x.f.tagName !== 'SELECT' && x.now !== x.was && x.now.trim() && (!C.some(c => c.id === current) || /^(special|place|newcat|lover-new|rename)-/.test(x.f.id)));
let pointerDown = false;
document.addEventListener('pointerdown', () => { pointerDown = true; }, true);
// « pointercancel » : le doigt a fait défiler la page, le navigateur n'enverra pas de « pointerup ».
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { pointerDown = false; if (typingDirty) setTimeout(rerender, 0); }, true));
const rerender = () => {
  if (isTyping(document.activeElement)) { typingDirty = true; return; }
  // Jamais entre l'appui et le relâchement : la fiche serait remplacée sous le pointeur et le clic tomberait à côté.
  if (pointerDown) { typingDirty = true; return; }
  typingDirty = false; renderNav(); keepDrafts(renderPage);
};
const renderPage = () => { current === 'home' ? renderHome() : current === 'events' ? renderEvents() : current === 'iloh' ? renderIloh() : current === 'search' ? null : current === 'projets' ? renderProjects() : current === 'tableau' ? renderBoard() : current === 'evjour' ? renderEvDay() : current === 'shagai' ? renderShagai() : current === 'logistique' ? renderLogi() : current === 'potions' ? renderPotions() : current === 'chasse' ? renderMaster() : current === 'steppe' ? renderSteppe() : current === 'battues' ? renderBattues() : renderChar(current);
};
document.addEventListener('focusout', () => setTimeout(() => { if (typingDirty && !pointerDown) rerender(); }, 0));

window.RP_APP = {
  ids: C.map(c => c.id),
  owned: () => C.filter(c => c.player === me && !c.mirror).map(c => c.id),   // les fiches recopiées de Journée RP ne s'écrivent pas d'ici
  setMe: m => { me = m; },
  isPlayer: p => PLAYERS.some(x => x.id === p),
  playerOf: id => C.find(c => c.id === id)?.player || null,
  iso: isoDay(rpDay), ym: curYm, day: dayNum,
  meaningful,
  hydrate: ({ global, day, chars, news }) => {
    applyGlobal(global); applyDay(day);
    C.forEach(c => applyChar(c, chars[c.id]));
    replaceArr(NEWS, (news || []).map(n => ({ to: n.to, text: n.text, charId: n.charId, key: n.key, read: !!n.read, at: newsAt(n) })));
  },
  // data : { '30': entrée, … } d'un document days/{id}/months/{AAAA-MM}
  applyMonth: (id, ym, data, withToday) => {
    const [y, m] = ym.split('-').map(Number);
    const h = HISTORY[id] ||= {};
    Object.entries(data || {}).forEach(([d, e]) => { const key = `${y}-${m}-${+d}`; h[key] = dec(e); attachNight(id, key); });
    if (withToday && ym === curYm && data?.[dayNum]) applyEntry(id, data[dayNum]);
  },
  applyGlobal, applyDay,
  couples: () => COUPLES, myCouples,
  // data : { '30': { nights, protect, shell }, … } d'un document couples/{couple}/months/{AAAA-MM}
  applyCoupleMonth: (cid, ym, data, withToday) => {
    const k = COUPLES.find(x => x.id === cid); if (!k) return;
    const [y, m] = ym.split('-').map(Number);
    Object.entries(data || {}).forEach(([d, v]) => {
      const key = `${y}-${m}-${+d}`, nights = dec(v)?.nights || {};
      k.chars.forEach(x => { (COUPLE_NIGHT[x] ||= {})[key] = nights[x]?.hot ? { hot: true, with: nights[x].with ?? null } : null; attachNight(x, key);
        if (!nights[x]?.hot && HISTORY[x]?.[key]) delete HISTORY[x][key].night; });
    });
    if (withToday && ym === curYm) applyCoupleDay(k, data?.[dayNum]);
  },
  applyCoupleState: (cid, d) => { const k = COUPLES.find(x => x.id === cid); if (k) applyCoupleState(k, d); },
  mirrors: () => C.filter(c => c.mirror).map(c => c.id),
  // Fiche recopiée + compléments Iloh (forme enregistrée : ensembles en { $set: [...] }).
  mergeExtra: (id, e, x) => {
    if (!x || (!x.added?.length && !Object.keys(x.withActs || {}).length && !Object.keys(x.huntCrew || {}).length)) return e;
    const out = JSON.parse(JSON.stringify(e || {})), c = C.find(k => k.id === id), set = new Set(out.checked?.$set || []);
    (x.added || []).forEach(l => { set.add(l); if (!allActs(c).includes(l)) { out.specials ||= []; if (!out.specials.includes(l)) out.specials.push(l); } });
    out.checked = { $set: [...set] };
    if (x.slots) out.slots = { ...(out.slots || {}), ...x.slots };
    out.withActs = { ...(out.withActs || {}), ...(x.withActs || {}) };
    if (x.withFrom) out.withFrom = { ...(out.withFrom || {}), ...x.withFrom };
    if (x.joinedOf && Object.keys(x.joinedOf).length) out.joinedOf = { ...(out.joinedOf || {}), ...x.joinedOf };
    if (x.huntCrew && Object.keys(x.huntCrew).length) out.huntCrew = { ...(out.huntCrew || {}), ...x.huntCrew };
    return out;
  },
  applyRequests: list => { Object.keys(REQUESTS).forEach(k => delete REQUESTS[k]); list.forEach(({ id, ...r }) => { REQUESTS[id] = r; }); },
  applyIloh: d => { if (d?.guests) { Object.keys(ILOH_GUESTS).forEach(k => delete ILOH_GUESTS[k]); Object.assign(ILOH_GUESTS, d.guests); } },
  applyJoins: list => { Object.keys(JOINS).forEach(k => delete JOINS[k]); list.forEach(({ id, ...j }) => { JOINS[id] = j; }); applyJoins(); },
  applyShagai: list => { Object.keys(SHAGAI).forEach(k => delete SHAGAI[k]); list.forEach(({ id, ...d }) => { SHAGAI[id] = d; }); },
  applyMail: list => { Object.keys(MAIL).forEach(k => delete MAIL[k]); list.forEach(({ id, ...m }) => { MAIL[id] = m; }); },
  applyCountdown: d => { COUNTDOWN = d && (d.off || d.end) ? d : null; },
  // Fiche de personnage : null si elle n'a jamais été remplie ; réaffichée seulement si elle est à l'écran.
  applyFiche: (id, d) => { if (!ficheApply(id, d)) return; if (current === id && state[id].view === 'fiche') rerender(); if (id === invView.id) invPaint(); window.RP_JEU?.refresh?.(id); },
  // Vrai si la capture a changé ; réaffichée seulement si la fiche est à l'écran.
  applyShot: (id, img) => { const had = SHOTS[id] || null; SHOTS[id] = img || null; return had !== SHOTS[id]; },
  shotShown: id => { if (current === id) rerender(); },
  shotSig: id => SHOTS[id] ? '|capture:' + SHOTS[id].length + ':' + SHOTS[id].slice(-24) : '',
  applyCornes: d => { Object.keys(CORNES).forEach(k => delete CORNES[k]); Object.assign(CORNES, d || {}); },   // messages de la corne archivés
  applyBoard: d => { BOARD.notes = d?.notes || {}; BOARD.discordMsg = d?.discordMsg || null; },
  applyPotions: d => { POT = d; invPaint(); },
  applyInv: d => { INV = d || {}; invPaint(); Object.keys(MJ.state()).forEach(id => window.RP_JEU?.refresh?.(id)); },   // inventaires des personnages
  invSeed, potName,
  applySteppe: d => { STEPPE = d; },
  applyChasse: d => { CHASSE = d; },
  applyLedger: (ym, d) => { LEDGER[ym] = d || {}; ledgerVer++; huntLedgerSync(); },
  applyProjects: d => { Object.keys(PROJECTS).forEach(k => delete PROJECTS[k]); Object.assign(PROJECTS, d || {}); },
  applyEvents: d => { Object.keys(GROUP_EVENTS).forEach(k => delete GROUP_EVENTS[k]); Object.assign(GROUP_EVENTS, d || {}); },
  applyMj: d => { MJ.setRights(d); if (current === 'home') rerender(); },   // qui peut être MJ (players/{id}.mj)
  applyPartie: d => { MJ.apply(d); },   // fiches de jeu temporaires du MJ (dev/jeu-mj-part.js)
  applyBattues: d => { BATTUES = d || {}; battueApply(); },
  applyNews: (list, gone = []) => {
    NEWS.forEach(n => { if (gone.includes(n.key)) n.read = true; });
    list.forEach(n => {
      const x = NEWS.find(o => o.key === n.key);
      if (x) x.read = !!n.read; else NEWS.unshift({ to: n.to, text: n.text, charId: n.charId, key: n.key, read: !!n.read, at: newsAt(n) || Date.now() });
    });
  },
  snapshot: () => {
    const mine = C.filter(c => c.player === me);
    return {
      global: globalOf(), day: dayOf(),
      // Couples recopiés de Journée RP : lus ici, écrits seulement par le service du VPS.
      couples: Object.fromEntries(myCouples().filter(k => !k.chars.some(isMirror)).map(k => [k.id, { day: coupleDayOf(k), state: coupleStateOf(k) }])),
      entries: Object.fromEntries(mine.map(c => [c.id, entryOf(c.id)])),
      chars: Object.fromEntries(mine.map(c => [c.id, charDocOf(c)])),
      today: Object.fromEntries(mine.map(c => [c.id, todayOf(c.id)])),
      news: NEWS.filter(newsReady).map(n => ({ to: n.to, text: n.text, charId: n.charId, key: n.key, read: !!n.read })),
    };
  },
  rerender,
  // Quelque chose serait coupé par un rechargement : saisie en cours, texte pas encore publié, fiche en modification, fenêtre du MJ ou inventaire ouverts, envoi Discord.
  busy: () => isTyping(document.activeElement) || hasDraft() || fpEdit.size > 0 || !!document.querySelector('.mj-win, dialog[open]') || Object.values(discordState).includes('sending'),
  bar: (text, buttons) => appBar(text, buttons),
  start: () => { if (!openFromLink()) go('home'); },
};

// Bandeau en haut de l'écran : un message et ses boutons [texte, action] ; un appui le ferme.
const appBar = (text, buttons) => {
  const bar = document.createElement('div'); bar.className = 'update-bar'; bar.setAttribute('role', 'status');
  bar.style.cssText = 'position:fixed;z-index:9999;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);width:max-content;max-width:min(34rem,calc(100vw - 24px));display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:center;padding:.55rem .9rem;border-radius:12px;background:#1b2333;color:#f0e6d6;border:1px solid #c9ae8f;box-shadow:0 6px 18px rgba(0,0,0,.45);font-size:.92rem;text-align:center;overflow-wrap:anywhere';
  const p = document.createElement('span'); p.textContent = text; bar.append(p);
  buttons.forEach(([label, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.style.cssText = 'font:inherit;font-weight:600;color:#1b2333;background:#c9ae8f;border:0;border-radius:999px;padding:.35rem .8rem;min-height:40px;cursor:pointer';
    b.addEventListener('click', () => { bar.remove(); fn(); }); bar.append(b); });
  document.body.append(bar); return bar;
};

// ---------- Mise à jour de l'appli : un téléphone qui la garde ouverte des jours entiers charge quand même la dernière version ----------
// En revenant sur l'appli (et toutes les 10 min), on relit index.html : si app.js a changé, on recharge
// (au retour sur l'appli, sauf texte en cours de saisie) ou on propose « Mettre à jour » dans un bandeau.
(() => {
  const mine = () => document.querySelector('script[src*="app.js?v="]')?.getAttribute('src');
  let shown = false, last = 0;
  const typing = () => { const a = document.activeElement;
    return !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(a.type))) && !!a.value; };
  const reload = async () => { try { await window.RP_SYNC?.saveNow?.(); } catch {} location.reload(); };
  const check = async wake => {
    if (Date.now() - last < 60e3) return; last = Date.now();
    const cur = mine(); if (!cur) return;
    let html; try { html = await (await fetch('index.html?maj=' + Date.now(), { cache: 'no-store' })).text(); } catch { return; }
    const m = html.match(/src="(app\.js\?v=[^"]+)"/); if (!m || m[1] === cur) return;
    if (wake && !typing()) return reload();
    if (shown) return; shown = true;
    appBar('Une nouvelle version de l’appli est disponible.', [['Mettre à jour', reload]]);
  };
  window.RP_UPDATE = { check: w => { last = 0; return check(w); } };   // pour les tests
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(true); });
  addEventListener('pageshow', e => { if (e.persisted) check(true); });
  setInterval(() => check(false), 10 * 60e3);
  setTimeout(() => check(false), 30e3);
})();
