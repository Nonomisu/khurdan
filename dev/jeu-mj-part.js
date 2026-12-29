
// ---------- Fiche de jeu du MJ : version temporaire des fiches de jeu, le temps d'un événement ----------
// Document shared/partie : une entrée par fiche ouverte, supprimée par « Fin d'utilisation ».
//   { [perso]: { gm: joueur MJ, at, ms: dernier geste (heure), max, pv, sh: bouclier, dest: points de destin,
//                eff: { id: { n: nom, k: 'bon' | 'mauvais', t: tours restants, at } }, inv: { id: { n: nom, q: quantité, u: consommés, at } },
//                used: { clé: nombre } (objets de l'inventaire du personnage utilisés pendant l'événement),
//                last: { k: 'degats' | 'soin' | 'bouclier' | 'autre', txt, at } } }
// Seul le MJ qui a ouvert la fiche la modifie ; le joueur du personnage la voit en direct. La fiche de départ (ficheJeu) n'est jamais touchée.
// L'inventaire, lui, est celui du personnage, en direct (invRows, invUse de l'appli) : un usage noté par le MJ y est décompté pour de bon.
// « inv » ne garde que les objets ajoutés par le MJ, le temps de l'événement (dans une appli sans inventaire : une copie de la fiche).
// Module autonome (classes mj-, styles dans dev/jeu-mj.css) pour être repris tel quel dans une autre appli de groupe.
const MJ = (() => {
  let P = {}, sig = '{}', late = false, down = false, confirmKey = null, confirmT = null;
  const ui = { open: false, pick: false, cur: null, draft: {}, kind: {}, base: {}, die: null };   // die : dernier dé lancé, sur cet appareil seulement
  const root = Object.assign(document.createElement('div'), { className: 'mj-root' });
  document.body.appendChild(root);

  const STALE = 12 * 3600e3;   // fiche sans geste depuis 12 h : un autre MJ peut la reprendre
  const PRESETS = [['Paralysie', 'mauvais'], ['Poison', 'mauvais'], ['Saignement', 'mauvais'], ['Peur', 'mauvais'], ['Boost de confiance', 'bon'], ['Inspiration', 'bon']];
  const STATS = [['con', 'Constitution', '#4f7fe0'], ['for', 'Force', '#e0794f'], ['dex', 'Dextérité', '#9bc46a'], ['agi', 'Agilité', '#e3a24f'], ['int', 'Intelligence', '#a08ee6'], ['eru', 'Magie', '#8cc8d0'], ['cha', 'Charisme', '#d98aab']];
  const h = v => esc(String(v ?? ''));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const int = (v, lo, hi) => { const n = parseInt(String(v ?? '').trim(), 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };
  const sheet = id => { try { return typeof ficheJeu === 'function' ? ficheJeu(id) : null; } catch { return null; } };
  const signed = v => typeof v === 'number' ? (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) : h(v ?? '—');
  const rows = o => Object.entries(o || {}).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  const who = p => PLAYER_NAME[p] || 'un autre joueur';
  const RIGHTS = {};   // réglages de l'admin (players/{id}.mj), sinon la valeur par défaut de PLAYERS
  const allowed = p => RIGHTS[p] ?? !!PLAYERS.find(x => x.id === p)?.mj;
  const isGm = id => P[id]?.gm === me;
  const byName = (a, b) => nameOf(a).localeCompare(nameOf(b), 'fr');
  const asGm = () => Object.keys(P).filter(id => isChar(id) && isGm(id)).sort(byName);
  const asPlayer = () => Object.keys(P).filter(id => isChar(id) && !isGm(id) && playerOf(id) === me).sort(byName);
  const mine = () => [...asGm(), ...asPlayer()];

  // ---------- Écriture : champ par champ (null = supprimé), affichée tout de suite ----------
  const merge = (a, b) => { const o = { ...(a || {}) }; Object.entries(b).forEach(([k, v]) => { if (v === null) delete o[k]; else o[k] = v && typeof v === 'object' ? merge(o[k], v) : v; }); return o; };
  const stable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);   // Firestore change l'ordre des clés
  const write = patch => { P = merge(P, patch); sig = stable(P); window.RP_SYNC?.partieSet?.(patch); render(); };
  const edit = (id, f, k, txt) => { if (!isGm(id)) return; const at = Date.now(); write({ [id]: { ...f, ms: at, last: { k, txt, at } } }); };

  // Valeurs de départ, lues dans la fiche de jeu du personnage (PDV, points de destin, inventaire).
  const live = typeof invRows === 'function' && typeof invUse === 'function';
  const seedOf = f => { const max = int(f?.pv, 1, 999), inv = {};
    if (!live) (f?.inv || []).filter(x => x?.n).forEach((x, i) => { inv['f' + i] = { n: String(x.n), q: int(x.q, 0, 999) ?? 1, at: i }; });
    return { ...(max ? { max, pv: max } : {}), dest: int(f?.destin, 0, 99) ?? 0, inv }; };
  const start = id => { const at = Date.now(), f = sheet(id); if (f === undefined) wait.add(id); watch(id);
    write({ [id]: { gm: me, at, ms: at, sh: 0, eff: {}, ...seedOf(f) } }); };
  // Fiches chargées à la demande (RP_SYNC.watchFiche) : à l'arrivée, on complète une fiche ouverte entre-temps, sans toucher à ce que le MJ a déjà réglé.
  const wait = new Set(), watched = new Set();
  const watch = id => { if (!watched.has(id) && window.RP_SYNC?.watchFiche) { watched.add(id); RP_SYNC.watchFiche(id); } };
  const refresh = id => {
    const f = sheet(id), s = P[id];
    if (wait.has(id) && f !== undefined) { wait.delete(id);
      if (f && isGm(id)) { const { max, pv, dest, inv } = seedOf(f); return write({ [id]: { ...(max && !s.max ? { max, pv } : {}), ...(s.dest ? {} : { dest }), inv } }); } }
    if (s) render(); else fillSlots();
  };
  const hit = (id, k, n) => {
    const s = P[id], pl = n > 1 ? 's' : '';
    if (k === 'degats') { const abs = Math.min(s.sh || 0, n), pv = Math.max(0, s.pv - (n - abs));   // le bouclier encaisse d'abord
      return edit(id, { sh: (s.sh || 0) - abs, pv }, k, `−${n} : ${abs ? `${abs} sur le bouclier, ` : ''}${s.pv - pv} PDV perdu${s.pv - pv > 1 ? 's' : ''}`); }
    if (k === 'soin') { const pv = Math.min(s.max, s.pv + n); return edit(id, { pv }, k, `+${pv - s.pv} PDV (soin)`); }
    edit(id, { sh: Math.min(999, (s.sh || 0) + n) }, k, `+${n} point${pl} de bouclier`);
  };

  // ---------- Dé de 0 à 999 : un appui lance, un autre relance ; le résultat prend la place du titre de la fenêtre ----------
  const DIE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="mj-d1" d="M16 8.5L23.6 21L8.4 21Z"/><path class="mj-d2" d="M16 8.5L23.6 21L28.3 8.9Z"/><path class="mj-d2" d="M8.4 21L16 8.5L3.7 8.9Z"/><path class="mj-d4" d="M23.6 21L8.4 21L16 30.2Z"/><path class="mj-d1" d="M16 8.5L16 1.8L28.3 8.9Z"/><path class="mj-d1" d="M16 8.5L16 1.8L3.7 8.9Z"/><path class="mj-d3" d="M23.6 21L28.3 8.9L28.3 23.1Z"/><path class="mj-d4" d="M23.6 21L28.3 23.1L16 30.2Z"/><path class="mj-d4" d="M8.4 21L16 30.2L3.7 23.1Z"/><path class="mj-d3" d="M8.4 21L3.7 23.1L3.7 8.9Z"/></svg>';   // dé de JDR à vingt faces (d20)
  const draw = () => { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= 4294967000); return a[0] % 1000; };   // les 1 000 résultats ont la même chance
  const roll = () => { ui.die = draw(); render(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelector('.mj-die svg')?.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(200deg) scale(.8)' }, { transform: 'rotate(360deg) scale(1)' }], { duration: 450, easing: 'ease-out' });
    root.querySelector('.mj-res')?.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(.6)', offset: .5 }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' }); };

  // ---------- Affichage ----------
  const btn = (a, id, label, cls = '', extra = '') => `<button type="button" class="mj-b ${cls}" data-mj="${a}" data-c="${id}" ${extra}>${label}</button>`;
  const field = (id, k, ph, extra = '') => `<input class="mj-in" data-f="${id}:${k}" value="${h(ui.draft[id + ':' + k])}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" ${extra}>`;
  const sure = (a, id, label, ask, cls = '') => { const on = confirmKey === a + ':' + id; return btn(a, id, on ? ask : label, `${cls}${on ? ' mj-ask' : ''}`); };

  const hpHtml = (id, s, gm) => {
    if (!s.max) return gm ? `<form class="mj-row" data-mj-form="max" data-c="${id}"><span>PDV du personnage</span>${field(id, 'max', 'PDV', 'inputmode="numeric" maxlength="3" size="4"')}<button class="mj-b mj-go">Valider</button></form>`
      : '<p class="mj-dim">Le MJ n\'a pas encore indiqué les PDV.</p>';
    const total = Math.max(s.max, s.pv + (s.sh || 0)), w = v => (v / total * 100).toFixed(2) + '%';
    return `<div class="mj-hp"><p class="mj-pv"><b class="${s.pv ? '' : 'mj-zero'}">${s.pv}</b><span>/ ${s.max} PDV</span>${s.sh ? `<em class="mj-shield">+ ${s.sh} bouclier</em>` : ''}</p>
      <div class="mj-bar" role="img" aria-label="${s.pv} PDV sur ${s.max}${s.sh ? `, ${s.sh} de bouclier` : ''}"><i class="mj-life${s.pv <= s.max / 3 ? ' mj-low' : ''}" style="width:${w(s.pv)}"></i>${s.sh ? `<i class="mj-sh" style="width:${w(s.sh)}"></i>` : ''}</div>
      ${s.last ? `<p class="mj-last mj-k-${h(s.last.k)}">${h(s.last.txt)}</p>` : ''}</div>
      ${gm ? `<div class="mj-hit"><div class="mj-amt">${btn('amt', id, '−', 'mj-sq', 'data-v="-1" aria-label="Moins"')}<input class="mj-in" data-f="${id}:n" value="${h(ui.draft[id + ':n'] ?? '1')}" inputmode="numeric" maxlength="3" aria-label="Nombre de points">${btn('amt', id, '+', 'mj-sq', 'data-v="1" aria-label="Plus"')}</div>
        ${btn('hit', id, 'Dégâts', 'mj-red', 'data-v="degats"')}${btn('hit', id, 'Soin', 'mj-green', 'data-v="soin"')}${btn('hit', id, 'Bouclier', 'mj-blue', 'data-v="bouclier"')}</div>
        ${s.sh ? btn('unshield', id, 'Retirer tout le bouclier', 'mj-link') : ''}` : ''}`;
  };
  const effHtml = (id, s, gm) => { const L = rows(s.eff), kind = ui.kind[id] || 'mauvais', free = PRESETS.filter(([n]) => !L.some(([, e]) => e.n === n));
    return `<section><h4>Effets</h4>${L.length ? `<ul class="mj-list">${L.map(([k, e]) => `<li class="mj-eff mj-${e.k === 'bon' ? 'bon' : 'mauvais'}"><span>${e.k === 'bon' ? '▲' : '▼'} ${h(e.n)}${e.t ? ` <small>${e.t} tour${e.t > 1 ? 's' : ''}</small>` : ''}</span>
        ${gm ? `${e.t ? btn('tour', id, '−1 tour', '', `data-k="${k}"`) : ''}${btn('uneff', id, '×', 'mj-sq', `data-k="${k}" aria-label="Retirer ${h(e.n)}"`)}` : ''}</li>`).join('')}</ul>` : '<p class="mj-dim">Aucun effet.</p>'}
      ${gm ? `<div class="mj-chips">${free.map(([n, k]) => btn('eff', id, '+ ' + n, 'mj-chip mj-' + k, `data-n="${h(n)}" data-v="${k}"`)).join('')}</div>
      <form class="mj-add" data-mj-form="eff" data-c="${id}">${field(id, 'eff', 'Autre effet', 'maxlength="60"')}${field(id, 'tours', 'Tours', 'inputmode="numeric" maxlength="2" size="4"')}
        ${btn('kind', id, kind === 'bon' ? '▲ Positif' : '▼ Négatif', 'mj-' + kind, 'title="Changer : positif ou négatif"')}<button class="mj-b mj-go">Ajouter</button></form>` : ''}</section>`; };
  // Nom et quantité ; une partie consommée (1 sur 2) : pas barré, une pastille creuse par exemplaire consommé.
  const left = o => { const u = o.u || 0, all = o.q + u; if (!o.q) return `<s>${h(o.n)}${u > 1 ? ' × ' + u : ''}</s> <small>${u ? 'consommé' : 'épuisé'}</small>`;
    return `${h(o.n)} <small>× ${o.q}</small>${u ? `<small class="mj-pips">${all <= 8 ? `<i aria-hidden="true">${'<b></b>'.repeat(o.q)}${'<u></u>'.repeat(u)}</i>` : ''}${u}/${all} consommé${u > 1 ? 's' : ''}</small>` : ''}`; };
  const invHtml = (id, s, gm) => { const own = live ? invRows(id) : [], L = rows(s.inv).filter(([k]) => !live || !/^f\d+$/.test(k));   // « f0 » : copies d'avant l'inventaire en direct
    // Tout consommé : ligne barrée, gardée après l'événement jusqu'au choix du joueur. « Annuler » : seulement un usage de cet événement.
    const mineHtml = own.map(([k, o]) => { const at = `data-k="${h(k)}"`;
      return `<li class="${o.q ? o.u ? 'mj-part' : '' : 'mj-out mj-used'}"><span>${left(o)}</span>${gm && o.u && s.used?.[k] ? btn('lback', id, 'Annuler', '', `${at} aria-label="Annuler un usage : ${h(o.n)}"`) : ''}${gm && o.q ? btn('luse', id, 'Utiliser', '', `${at} aria-label="Utiliser : ${h(o.n)}"`) : ''}</li>`; }).join('');
    return `<section><h4>Inventaire</h4>${mineHtml ? `<ul class="mj-list mj-own">${mineHtml}</ul>` : ''}${live && L.length ? '<h5>Ajoutés par le MJ, le temps de l\'événement</h5>' : ''}${mineHtml && !L.length ? '' : L.length ? `<ul class="mj-list">${L.map(([k, o]) => `<li class="${o.q ? '' : 'mj-out'}"><span>${left(o)}</span>
        ${gm ? `${btn('use', id, 'Consommer', '', `data-k="${k}" ${o.q ? '' : 'disabled'}`)}${btn('more', id, '+', 'mj-sq', `data-k="${k}" aria-label="Ajouter un exemplaire : ${h(o.n)}"`)}${btn('unobj', id, '×', 'mj-sq', `data-k="${k}" aria-label="Retirer ${h(o.n)}"`)}` : ''}</li>`).join('')}</ul>` : '<p class="mj-dim">Inventaire vide.</p>'}
      ${gm ? `<form class="mj-add" data-mj-form="inv" data-c="${id}">${field(id, 'inv', 'Nouvel objet', 'maxlength="60"')}${field(id, 'q', 'Quantité', 'inputmode="numeric" maxlength="3" size="4"')}<button class="mj-b mj-go">Ajouter</button></form>` : ''}</section>`; };
  const baseHtml = id => { const f = sheet(id); if (!f) return '';
    const line = (n, r, v, c) => `<li><span>${h(n)}${r ? ` <small${c ? ` class="${c}"` : ''}>${h(r)}</small>` : ''}</span><b>${signed(v)}</b></li>`, block = (t, L) => L.length ? `<h5>${t}</h5><ul class="mj-list mj-ro">${L.join('')}</ul>` : '';
    const html = block('Aptitudes', STATS.filter(([k]) => f.stats?.[k] != null).map(([k, n]) => line(n, '', f.stats[k])))
      + block('Compétences', (f.comps || []).map(x => line(x.n, x.r, x.v))) + block('Maîtrises d\'arme', (f.armes || []).map(x => line(x.n, x.r, x.v)))
      + block('Résistances (dés de défense)', (f.res || []).map(x => line(x.n, x.r, x.v, 'mj-niv'))) + block('Bonus de combat', (f.bonus || []).map(x => line(x.t, '', x.v))) + block('Malus', (f.malus || []).map(x => line(x.n || x.t, x.n ? x.t : '', x.v)));
    return html ? `<details class="mj-base" data-mj-base="${id}"${ui.base[id] ? ' open' : ''}><summary>Aptitudes et compétences</summary>${html}</details>` : ''; };
  const cardHtml = id => { const s = P[id], gm = isGm(id);
    return `<article class="mj-card${id === ui.cur ? ' mj-cur' : ''}" data-card="${id}"><header><h3>${h(nameOf(id))}</h3><small>${gm ? `Joué par ${h(who(playerOf(id)))}` : `MJ : ${h(who(s.gm))}`}</small></header>
      ${hpHtml(id, s, gm)}
      <p class="mj-row"><span>Points de destin</span>${gm ? btn('dest', id, '−', 'mj-sq', `data-v="-1" aria-label="Retirer un point de destin" ${s.dest ? '' : 'disabled'}`) : ''}<b>${s.dest || 0}</b>${gm ? btn('dest', id, '+', 'mj-sq', 'data-v="1" aria-label="Ajouter un point de destin"') : ''}</p>
      ${effHtml(id, s, gm)}${invHtml(id, s, gm)}${baseHtml(id)}
      ${gm ? sure('end', id, 'Fin d\'utilisation', 'Confirmer : la fiche temporaire disparaît', 'mj-end') : ''}</article>`; };
  const stateBtn = c => { const s = P[c.id];
    if (!s) return btn('start', c.id, `+ ${h(c.name)}`, 'mj-chip');
    if (isGm(c.id)) return `<span class="mj-chip mj-on">✓ ${h(c.name)}</span>`;
    return Date.now() - (s.ms || 0) > STALE ? sure('take', c.id, `${h(c.name)} · reprendre à ${h(who(s.gm))}`, 'Confirmer la reprise', 'mj-chip') : `<span class="mj-chip mj-off">${h(c.name)} · MJ : ${h(who(s.gm))}</span>`; };
  const pickHtml = () => `<section class="mj-pick"><p class="mj-dim">Choisis les personnages dont tu mènes la fiche. Leur joueur la verra en direct.</p>
    ${GROUP_DEFS.map(g => { const L = C.filter(c => c.groups[0] === g.id).sort((a, b) => byName(a.id, b.id)); return L.length ? `<h4>${h(g.id)}</h4><div class="mj-chips">${L.map(stateBtn).join('')}</div>` : ''; }).join('')}</section>`;

  const fillSlots = () => document.querySelectorAll('[data-mj-slot]').forEach(el => { const id = el.dataset.mjSlot; if (!isChar(id)) return;
    // Bouton « MJ » : ouvre la fiche temporaire, ou la montre si elle est en jeu ; menée par un autre MJ, il ouvre la liste (qui la mène, reprise).
    const s = P[id], see = s && (isGm(id) || playerOf(id) === me), tip = !s ? `Ouvrir la fiche de jeu de ${h(nameOf(id))} comme MJ` : see ? 'Voir la fiche en cours de jeu' : `Fiche en cours de jeu, menée par ${h(who(s.gm))}`;
    const html = !allowed(me) ? '' : btn(!s ? 'open' : see ? 'show' : 'panel', id, `${s ? '<i></i>' : ''}MJ`, `mj-open${s ? ' mj-live' : ''}`, `title="${tip}" aria-label="MJ : ${tip}"`);
    if (el.dataset.mjHtml !== html) { el.dataset.mjHtml = html; el.innerHTML = html; } });
  const place = () => { const r = document.querySelector('.nav')?.getBoundingClientRect(), phone = r && r.width > innerWidth * .9;
    root.style.setProperty('--mj-b', (phone ? r.height : 0) + 12 + 'px'); root.style.setProperty('--mj-l', (r && !phone ? r.right : 0) + 12 + 'px'); };

  function render() {
    fillSlots(); mine().forEach(watch);
    if (down) { late = true; return; }   // jamais entre l'appui et le relâchement : le clic tomberait à côté
    late = false;
    const L = mine(), gm = asGm(), lead = allowed(me) && (gm.length || ui.pick);
    if (!L.length && !ui.pick) { ui.open = false; ui.die = null; }
    if (!L.includes(ui.cur)) ui.cur = L[0] || null;
    const a = document.activeElement, key = root.contains(a) ? a.dataset.f : null, sel = key ? [a.selectionStart, a.selectionEnd] : null, top = root.querySelector('.mj-body')?.scrollTop || 0;
    place();
    if (!ui.open) root.innerHTML = L.length ? `<button type="button" class="mj-pill" data-mj="show"><i></i>En jeu : ${L.length > 2 ? `${L.length} fiches` : h(L.map(nameOf).join(', '))}</button>` : '';
    else root.innerHTML = `<div class="mj-win" role="dialog" aria-label="Fiches de jeu" style="--mj-n:${Math.max(1, Math.min(3, L.length))}">
      <div class="mj-top">${lead ? btn('die', '', DIE, 'mj-die', 'title="Lancer le dé (0 à 999)" aria-label="Lancer le dé, de 0 à 999"') : ''}${lead && ui.die !== null ? `<output class="mj-res" aria-label="Résultat du dé : ${ui.die}">${ui.die}</output>` : `<h2>${gm.length || !L.length ? 'Maître du jeu' : 'Ma fiche en jeu'}</h2>`}${lead ? btn('pick', '', ui.pick ? 'Fermer la liste' : '+ Personnage') : ''}${btn('hide', '', 'Réduire')}</div>
      ${L.length > 1 ? `<div class="mj-tabs">${L.map(id => btn('tab', id, `${h(nameOf(id))}${P[id].max ? ` <small>${P[id].pv}/${P[id].max}</small>` : ''}`, 'mj-chip', `aria-pressed="${id === ui.cur}"`)).join('')}</div>` : ''}
      <div class="mj-body">${ui.pick ? pickHtml() : ''}<div class="mj-cards">${L.map(cardHtml).join('')}</div>
      ${gm.length > 1 ? sure('endall', '', 'Fin d\'utilisation pour toutes mes fiches', `Confirmer : ${gm.length} fiches disparaissent`, 'mj-end') : ''}</div></div>`;
    const b = root.querySelector('.mj-body'); if (b) b.scrollTop = top;
    if (key) { const f = root.querySelector(`[data-f="${CSS.escape(key)}"]`); if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(...sel); } catch {} } }
  }

  // ---------- Gestes ----------
  const askTwice = key => { if (confirmKey === key) { confirmKey = null; clearTimeout(confirmT); return true; }
    confirmKey = key; clearTimeout(confirmT); confirmT = setTimeout(() => { confirmKey = null; render(); }, 5000); render(); return false; };
  const act = async b => {
    const { mj: a, c: id, v, k, n } = b.dataset, s = P[id];
    if (['open', 'panel', 'pick', 'start', 'take', 'die'].includes(a) && !allowed(me)) return;
    if (a === 'open') { if (!P[id]) start(id); ui.open = true; ui.pick = false; ui.cur = id; return render(); }
    if (a === 'panel') { ui.open = ui.pick = true; return render(); }
    if (a === 'show') { ui.open = true; ui.pick = false; if (id) ui.cur = id; return render(); }
    if (a === 'die') return roll();
    if (a === 'hide') { ui.open = false; ui.pick = false; return render(); }
    if (a === 'pick') { ui.pick = !ui.pick; render(); const x = root.querySelector('.mj-body'); if (x && ui.pick) x.scrollTop = 0; return; }
    if (a === 'tab') { ui.cur = id; render(); return root.querySelector('.mj-cur')?.scrollIntoView({ block: 'nearest' }); }
    if (a === 'start') { if (!s) { start(id); ui.cur = id; render(); } return; }
    if (a === 'take') { if (s && askTwice('take:' + id)) { write({ [id]: { gm: me, ms: Date.now() } }); ui.cur = id; render(); } return; }
    if (a === 'endall') { if (askTwice('endall:')) write(Object.fromEntries(asGm().map(x => [x, null]))); return; }
    if (!s || !isGm(id)) return;
    if (a === 'end') { if (askTwice('end:' + id)) write({ [id]: null }); return; }
    if (a === 'amt') { ui.draft[id + ':n'] = String(Math.max(1, (int(ui.draft[id + ':n'], 1, 999) ?? 1) + +v)); return render(); }
    if (a === 'hit') { const x = int(ui.draft[id + ':n'] ?? '1', 1, 999); if (x) hit(id, v, x); return; }
    if (a === 'unshield') return edit(id, { sh: 0 }, 'bouclier', 'Bouclier retiré');
    if (a === 'dest') { const d = Math.min(99, Math.max(0, (s.dest || 0) + +v)); return edit(id, { dest: d }, 'autre', `Points de destin : ${d}`); }
    if (a === 'eff') return edit(id, { eff: { [uid()]: { n, k: v, at: Date.now() } } }, 'autre', `Effet ajouté : ${n}`);
    if (a === 'kind') { ui.kind[id] = ui.kind[id] === 'bon' ? 'mauvais' : 'bon'; return render(); }
    const e = s.eff?.[k], o = s.inv?.[k];
    if (a === 'uneff' && e) return edit(id, { eff: { [k]: null } }, 'autre', `Effet retiré : ${e.n}`);
    if (a === 'tour' && e) return e.t > 1 ? edit(id, { eff: { [k]: { t: e.t - 1 } } }, 'autre', `${e.n} : encore ${e.t - 1} tour${e.t > 2 ? 's' : ''}`) : edit(id, { eff: { [k]: null } }, 'autre', `Effet terminé : ${e.n}`);
    if (a === 'luse') { const x = live && invAll(id)[k]; if (x && await invUse(id, k, -1)) edit(id, { used: { [k]: (P[id]?.used?.[k] || 0) + 1 } }, 'autre', `Objet utilisé : ${x.n}`); return; }
    if (a === 'lback') { const x = live && invAll(id)[k]; if (x && s.used?.[k] && await invUse(id, k, 1)) edit(id, { used: { [k]: Math.max(0, (P[id]?.used?.[k] || 0) - 1) } }, 'autre', `Usage annulé : ${x.n}`); return; }
    if (a === 'use' && o?.q) return edit(id, { inv: { [k]: { q: o.q - 1, u: (o.u || 0) + 1 } } }, 'autre', `Objet consommé : ${o.n}`);
    if (a === 'more' && o) return edit(id, { inv: { [k]: { q: Math.min(999, o.q + 1) } } }, 'autre', `Objet ajouté : ${o.n}`);
    if (a === 'unobj' && o) return edit(id, { inv: { [k]: null } }, 'autre', `Objet retiré : ${o.n}`);
  };
  const submit = f => {
    const id = f.dataset.c, d = k => String(ui.draft[id + ':' + k] ?? '').trim(), clear = (...L) => L.forEach(k => { delete ui.draft[id + ':' + k]; });
    if (f.dataset.mjForm === 'max') { const m = int(d('max'), 1, 999); if (!m) return; clear('max'); return edit(id, { max: m, pv: m }, 'autre', `PDV de départ : ${m}`); }
    if (f.dataset.mjForm === 'eff') { const n = d('eff'); if (!n) return; const t = int(d('tours'), 1, 99); clear('eff', 'tours');
      return edit(id, { eff: { [uid()]: { n, k: ui.kind[id] || 'mauvais', at: Date.now(), ...(t ? { t } : {}) } } }, 'autre', `Effet ajouté : ${n}`); }
    const n = d('inv'); if (!n) return; const q = int(d('q'), 1, 999) ?? 1; clear('inv', 'q');
    edit(id, { inv: { [uid()]: { n, q, at: Date.now() } } }, 'autre', `Objet ajouté : ${n}${q > 1 ? ' × ' + q : ''}`);
  };
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-mj]'); if (b && !b.disabled) act(b); });
  root.addEventListener('submit', e => { e.preventDefault(); submit(e.target); });
  root.addEventListener('input', e => { if (e.target.dataset.f) ui.draft[e.target.dataset.f] = e.target.value; });
  root.addEventListener('toggle', e => { const id = e.target.dataset.mjBase; if (id) ui.base[id] = e.target.open; }, true);
  root.addEventListener('pointerdown', () => { down = true; });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { if (!down) return; down = false; setTimeout(() => { if (late) render(); }, 0); }, true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.open) { ui.open = ui.pick = false; render(); } });
  addEventListener('resize', place);
  new MutationObserver(fillSlots).observe(document.getElementById('view'), { childList: true, subtree: true });

  window.RP_JEU = { refresh };   // appelé par les fiches de personnage quand une fiche arrive, change ou s'affiche
  return { apply: d => { const j = stable(d || {}); if (j === sig) return; sig = j; P = d || {}; render(); }, state: () => P, allowed,
    setRights: d => { Object.keys(RIGHTS).forEach(k => delete RIGHTS[k]); Object.assign(RIGHTS, d); if (!allowed(me)) ui.pick = false; render(); } };
})();
