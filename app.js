// Iloh Khurdan — logique de l'appli (générée depuis l'aperçu, voir dev/build.py).
const THEMES = {
  khurdan:  { cls: 't-khurdan', bg:'#111a2a', gold:'#c9ae8f', text:'#ece3d6', dim:'#a2988c', rule:'rgba(201,174,143,.32)', display:'"Alegreya SC", serif', glyph:'▼' },
};
const CATS = { quotidien:'Quotidien', metier:'Charge & métier', liens:'Liens' };
// Catégories repliées (par personnage), gardées sur cet appareil.
const FOLDED = (() => { try { return new Set(JSON.parse(localStorage.getItem('rp-folded') || '[]')); } catch { return new Set(); } })();
const withOpen = new Set();   // sélecteurs « Avec d'autres personnages ? » ouverts (le temps de la session)
const isFolded = (id, k) => FOLDED.has(id + ':' + k);
const setFolded = (id, k, on) => { on ? FOLDED.add(id + ':' + k) : FOLDED.delete(id + ':' + k); try { localStorage.setItem('rp-folded', JSON.stringify([...FOLDED])); } catch {} };
// Catégories propres à un personnage (c.customCats) et activités déplacées d'une catégorie à l'autre (c.actCat),
// enregistrées sur la fiche du personnage.
const catsOf = c => [...Object.keys(CATS), ...(c.customCats || []).map(x => x.key)];
const catLabel = (c, k) => c.catNames?.[k] || CATS[k] || c.customCats?.find(x => x.key === k)?.label || k;   // c.catNames : noms changés des catégories de base
const renameCat = (c, k, v) => { const x = c.customCats?.find(y => y.key === k); if (x) x.label = v; else if (v === CATS[k]) delete c.catNames?.[k]; else (c.catNames ||= {})[k] = v; };
const pullAct = (c, a) => Object.values(c.acts).forEach(l => { const i = l.indexOf(a); if (i >= 0) l.splice(i, 1); });
const moveAct = (c, a, k) => { pullAct(c, a); (c.acts[k] ||= []).push(a); (c.actCat ||= {})[a] = k; };
const applyActLayout = c => Object.entries(c.actCat || {}).forEach(([a, k]) => {
  if (!catsOf(c).includes(k) || !Object.values(c.acts).some(l => l.includes(a))) return;
  pullAct(c, a); (c.acts[k] ||= []).push(a);
});
const APP_NAME = 'Iloh Khurdan';
// ── Joueurs ────────────────────────────────────────────────────────────────
// id : identifiant technique (ne jamais le changer une fois des données saisies)
// color : bande des récaps Discord
// mj : maître du jeu par défaut ; l'admin en ajoute ou en retire dans « Administration · joueurs » (players/{id}.mj)
const PLAYERS = [
  { id:'nono',    name:'Nono',    color:'#4f8fd6', admin:true, mj:true },
  { id:'jynette', name:'Jynette', color:'#e38fa8', mj:true },
  { id:'eden',    name:'Eden',    color:'#5fb37a' },
  { id:'lou',     name:'Lou',     color:'#e0a050' },
  { id:'idriss',  name:'Idriss',  color:'#46b5b0' },
];

// ── Groupes (menu et filtres) ──────────────────────────────────────────────
const GROUP_DEFS = [
  { id:'Khurdans', glyph:'▼' },
  { id:'Invités',  glyph:'◆' },
];
const GROUPS = GROUP_DEFS.map(g => g.id);

// ── Personnages ────────────────────────────────────────────────────────────
// gender : 'm' ou 'f' (accords des textes : « Inspiré » / « Inspirée »…)
// hotNights : option nuit chaude / protection / risque de grossesse (couples uniquement)
// mirror : fiche tenue dans Journée RP et recopiée chaque jour dans Iloh Khurdan par le service du VPS (lecture seule ici)
// acts : activités de base, par catégorie ; chaque joueur peut ensuite en ajouter ou en retirer dans l'appli
const K = 'Khurdan';
const HUNT = ['Chasse solo', 'Chasse en groupe'];
const C = [
  // Nono
  { id:'tamachag', name:'Tamachag', surname:K, groups:['Khurdans'], theme:'khurdan', player:'nono', gender:'m', hotNights:true, mirror:true, acts:{
    quotidien:["Tir à l'arc à cheval",'Chasse au vol avec Oyunchimeg','Soins et chevauchée avec Ayalal','Temps avec Duulakh','Travail du bois'],
    metier:['Conseil et affaires de la tribu','Arbitrer un différend','Diplomatie avec une autre tribu','Ronde sur les terres khurdanes',"Transmettre l'histoire des Khurdans", ...HUNT],
    liens:['Temps avec Taiga','Nouvelles ou visite de Davaajav'] } },
  { id:'khokkutsai', name:'Khokkutsai', surname:K, groups:['Khurdans'], theme:'khurdan', player:'nono', gender:'m', hotNights:true, mirror:true, acts:{
    quotidien:['Entraînement guerrier'],
    metier:["Garde et défense de l'iloh","Administration de l'iloh",'Inventaire des réserves','Former les jeunes guerriers', ...HUNT],
    liens:['Temps avec Inkaraa','Chasse avec Bator','Entraînement et boisson avec Batbayar','Moment avec Ankhbayar'] } },
  { id:'ankhbayar', name:'Ankhbayar', surname:K, groups:['Khurdans'], theme:'khurdan', player:'nono', gender:'m', hotNights:true, mirror:true, acts:{
    quotidien:['Entretien des armes de chasse','Cuisine',"Entraînement à l'arc",'Cours à la yourte des savoirs'],
    metier:['Pistage','Pose et relève des pièges','Dépeçage et tannage des peaux','Rapporter le gibier au camp','Prépare la viande issue de la chasse', ...HUNT],
    liens:['Temps avec Khubunjin','Moment avec Khokkutsai'] } },
  { id:'tengis', name:'Tengis', surname:K, groups:['Khurdans'], theme:'khurdan', player:'nono', gender:'m', mirror:true, acts:{ metier:[...HUNT] } },

  // Jynette
  { id:'taiga', name:'Taiga', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'f', hotNights:true, mirror:true, acts:{ metier:[...HUNT] } },
  { id:'inkaraa', name:'Inkaraa', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'f', hotNights:true, mirror:true, acts:{ metier:['Tatoue au Ralliement'] } },
  { id:'khubunjin', name:'Khubunjin', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'f', hotNights:true, mirror:true, acts:{ metier:[...HUNT] } },
  { id:'ogloo', name:'Ogloo', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'f', mirror:true, acts:{ metier:[...HUNT] } },
  { id:'javkhaanhun', name:'Javkhaanhun', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'f', mirror:true, acts:{ metier:[...HUNT] } },
  { id:'shiruun', name:'Shiruun', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'m', acts:{ metier:[...HUNT] } },
  { id:'djokhodthai', name:'Djokhodthai', surname:K, groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'m', acts:{ metier:[...HUNT] } },
  { id:'sheyen', name:'Sheyen', groups:['Khurdans'], theme:'khurdan', player:'jynette', gender:'f', acts:{ metier:[...HUNT] } },
  { id:'uranchimeg', name:'Uranchimeg', surname:'Khurdan', groups:['Khurdans'], theme:'khurdan', player:'lou', gender:'f', acts:{ metier:[...HUNT] } },

  // Eden
  { id:'buyan', name:'Buyan', surname:K, groups:['Khurdans'], theme:'khurdan', player:'eden', gender:'f', acts:{ metier:[...HUNT] } },
  { id:'cheyenne', name:'Cheyenne', surname:K, groups:['Khurdans'], theme:'khurdan', player:'eden', gender:'f', acts:{ metier:[...HUNT] } },
  { id:'taivan', name:'Taivan', surname:K, groups:['Khurdans'], theme:'khurdan', player:'eden', gender:'m', acts:{ metier:[...HUNT] } },

  // Lou
  { id:'altan', name:'Altan', surname:K, groups:['Khurdans'], theme:'khurdan', player:'lou', gender:'m', acts:{ metier:[...HUNT] } },
  { id:'henbilee', name:'Henbilee', surname:K, groups:['Khurdans'], theme:'khurdan', player:'lou', gender:'m', acts:{ metier:[...HUNT] } },

  // Idriss
  { id:'boroo', name:'Boroo', surname:K, groups:['Khurdans'], theme:'khurdan', player:'idriss', gender:'f', acts:{ metier:[...HUNT] } },
  { id:'reaksa', name:'Reaksa', surname:K, groups:['Khurdans'], theme:'khurdan', player:'idriss', gender:'f', acts:{ metier:[...HUNT] } },

  // Invités
  { id:'davaajav', name:'Davaajav', surname:'Kha', groups:['Invités'], theme:'khurdan', player:'nono', gender:'m', mirror:true, acts:{
    metier:['Fouilles sur un site','Exploration et repérage','Étude et catalogage des trouvailles','Recherches en archives, déchiffrage','Rencontre avec un client ou un marchand'],
    liens:['Temps avec Ushuaia','Retrouvailles avec Walha','Nouvelles de Tamachag et Taiga'] } },
  { id:'tsewang', name:'Tsewang', surname:'Khangkar', groups:['Invités'], theme:'khurdan', player:'jynette', gender:'m', acts:{ metier:[...HUNT] } },
  { id:'qaikagan', name:'Qaikagan', surname:'Himaa', groups:['Invités'], theme:'khurdan', player:'jynette', gender:'m', acts:{ metier:[...HUNT] } },
];

// Tranches horaires approximatives ; la journée RP commence à l'aube (5 h).
const SLOTS = [
  { id:'aube', label:'Aube', hint:'5 h – 8 h', icon:'aube' },
  { id:'matin', label:'Matin', hint:'8 h – 12 h', icon:'matin' },
  { id:'midi', label:'Midi', hint:'12 h – 14 h', icon:'midi' },
  { id:'aprem', label:'Après-midi', hint:'14 h – 18 h', icon:'aprem' },
  { id:'soir', label:'Soirée', hint:'18 h – 22 h', icon:'soir' },
  { id:'nuit', label:'Nuit', hint:'22 h – 5 h', icon:'nuit' },
];
// Petites icônes au trait, dessinées dans la couleur du thème.
const ICONS = {
  mailbox: '<path d="M4 11a4 4 0 0 1 8 0v9H4z"/><path d="M8 7h8a4 4 0 0 1 4 4v9h-8"/><path d="M8 20v2M16 7V3h3v2h-3"/><path d="M6.5 12.5h3"/>',
  pin:   '<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z"/><path d="M12 14v7"/>',
  horn:  '<path d="M3 9c4 0 9-2 13-5v16c-4-3-9-5-13-5z"/><path d="M3 9v6M7 15l1 5h2l-1-5"/><path d="M19 9.5c1 1 1 4 0 5"/>',
  aube:  '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 6v3M5.6 9.6l2 2M18.4 9.6l-2 2"/>',
  matin: '<circle cx="12" cy="13" r="3.5"/><path d="M12 5v2.5M12 18.5V21M4 13h2.5M17.5 13H20M6.3 7.3l1.8 1.8M15.9 16.9l1.8 1.8M17.7 7.3l-1.8 1.8M8.1 16.9l-1.8 1.8"/>',
  midi:  '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  aprem: '<circle cx="9" cy="10" r="3.5"/><path d="M9 3v1.5M3 10h1.5M4.8 5.8l1 1M13.2 5.8l-1 1"/><path d="M10 19h8a3 3 0 0 0 0-6 4.5 4.5 0 0 0-8.3 1.6A2.2 2.2 0 0 0 10 19z"/>',
  soir:  '<path d="M3 17h18M7 21h10"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 3v5M9.8 6l2.2 2.2L14.2 6"/>',
  nuit:  '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><path d="M17 4l.6 1.4L19 6l-1.4.6L17 8l-.6-1.4L15 6l1.4-.6z"/>',
};
Object.assign(ICONS, {
  clouds:  '<path d="M7 18h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4 1.8A3.2 3.2 0 0 0 7 18z"/>',
  fog:     '<path d="M4 9h16M6 13h12M4 17h16"/>',
  wind:    '<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7"/>',
  rain:    '<path d="M7 14h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4 1.8A3.2 3.2 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  thunder: '<path d="M7 13h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4 1.8A3.2 3.2 0 0 0 7 13z"/><path d="M12.5 13l-2 4h3l-2 4"/>',
});
ICONS.lock = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
ICONS.temp = '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7.5"/><circle cx="12" cy="17.5" r="1.2"/>';
ICONS.snow = '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.8 4.6 12 6.4l2.2-1.8M9.8 19.4 12 17.6l2.2 1.8"/>';
ICONS.ground = '<path d="M3 19c3-2.2 6-2.2 9 0s6 2.2 9 0"/><path d="M12 4v9M8.1 6.2l7.8 4.6M8.1 10.8l7.8-4.6"/>';
ICONS.dice = '<path d="M7 9c-1.5-3.5 1-6 4-5.5 2 .3 2.6 1.5 4.5 1.4 3-.2 5 2.2 4.4 5-.3 1.4-1 2.2-.9 3.4.2 1.5 1.2 2.4.8 4-.7 2.6-3.7 3.6-6.2 2.8-1.4-.4-2.1-1.2-3.6-1.1-2 .2-3.2 1.4-5.2.5C2.6 18.4 2 16 3.4 14.2c.8-1 1.8-1.4 2-2.6.2-1-.1-1.7 1.6-2.6z"/><circle cx="12" cy="12" r="2.2"/>';
ICONS.hourglass = '<path d="M6 2h12M6 22h12M7 2c0 5 5 6.5 5 10s-5 5-5 10M17 2c0 5-5 6.5-5 10s5 5 5 10"/><path d="M9 19.5c1-1.2 2-1.7 3-1.7s2 .5 3 1.7"/>';
ICONS.flame = '<path d="M12 2.5c.6 3.6 6 6.2 6 11.5a6 6 0 0 1-12 0c0-2.8 1.4-4.7 2.8-5.9.2 2.1 1.1 3.4 2.4 3.9-.3-3.6.2-6.6.8-9.5z"/><path d="M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.6 1.3-2.6 2.5-4 1.2 1.4 2.5 2.4 2.5 4A2.5 2.5 0 0 1 12 21z"/>';
ICONS.lips = '<path style="fill:currentColor;stroke:none" d="M2 12c2.2-3.2 4.6-5 6.6-5 1.4 0 2.4.8 3.4 1.6 1-.8 2-1.6 3.4-1.6 2 0 4.4 1.8 6.6 5-2.6 3.6-6 5.6-10 5.6S4.6 15.6 2 12z"/><path style="stroke:var(--bg)" stroke-width="1.1" d="M4 12.1c2.6.9 5.3 1.1 8 .3 2.7.8 5.4.6 8-.3"/>';
ICONS.shield = '<path d="M12 3l7 3v5c0 4.6-3 8.2-7 10-4-1.8-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/>';
ICONS.globe = '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.3-3.8-8.5s1.2-6.1 3.8-8.5z"/>';
ICONS.route = '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>';
ICONS.warn = '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".6" style="fill:currentColor"/>';
ICONS.users = '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.6-3.4 3-5.3 6-5.3s5.4 1.9 6 5.3"/><circle cx="16.8" cy="8.8" r="2.6"/><path d="M16.5 14.3c2.4.2 4 1.8 4.5 4.6"/>';
ICONS.calendar = '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>';
ICONS.box = '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>';
ICONS.search = '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>';
ICONS.map = '<path d="M3.5 6.5l5-2 7 2.5 5-2v13l-5 2-7-2.5-5 2z"/><path d="M8.5 4.5v13M15.5 7v13"/>';
ICONS.flag = '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>';
ICONS.zone = '<path d="M3 19 9.5 8l4 6.5 2.5-4L21 19z"/>';
ICONS.star = '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>';
ICONS.camera = '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';
ICONS.plus = '<path d="M12 5v14M5 12h14"/>';
ICONS.minus = '<path d="M5 12h14"/>';
ICONS.gear = '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/><circle cx="12" cy="12" r="6.2"/>';
ICONS.pencil = '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>';
ICONS.trash = '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>';
ICONS.check = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
ICONS.checks = '<path d="M2.5 12.5 6.5 16.5 14 8M10 15.5l1 1L21.5 6"/>';
ICONS.cross = '<path d="M6 6l12 12M18 6 6 18"/>';
ICONS.foldall = '<path d="M7 10l5-5 5 5M7 19l5-5 5 5"/>';
ICONS.unfoldall = '<path d="M7 5l5 5 5-5M7 14l5 5 5-5"/>';
ICONS.dice = '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" style="fill:currentColor"/><circle cx="15" cy="15" r="1" style="fill:currentColor"/><circle cx="15" cy="9" r="1" style="fill:currentColor"/><circle cx="9" cy="15" r="1" style="fill:currentColor"/>';
ICONS.heartbeat = '<path d="M3 12h4l2-4 3 8 2-5 1.5 1H21"/>';
ICONS.brain = '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4H9zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4h1z"/>';
ICONS.cake = '<path d="M4 20h16v-7H4z"/><path d="M4 15.5c2 1.3 4 1.3 6 0s4-1.3 6 0 3 1.3 4 0"/><path d="M12 13V9.5M12 7.5c-.9-.9-.9-2 0-3.5.9 1.5.9 2.6 0 3.5z"/>';
ICONS.ring = '<circle cx="12" cy="14.5" r="6"/><path d="M9.5 4.5h5L16 7l-4 2.5L8 7z"/>';
ICONS.target = '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>';
ICONS.eye = '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
// Icônes des états de nuit
ICONS.ghost = '<path d="M6 20V10a6 6 0 0 1 12 0v10l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5z"/><circle cx="10" cy="10" r=".9" style="fill:currentColor"/><circle cx="14" cy="10" r=".9" style="fill:currentColor"/>';
ICONS.wakeful = '<path d="M2 13s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 13 2 13z"/><circle cx="12" cy="13" r="2.6"/><path d="M12 2v2.5M5.5 4.5l1.3 2M18.5 4.5l-1.3 2"/>';
ICONS.zigzag = '<path d="M3 8l3-3 3 3 3-3 3 3 3-3 3 3M3 16l3-3 3 3 3-3 3 3 3-3 3 3"/>';
ICONS.cuddle = '<circle cx="8" cy="7" r="2.6"/><circle cx="16" cy="7" r="2.6"/><path d="M3.5 20c0-4 2-7 4.5-7 1.6 0 2.8.9 4 2.6 1.2-1.7 2.4-2.6 4-2.6 2.5 0 4.5 3 4.5 7"/>';
ICONS.feather = '<path d="M20 4c-7 0-12 5-12 12v4M8 16h6M10 12h7c2-2 3-5 3-8"/>';
ICONS.clock = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>';
ICONS.bell = '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>';
ICONS.phone = '<path d="M7 3h4l1.5 5-2.5 1.5a11 11 0 0 0 4.5 4.5L16 11.5l5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 5 5a2 2 0 0 1 2-2z"/>';
ICONS.pacifier = '<path d=\"M10.3 8.6V5.4a1.7 1.7 0 0 1 3.4 0v3.2\"/><path d=\"M4.5 10.6c0-1.6 2.6-2.2 7.5-2.2s7.5.6 7.5 2.2-2.6 2.6-7.5 2.6-7.5-1-7.5-2.6z\"/><circle cx=\"8.3\" cy=\"10.8\" r=\".5\" style=\"fill:currentColor\"/><circle cx=\"15.7\" cy=\"10.8\" r=\".5\" style=\"fill:currentColor\"/><path d=\"M12 13.2v1.4\"/><circle cx=\"12\" cy=\"17.8\" r=\"3.2\"/>';
ICONS.pin = '<path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>';
ICONS.disc = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 6.2a5.8 5.8 0 0 1 5.8 5.8"/>';
ICONS.delivery = '<path d="M3 7.5h10v8.5H3z"/><path d="M13 10.5h4l3 3v2.5h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/>';
ICONS.shell = '<path d="M12 20c-4.5 0-8-3.4-8-8.2C4 7.6 7.5 4 12 4s8 3.6 8 7.8c0 4.8-3.5 8.2-8 8.2z"/><path d="M12 20V4M12 20 7.2 6M12 20l4.8-14M12 20 4.6 9.6M12 20l7.4-10.4"/>';
ICONS.cloth = '<path d="M9 3.5 4 6l1.6 4.2L8 9.4V20h8V9.4l2.4.8L20 6l-5-2.5c-.5 1.4-1.6 2.2-3 2.2s-2.5-.8-3-2.2z"/>';
const icon = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
// Tranche proposée par défaut : celle choisie la dernière fois, sinon un indice du libellé.
const lastSlot = {};
const guessSlot = label => lastSlot[label] || (/nuit/i.test(label) ? ['nuit'] : /méditation/i.test(label) ? ['aube'] : null);
// Une activité peut couvrir plusieurs périodes : on les regroupe en une plage pour le résumé.
const spanOf = ids => {
  const idx = SLOTS.map((x, i) => ids.includes(x.id) ? i : -1).filter(i => i >= 0);
  if (!idx.length) return { key:'none', order:99, label:'Sans heure', hint:'', icon:'' };
  const first = SLOTS[idx[0]], last = SLOTS[idx[idx.length - 1]];
  const contiguous = idx[idx.length - 1] - idx[0] === idx.length - 1;
  if (idx.length === 1) return { key:first.id, order:idx[0], label:first.label, hint:first.hint, icon:first.icon };
  return contiguous
    ? { key:idx.join('-'), order:idx[0], label:`${first.label} → ${last.label}`, hint:`${first.hint.split(' – ')[0]} – ${last.hint.split(' – ')[1]}`, icon:first.icon }
    : { key:idx.join('-'), order:idx[0], label:idx.map(i => SLOTS[i].label).join(' + '), hint:'', icon:first.icon };
};

// État local de l'aperçu (non enregistré)
// Lieux du jour proposés par personnage (on peut en ajouter depuis la fiche).
const KHURDAN_PLACES = ['Khurdan Iloh', 'Le Ralliement', 'Liujia', 'Mer de Rubis'];
const PLACES_OF = { davaajav:[...KHURDAN_PLACES, 'La Coupe', "Ul'dah"] };
const PLACES = Object.fromEntries(C.map(c => [c.id, PLACES_OF[c.id] || KHURDAN_PLACES]));
const initPlaces = () => C.forEach(c => {
  const list = PLACES[c.id] || [];
  c.places = list.filter(pl => PLACE_REGION[pl]);
  const regs = list.map(pl => PLACE_REGION[pl] || REGION_NAME[pl]).filter(Boolean);
  // Régions masquées par défaut sur certaines fiches ; elles restent ajoutables depuis « Autres ».
  const hidden = HIDDEN_REGIONS[c.id] || [];
  c.regions = REGION_ORDER.filter(r => !hidden.includes(r));
});
const state = {}; C.forEach(c => state[c.id] = { mood:'', checked:new Set(), specials:[], slots:{}, places:new Set(), done:false });
let current = 'home', filter = 'all', groupFilter = 'all';
// Droits : chacun modifie ses personnages, et ne fait que lire ceux de l'autre.
// « me » vient du compte Google connecté (fixé par sync.js avant le premier affichage).
let me = null;
const PLAYER_NAME = Object.fromEntries(PLAYERS.map(p => [p.id, p.name]));
// Admin : rôle lu dans Firestore par sync.js (window.RP_ADMIN) ; dans l'aperçu, celui de la config.
const isAdminMe = () => window.RP_ADMIN ?? !!PLAYERS.find(p => p.id === me)?.admin;
// ---------- Nouvelles : ce que l'autre joueur a ajouté sur vos personnages ----------
const NEWS = [];   // { to, text, charId, key, read, at (heure de création) }
let newsDayOpen = false;   // menu « Nouvelles du jour » ouvert ou replié (garde l'état entre deux affichages)
const playerOf = id => C.find(c => c.id === id)?.player;
const notify = (from, to, text, key) => {
  if (!isChar(to) || playerOf(from) === playerOf(to)) return;          // seulement d'un joueur à l'autre
  if (NEWS.some(n => n.key === key)) return;
  NEWS.unshift({ to: playerOf(to), text, charId: to, key, read: false, src: from, at: Date.now() });
};
// Phrases tirées au sort (la même pour une même nuit).
const queName = n => (/^[aeiouéèh]/i.test(n) ? "qu'" : 'que ') + n;
const deName = n => (/^[aeiouéèh]/i.test(n) ? "d'" : 'de ') + n;
const pickLine = (list, key) => list[Math.floor(seeded(key) * list.length)];
const NIGHT_LINES = [
  a => `${a} l'assure, la nuit a été chaude !`,
  a => `${a} a passé une nuit brûlante…`,
  a => `Les draps ${deName(a)} s'en souviennent encore.`,
  a => `${a} n'a pas beaucoup dormi cette nuit.`,
  a => `Nuit agitée pour ${a} : personne ne s'en plaindra.`,
  (a, b) => `${a} et ${b} ont fait grimper la température cette nuit.`,
  a => `Le feu de camp s'est éteint, pas celui de ${a}.`,
  a => `${a} affiche ce matin un sourire très satisfait.`,
  (a, b) => `${a} et ${b} n'ont pas vu passer la nuit.`,
  a => `Il paraît que ${a} a encore les joues rouges.`,
  (a, b) => `Nuit de braise pour ${a} et ${b}.`,
];
// Réservées aux couples khurdans (les deux personnages dans la catégorie Khurdans).
const NIGHT_LINES_KHURDAN = [
  (a, b) => `${a} et ${b} ont réveillé les voisins… et peut-être les chevaux.`,
];
// Jours de travail récurrents (réglés par l'admin) : ces soirs-là, le partenaire ne peut pas cocher une nuit avec ce personnage.
const WORKDAYS = {};   // id → Set de jours (1 = lundi … 7 = dimanche)
const DAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const weekday = d => (d.getDay() + 6) % 7 + 1;
const worksTonight = id => !!WORKDAYS[id]?.has(weekday(rpDay));
const blockedWith = (id, w) => w && isChar(w) && partnerOf(w) === id && worksTonight(w);
const workdaysBlock = id => !WORKDAYS[id] || !partnerOf(id) ? '' : `<section><h2>Jours de travail</h2>
  <div class="place-list" role="group" aria-label="Jours de travail récurrents">${DAY_NAMES.map((d, i) => `<button type="button" data-workday="${i + 1}" aria-pressed="${WORKDAYS[id].has(i + 1)}">${d}</button>`).join('')}</div>
  <p class="reserved">${worksTonight(id) ? `${nameOf(id)} travaille ce soir : ${nameOf(partnerOf(id))} ne pourra pas cocher sa nuit avec ${isFem(id) ? 'elle' : 'lui'}.` : `Ces soirs-là, ${nameOf(partnerOf(id))} ne pourra pas cocher sa nuit avec ${isFem(id) ? 'elle' : 'lui'}.`}</p>
</section>`;
const isKhurdan = id => isChar(id) && C.find(c => c.id === id).groups.includes('Khurdans');
const nightLinesFor = (a, b) => [...NIGHT_LINES, ...(isKhurdan(a) && isKhurdan(b) ? NIGHT_LINES_KHURDAN : [])];
// Nuit sans protection : le joueur de la femme concernée est averti, quel que soit le joueur qui l'a cochée.
const RISK_LINES = [
  (f, m) => `${f} a-t-elle rencontré un champion parmi les compétiteurs de ${m} ?`,
  (f, m) => `${m} ne s'est pas protégé : la course est lancée chez ${f}…`,
  (f, m) => `Les petits nageurs de ${m} ont tenté leur chance chez ${f} cette nuit.`,
  (f, m) => `Faut-il prévoir un berceau pour ${f} ? ${m} ne s'est pas protégé.`,
  (f, m) => `Loterie de la nuit : ${f} a-t-elle tiré le bon numéro avec ${m} ?`,
  (f, m) => `${m} a joué sans filet avec ${f}. Réponse dans neuf lunes ?`,
  (f, m) => `Un petit ${m} est-il en route chez ${f} ?`,
  (f, m) => `Pas de bouclier pour ${m} cette nuit : ${f} gardera-t-elle un souvenir durable ?`,
  (f, m) => `${m} a semé sans compter chez ${f}. La récolte sera-t-elle bonne ?`,
];
// Retire les nouvelles du jour devenues fausses (nuit annulée, partenaire changé, protection cochée).
const dropNews = keys => { for (let i = NEWS.length - 1; i >= 0; i--) if (keys.includes(NEWS[i].key)) NEWS.splice(i, 1); window.RP_SYNC?.dropNews(keys); };
// ---------- Activités communes : d'autres personnages de l'appli cochés sur une activité (withActs[activité] = [ids]) ----------
const withOf = (wa, l) => (wa?.[l] || []).filter(isChar);
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
const withTxt = (wa, l) => (w => w.length ? ' avec ' + andList(w.map(nameOf)) : '')(withOf(wa, l));
const withKey = (id, other, l) => 'with:' + keyOf(rpDay) + ':' + id + ':' + other + ':' + l;
// Pas d'activité commune sur un voyage (il a sa section) ni sur une activité intime.
const canShareAct = l => l !== 'Voyage' && !/^Sexe avec /i.test(l);
const setWith = (id, l, other, on, quiet = false) => {
  const s = state[id], cur = new Set(withOf(s.withActs, l));
  on ? cur.add(other) : cur.delete(other);
  s.withActs ||= {};
  if (cur.size) s.withActs[l] = [...cur]; else delete s.withActs[l];
  if (on && !quiet) notify(id, other, `${nameOf(id)} a noté « ${l} » avec ${nameOf(other)}.`, withKey(id, other, l));
  else dropNews([withKey(id, other, l)]);
};
// Activités où un autre personnage (fiche validée) a mentionné celui-ci aujourd'hui.
const sharedActsOf = id => C.filter(x => x.id !== id && state[x.id]?.done).flatMap(x => Object.entries(state[x.id].withActs || {})
  .filter(([l, ids]) => ids.includes(id) && state[x.id].checked?.has(l) && !state[x.id].withFrom?.[l]).map(([l, ids]) => ({ from: x.id, act: l, others: ids.filter(o => o !== id && isChar(o)) })));
const sharedActsHtml = (id, canJoin) => {
  const L = sharedActsOf(id), E = evActsOf(id), D = evDayActsOf(id); if (!L.length && !E.length && !D.length) return '';
  const evItems = E.map(x => `<div class="shared-item"><span>${icon(evType(x.e.type).icon)}Événement de l'Iloh : « ${esc(x.e.text)} »${goingOf(x.e).length > 1 ? ` avec ${esc(andList(goingOf(x.e).filter(o => o !== id).map(nameOf)))}` : ''}.</span>
    ${canJoin ? state[id].checked.has(x.act) ? '<small class="joined">✓ Sur la fiche</small>' : `<button type="button" class="join-btn" data-ev-act="${x.evId}">${icon('plus')}L'ajouter à la fiche ${deName(nameOf(id))}</button>` : ''}</div>`).join('');
  const dayItems = D.map(x => { const o = evDayWho(x.a).filter(c => c !== id); return `<div class="shared-item"><span>${icon('flag')}Événement du jour « ${esc(x.e.text)} » : ${esc(x.a.text)}${o.length ? ` avec ${esc(andList(o.map(nameOf)))}` : ''}.</span>
    ${canJoin ? state[id].checked.has(x.act) ? '<small class="joined">✓ Sur la fiche</small>' : `<button type="button" class="join-btn" data-evd-fiche="${x.evId}:${x.aid}">${icon('plus')}L'ajouter à la fiche ${deName(nameOf(id))}</button>` : ''}</div>`; }).join('');
  return `<div class="shared-acts"><p class="shared-h">${icon('users')}Activités communes du jour</p>${dayItems}${evItems}${L.map(a => `<div class="shared-item"><span>${esc(nameOf(a.from))} a noté « ${esc(a.act)} » avec ${esc(andList([nameOf(id), ...a.others.map(nameOf)]))}.</span>
    ${canJoin ? state[id].checked.has(a.act) ? '<small class="joined">✓ Sur la fiche</small>' : `${joinPickHtml(id, a)}<button type="button" class="join-btn" data-join-from="${a.from}" data-join-act="${esc(a.act)}">${icon('plus')}L'ajouter à la fiche ${deName(nameOf(id))}</button>` : ''}</div>`).join('')}</div>`;
};
// Reprend l'activité d'un autre personnage : cochée (en activité spéciale si elle n'est pas dans la liste), mêmes moments, mêmes personnages.
// Avant de reprendre une activité commune, on peut retirer des personnages proposés (l'auteur reste toujours).
const joinSkip = {};   // 'personnage|auteur|activité' → personnages retirés
const joinSkipOf = (id, from, l) => joinSkip[id + '|' + from + '|' + l] ||= new Set();
const joinPickHtml = (id, a) => { if (!a.others.length) return ''; const skip = joinSkipOf(id, a.from, a.act);
  return `<div class="join-pick" role="group" aria-label="Avec qui ?"><small>Avec :</small><span class="join-fixed">${esc(nameOf(a.from))}</span>${a.others.map(o =>
    `<button type="button" data-jp-who="${esc(o)}" data-jp-from="${a.from}" data-jp-act="${esc(a.act)}" aria-pressed="${!skip.has(o)}">${esc(nameOf(o))}</button>`).join('')}</div>`; };
document.addEventListener('click', e => { const b = e.target.closest('[data-jp-who]'); if (!b || !isChar(current)) return;
  const skip = joinSkipOf(current, b.dataset.jpFrom, b.dataset.jpAct), w = b.dataset.jpWho; skip.has(w) ? skip.delete(w) : skip.add(w);
  const y = window.scrollY; renderChar(current); window.scrollTo({ top: y }); });
const joinAct = (id, from, l) => {
  const skip = joinSkipOf(id, from, l);
  const s = state[id], c = C.find(x => x.id === id);
  if (!allActs(c).includes(l) && !s.specials.includes(l)) s.specials.push(l);
  s.checked.add(l);
  if (!s.slots[l] && state[from].slots?.[l]?.length) s.slots[l] = [...state[from].slots[l]];
  const told = new Set([playerOf(id)]);   // une seule nouvelle par joueur
  // Reprise : seul l'auteur est prévenu ; les autres personnages ont déjà eu la proposition de l'auteur (pas de nouvelle proposition).
  (s.withFrom ||= {})[l] = from;
  [from, ...withOf(state[from].withActs, l).filter(o => o !== id && !skip.has(o))].forEach(o => { setWith(id, l, o, true, o !== from || told.has(playerOf(o))); told.add(playerOf(o)); });
  saveComplement(id);
};
const clearWith = (id, l) => { const s = state[id]; withOf(s.withActs, l).forEach(o => dropNews([withKey(id, o, l)])); if (s.withActs) delete s.withActs[l]; if (s.withFrom) delete s.withFrom[l]; };
// ---------- Compléments Iloh des fiches recopiées de Journée RP ----------
// La fiche vient de Journée RP (lecture seule ici) ; son joueur peut y ajouter, dans Iloh seulement, les personnages
// présents sur une activité, les activités communes reprises d'autres fiches, et des activités propres à l'Iloh.
// Enregistré à part (extras/{id}/months/{AAAA-MM}), jamais écrasé par la recopie, jamais renvoyé vers Journée RP.
const canComplete = id => isMirror(id) && playerOf(id) === me;
// Activités du jour venues de Journée RP (le reste a été ajouté dans Iloh).
const mirrorBase = id => new Set(window.RP_SYNC?.rawToday?.(id)?.checked?.$set || []);
const extraOf = id => {
  const s = state[id], base = mirrorBase(id), added = [...s.checked].filter(l => !base.has(l));
  return { added, slots: Object.fromEntries(added.filter(l => s.slots?.[l]?.length).map(l => [l, [...s.slots[l]]])), withActs: JSON.parse(JSON.stringify(s.withActs || {})), withFrom: { ...(s.withFrom || {}) },
    joinedOf: { ...(s.joinedOf || {}) }, huntCrew: JSON.parse(JSON.stringify(s.huntCrew || {})) };
};
const saveComplement = id => { if (canComplete(id)) window.RP_SYNC?.saveExtra?.(id, extraOf(id)); };
const complOpen = new Set();
const withPickHtml = (id, label, attr) => { const withIds = withOf(state[id].withActs, label), fold = attr === 'x' ? 'data-xwith-fold' : 'data-with-fold';
  return `<details class="with-pick" ${fold}="${esc(label)}" ${(attr === 'x' ? complOpen : withOpen).has(id + ':' + label) ? 'open' : ''}>
    <summary>${icon('users')}<span>${withIds.length ? 'Avec ' + esc(andList(withIds.map(nameOf))) : 'Avec d\'autres personnages ?'}</span></summary>
    <div class="place-list subs" role="group" aria-label="Personnages présents">${C.filter(x => x.id !== id).sort((a, b) => a.name.localeCompare(b.name, 'fr'))
      .map(x => `<button type="button" data-${attr === 'x' ? 'xshare' : 'share'}-act="${esc(label)}" data-${attr === 'x' ? 'xshare' : 'share'}="${x.id}" aria-pressed="${withIds.includes(x.id)}">${esc(x.name)}</button>`).join('')}</div></details>`; };
const complementHtml = id => {
  if (!canComplete(id)) return '';
  const s = state[id], c = C.find(x => x.id === id), base = mirrorBase(id), acts = [...s.checked].filter(canShareAct);
  return `<section class="compl"><p class="shared-h">${icon('users')}Compléments pour l'Iloh</p>
    <p class="reserved">La fiche vient de Journée RP. Ici, tu ajoutes seulement ce qui concerne le groupe ; Journée RP n'est pas modifié.</p>
    ${acts.map(l => `<div class="compl-act"><p class="compl-name">${esc(l)}${base.has(l) ? '' : ` <small>· ajoutée dans Iloh</small> <button type="button" class="link small" data-xdel="${esc(l)}" aria-label="Retirer ${esc(l)}">Retirer</button>`}</p>
      ${withPickHtml(id, l, 'x')}</div>`).join('') || '<p class="reserved">Aucune activité pour l\'instant aujourd\'hui.</p>'}
    <div class="special-row"><input type="text" id="xadd-${id}" data-list="xacts-${id}" placeholder="Ajouter une activité de l'Iloh" enterkeyhint="done">
      <button type="button" class="btn" data-xadd="${id}">Ajouter</button></div>
    <datalist id="xacts-${id}">${allActs(c).filter(l => !s.checked.has(l) && l !== 'Voyage').map(l => `<option value="${esc(l)}">`).join('')}</datalist></section>`;
};
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details[data-xwith-fold]')) return; const k = current + ':' + d.dataset.xwithFold; d.open ? complOpen.add(k) : complOpen.delete(k); }, true);
document.addEventListener('click', e => {
  const id = current; if (!canComplete(id)) return;
  const sh = e.target.closest('[data-xshare]'), del = e.target.closest('[data-xdel]'), add = e.target.closest('[data-xadd]'), join = e.target.closest('.compl-join');
  if (sh) { setWith(id, sh.dataset.xshareAct, sh.dataset.xshare, sh.getAttribute('aria-pressed') !== 'true'); saveComplement(id); return renderChar(id); }
  if (del) { const l = del.dataset.xdel, s = state[id]; s.checked.delete(l); delete s.slots[l]; clearWith(id, l); s.specials = s.specials.filter(x => x !== l); saveComplement(id); return renderChar(id); }
  if (add) { const f = document.getElementById('xadd-' + id), l = f.value.trim(); if (!l) return f.focus();
    const s = state[id], c = C.find(x => x.id === id); if (!allActs(c).includes(l) && !s.specials.includes(l)) s.specials.push(l);
    s.checked.add(l); saveComplement(id); return renderChar(id); }
});
document.addEventListener('keydown', e => { if (e.target.id?.startsWith?.('xadd-') && e.key === 'Enter') { e.preventDefault(); document.querySelector(`[data-xadd="${e.target.id.slice(5)}"]`)?.click(); } });

const pairKeys = (a, b) => { const d = keyOf(rpDay); return ['night:' + d + ':' + [a, b].sort().join('+'), 'risk:' + d + ':' + a + ':' + b, 'risk:' + d + ':' + b + ':' + a]; };
const checkRisk = id => {
  const n = nightOf(id); if (!n.hot || !n.with) return;
  const pair = [id, n.with], woman = pair.find(x => isChar(x) && isFem(x)), man = pair.find(x => x !== woman);
  if (!woman || !man) return;
  const unsafe = isChar(man) ? !isFem(man) && !state[man].protect : !pnjProtect(woman, man);
  if (!unsafe) return;
  const key = 'risk:' + keyOf(rpDay) + ':' + woman + ':' + man;
  if (NEWS.some(x => x.key === key)) return;
  // Une seule phrase, claire : « X ne s'est pas protégé. Y est-elle enceinte ? », pour le joueur de Y (sauf s'il l'a cochée lui-même).
  if (playerOf(woman) === playerOf(id)) return;
  const text = `${whoLabel(man)} ne s'est pas protégé. ${nameOf(woman)} est-elle enceinte ?`;
  NEWS.unshift({ to: playerOf(woman), text, charId: woman, key, read: false, src: id, at: Date.now() });
};
// ---------- Carte de l'Iloh : les 53 yourtes (x, y = pastille du numéro sur la carte, en % de l'image) ----------
// chars : occupants ; kind : lieu (fonction), libre (à prendre), invites, speciale ; map : nom écrit sur la carte ; size : taille du dessin.
const YURTS = {
  1: { x:89.31, y:52.88, chars:['tamachag','taiga'], map:'Yourte du khan et de la khatun', size:'xl' },
  2: { x:91.36, y:69.25, kind:'speciale' },
  3: { x:95.07, y:74.55, kind:'speciale' },
  4: { x:83.5, y:70.08, kind:'lieu', label:'Yourte des Faucons', size:'l' },
  5: { x:73.24, y:62.7, chars:['reaksa'], map:'Yourte de la Dresseuse', size:'m' },
  6: { x:64.61, y:71.28, kind:'lieu', label:'Yourte des Tatouages', staff:['inkaraa'] },
  7: { x:72.27, y:76.6, kind:'lieu', label:'Yourte des Captifs', size:'m' },
  8: { x:84.42, y:84.53, chars:['altan'] },
  9: { x:78.86, y:89.96, chars:['buyan'] },
  10: { x:71.88, y:89.19, kind:'libre' },
  11: { x:57.67, y:81.2, kind:'libre' },
  12: { x:53.81, y:85.55, kind:'libre' },
  13: { x:48.0, y:80.18, kind:'libre' },
  14: { x:56.3, y:67.71, chars:['cheyenne'], map:'Guérisseuse', size:'m' },
  15: { x:47.56, y:64.07, kind:'lieu', label:'Yourte des Soins', size:'l' },
  16: { x:46.45, y:87.28, kind:'lieu', label:"Yourte d'agriculture", size:'m' },
  17: { x:39.6, y:83.25, kind:'libre' },
  18: { x:35.69, y:87.72, kind:'libre' },
  19: { x:25.54, y:90.22, chars:['shiruun'] },
  20: { x:26.12, y:78.84, chars:['ogloo'] },
  21: { x:18.07, y:84.21, chars:['taivan'] },
  22: { x:13.18, y:82.1, kind:'libre' },
  23: { x:24.27, y:67.71, kind:'libre' },
  24: { x:16.5, y:68.29, kind:'lieu', label:'Yourte des Ateliers', size:'l' },
  25: { x:11.28, y:63.55, chars:['boroo'] },
  26: { x:8.01, y:70.2, kind:'libre' },
  27: { x:3.81, y:65.73, kind:'libre' },
  28: { x:8.69, y:50.32, chars:['henbilee'], map:"Yourte de l'Udgan", size:'l' },
  29: { x:15.77, y:44.88, chars:['djokhodthai'] },
  30: { x:11.04, y:41.62, kind:'libre' },
  31: { x:5.91, y:36.51, kind:'libre' },
  32: { x:16.94, y:36.7, kind:'libre' },
  33: { x:12.94, y:29.35, chars:['khubunjin'] },
  34: { x:8.94, y:24.36, chars:['ankhbayar','khubunjin'] },
  35: { x:18.07, y:22.06, kind:'libre' },
  36: { x:23.49, y:25.58, kind:'libre' },
  37: { x:23.78, y:34.14, kind:'lieu', label:'Yourte des Savoirs', size:'l' },
  38: { x:32.67, y:36.0, kind:'libre' },
  39: { x:29.54, y:28.64, kind:'libre' },
  40: { x:27.39, y:17.97, kind:'libre' },
  41: { x:37.99, y:30.37, kind:'libre' },
  42: { x:41.75, y:19.12, chars:['javkhaanhun'] },
  43: { x:49.22, y:21.04, kind:'lieu', label:'Yourte Commune', size:'xxl' },
  44: { x:58.5, y:18.93, chars:['khokkutsai','inkaraa'] },
  45: { x:60.94, y:29.41, kind:'invites', map:'Baras', size:'m' },
  46: { x:66.6, y:23.59, kind:'libre', elite:true },
  47: { x:68.4, y:10.15, kind:'invites', map:'Dhole', size:'m' },
  48: { x:74.27, y:20.65, kind:'libre', elite:true },
  49: { x:70.31, y:33.31, kind:'invites', map:'Hainag', size:'m' },
  50: { x:75.49, y:28.64, kind:'libre', elite:true },
  51: { x:80.86, y:25.96, kind:'libre', elite:true },
  52: { x:87.4, y:30.24, kind:'libre', elite:true },
  53: { x:95.41, y:45.59, kind:'invites', map:'Mammouth', size:'m' },
};
const YURT_SIZE = { s:[6.4, 9], m:[8.4, 12.5], l:[9.2, 13.5], xl:[10.5, 15.5], xxl:[14, 17.5] };   // largeur, hauteur de la zone cliquable (%)
// Autres lieux de la carte (x, y = coin haut gauche ; w, h = taille, en % de l'image). Les yourtes passent par-dessus.
const ILOH_SPOTS = {
  // Tours de guet : la zone couvre la tour et son nom écrit dessous.
  tour1: { x:31.9, y:12.2, w:5.4, h:15.6, kind:'tour', title:'Bourane', side:'Tour du nord' },
  tour2: { x:92.4, y:27.4, w:5.6, h:15.4, kind:'tour', title:'Sarman', side:"Tour de l'est" },
  tour3: { x:60.6, y:80.9, w:6.4, h:15.4, kind:'tour', title:'Karabourane', side:'Tour du sud' },
  tour4: { x:0.8, y:75.1, w:6.8, h:15.6, kind:'tour', title:'Soukhoveï', side:"Tour de l'ouest" },
  arc: { x:26.1, y:1.3, w:38.5, h:15, kind:'zone', title:"Zone d'entraînement des guerriers et guerrières" },
  // Les chevaux khurdans ont deux enclos, de part et d'autre de l'Iloh.
  chevaux2: { x:1.5, y:2, w:21.5, h:19.5, kind:'zone', title:'Enclos ouest des chevaux khurdans' },
  chevaux: { x:74, y:7.3, w:24.5, h:23.6, kind:'zone', title:'Enclos est des chevaux khurdans' },
  ours: { x:76.4, y:36.2, w:12.6, h:15.8, kind:'zone', title:'Enclos de Duulakh' },
  ruches: { x:29.3, y:66.4, w:10.5, h:17, kind:'zone', title:"Moutons et ruches d'Ogloo", chars:['ogloo'] },
};
// Invités : ils changent selon qui séjourne sur l'Iloh (shared/iloh.guests dans la base, modifiable depuis la carte).
const ILOH_GUESTS = { 53: ['davaajav'] };   // valeur de départ, remplacée par celle de la base dès qu'elle existe
const occupantsOf = n => YURTS[n]?.chars || (YURTS[n]?.kind === 'invites' ? (ILOH_GUESTS[n] || []).filter(isChar) : null);
// staff : personnages qui tiennent un lieu commun (ils habitent ailleurs, leur yourte reste celle où ils vivent).
const yurtOf = id => Object.keys(YURTS).find(n => occupantsOf(n)?.includes(id)) || null;
const peopleOf = n => [...(occupantsOf(n) || []), ...(YURTS[n]?.staff || [])].filter(isChar);
// Personnages qu'on peut accueillir : ceux qui n'ont pas de yourte à eux et ne sont pas déjà invités.
const guestCandidates = () => C.filter(c => !yurtOf(c.id)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
const setGuests = (n, list) => { ILOH_GUESTS[n] = list; window.RP_SYNC?.saveIloh({ guests: { ...ILOH_GUESTS } }); ilohRefresh(); };
const yurtTitle = y => y.chars ? andList(y.chars.map(nameOf)) : y.kind === 'lieu' ? y.label : y.kind === 'invites' ? 'Les invités'
  : y.kind === 'speciale' ? 'Yourte spéciale' : y.elite ? 'Yourte à prendre (élite)' : 'Yourte à prendre';
const ILOH_ZOOMS = [1, 1.5, 2, 3];
const ilohView = { sel: null, from: null, z: 1, who: false };   // who : « Qui est où aujourd'hui »   // sel : numéro de yourte ou clé d'ILOH_SPOTS ; z : zoom (1 à 3)
const openIloh = (from, sel) => { Object.assign(ilohView, { from: from || null, sel: sel || (from && yurtOf(from)) || null }); go('iloh'); centerYurt(ilohView.sel, false); };
// Qui est où aujourd'hui : à l'Iloh (fiche du jour remplie, pas en voyage), en voyage, ou pas encore de nouvelles.
const travels = st => st.checked?.has('Voyage') || !!st.trip;
const whereOf = cid => { const st = state[cid]; return !st?.done ? 'none' : travels(st) ? 'away' : 'here'; };
const tripDest = st => st.trip?.to ? legLabel(st.trip.to) : '';
const yurtWhere = n => { const w = (occupantsOf(n) || []).map(whereOf); return w.includes('here') ? 'here' : w.includes('away') ? 'away' : w.length ? 'none' : ''; };
const yurtTodayHtml = cid => { const st = state[cid], place = travels(st) ? (tripDest(st) && tripDest(st) !== '…' ? 'en voyage vers ' + tripDest(st) : 'en voyage') : st.places?.size ? [...st.places][0] : '';
  return st.done ? `<span class="yc-today">${st.mood ? `« ${esc(st.mood)} »` : 'Journée racontée'}${place ? ' · ' + esc(place) : ''}</span>` : '<span class="yc-today dim">Pas encore de fiche aujourd\'hui</span>'; };
const occupantHtml = cid => { const c = C.find(x => x.id === cid); if (!c) return '';
  return `<div class="yc-char"><b><i class="yc-dot" style="background:${PLAYERS.find(p => p.id === c.player)?.color || 'var(--dim)'}"></i>${esc(c.name)}${c.surname ? ` <small>${esc(c.surname)}</small>` : ''}</b>
    ${yurtTodayHtml(cid)}<button type="button" class="link small" data-go="${cid}">Voir la fiche ${deName(c.name)} ›</button></div>`; };
const ilohCardHtml = key => {
  const spot = ILOH_SPOTS[key], y = YURTS[key]; if (!spot && !y) return '';
  const head = spot ? `<p class="yc-kicker">${spot.kind === 'tour' ? 'Tour de guet' + (spot.side ? ' · ' + spot.side : '') : 'Lieu de l\'Iloh'}</p><h3>${esc(spot.title)}</h3>`
    : `<p class="yc-kicker">Yourte n° ${key}${y.map ? ' · ' + esc(y.map) : ''}</p>${y.chars ? '' : `<h3>${esc(yurtTitle(y))}</h3>`}`;
  const body = y?.kind === 'invites' ? `${occupantsOf(key).map(cid => `<div class="yc-guest">${occupantHtml(cid)}<button type="button" class="link small danger" data-guest-del="${key}:${cid}">Retirer ${deName(nameOf(cid))} de la yourte</button></div>`).join('')
      || '<p class="yc-desc">Aucun invité en ce moment.</p>'}
      ${guestCandidates().length ? `<label class="yc-add"><span class="sr-only">Accueillir un invité</span><select data-guest-add="${key}"><option value="">Accueillir un invité…</option>
        ${guestCandidates().map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>` : ''}`
    : (spot || y).chars ? (spot || y).chars.map(occupantHtml).join('')
    : y?.staff ? y.staff.map(occupantHtml).join('')
    : spot ? '' : `<p class="yc-desc">${y.kind === 'lieu' ? 'Lieu commun de l\'Iloh.' : y.kind === 'invites' ? 'Yourte réservée aux invités de l\'Iloh.' : y.kind === 'speciale' ? 'Yourte spéciale.' : y.elite ? 'Yourte libre, réservée à l\'élite.' : 'Yourte libre : elle attend son occupant.'}</p>`;
  return `<div class="yurt-card" role="dialog" aria-label="${esc(spot ? spot.title : 'Yourte ' + key)}">
    <button type="button" class="link ico-btn yc-close" data-yurt-close aria-label="Fermer">×</button>${head}${body}</div>`;
};
function renderIloh() {
  root.className = 't-khurdan';
  const from = ilohView.from && C.find(c => c.id === ilohView.from), sel = ilohView.sel == null ? null : String(ilohView.sel), z = ilohView.z;
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="${from ? from.id : 'home'}">‹ ${from ? 'Fiche ' + deName(from.name) : 'Accueil'}</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>L'Iloh</h1>
      <p class="date">${from ? yurtOf(from.id) ? `Yourte ${deName(esc(from.name))} : n° ${yurtOf(from.id)}` : `${esc(from.name)} n'a pas encore de yourte sur l'Iloh.` : 'Touche une yourte pour voir qui l\'habite.'}</p></header>
    <div class="iloh-wrap">
      <div class="iloh-zoom" role="group" aria-label="Zoom de la carte">
        <button type="button" class="btn" data-iloh-zoom="-1" aria-label="Dézoomer" ${z > 1 ? '' : 'disabled'}>−</button>
        <span class="iloh-zlabel" aria-live="polite">${Math.round(z * 100)} %</span>
        <button type="button" class="btn" data-iloh-zoom="1" aria-label="Zoomer" ${z < ILOH_ZMAX ? '' : 'disabled'}>+</button>
        <button type="button" class="chip-link who-btn" data-iloh-who aria-pressed="${ilohView.who}">${icon('users')}Qui est où aujourd'hui ?</button></div>
      <div class="iloh-scroll${z > 1 ? ' zoomed' : ''}"><div class="iloh-map${ilohView.who ? ' who' : ''}" style="--z:${z}">
        <img src="iloh-carte.webp" alt="Carte de l'Iloh : 53 yourtes numérotées autour de la grande place" width="2048" height="1564" draggable="false">
        ${Object.entries(ILOH_SPOTS).map(([k, p]) => `<button type="button" class="iloh-spot k-${p.kind} ${sel === k ? 'sel' : ''}" data-yurt="${k}"
          style="left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%" aria-label="${esc(p.title)}" aria-pressed="${sel === k}"></button>`).join('')}
        ${Object.entries(YURTS).map(([n, y]) => { const [w, h] = YURT_SIZE[y.size || 's'];
          const occ = peopleOf(n);
          return `<button type="button" class="yurt-hit ${y.chars ? 'occ' : 'k-' + (y.kind || 'libre')} ${sel === n ? 'sel' : ''} ${ilohView.who && yurtWhere(n) ? 'w-' + yurtWhere(n) : ''}" data-yurt="${n}"
            style="left:${y.x - w / 2}%;top:${y.y - 1.8}%;width:${w}%;height:${h}%" aria-label="Yourte ${n} : ${esc(yurtTitle(y))}" aria-pressed="${sel === n}">
            ${occ?.length ? `<span class="yurt-dots">${occ.map(cid => `<i style="background:${PLAYERS.find(p => p.id === playerOf(cid))?.color}"></i>`).join('')}</span>` : ''}</button>`; }).join('')}
      </div></div>
      ${sel ? ilohCardHtml(sel) : ''}
    </div>
    ${ilohView.who ? (() => { const all = C.map(c => [c, whereOf(c.id)]), here = all.filter(x => x[1] === 'here'), away = all.filter(x => x[1] === 'away');
      return `<div class="who-sum"><p><span class="yurt-key w-here"></span> <b>À l'Iloh (${here.length})</b> : ${esc(here.map(x => x[0].name).join(', ') || 'personne pour l\'instant')}</p>
        <p><span class="yurt-key w-away"></span> <b>En voyage (${away.length})</b> : ${away.length ? away.map(([c]) => esc(c.name) + (tripDest(state[c.id]) && tripDest(state[c.id]) !== '…' ? ` <small>(${esc(tripDest(state[c.id]))})</small>` : '')).join(', ') : 'personne'}</p>
        <p><span class="yurt-key w-none"></span> Pas encore de fiche aujourd'hui : ${all.length - here.length - away.length}</p></div>`; })()
    : `<p class="reserved cal-legend"><span class="yurt-key occ"></span> habitée (couleur du joueur) · <span class="yurt-key k-lieu"></span> lieu commun · <span class="yurt-key k-invites"></span> invités · <span class="yurt-key k-libre"></span> à prendre</p>`}`;
  const sc = document.querySelector('.iloh-scroll');
  sc.addEventListener('scroll', placeIlohCard, { passive: true });
  // Molette de la souris sur la carte (PC) : zoom autour du pointeur. Aux limites, la page défile normalement.
  // Carte zoomée : on la fait glisser à la souris (clic maintenu) pour s'y déplacer ; un vrai glissé n'ouvre pas de fiche.
  let drag = null;
  sc.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || ilohView.z <= 1) return;
    drag = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false, id: e.pointerId };
  });
  sc.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) { drag.moved = true; sc.classList.add('dragging'); try { sc.setPointerCapture(drag.id); } catch {} }
    sc.scrollLeft = drag.l - dx; sc.scrollTop = drag.t - dy; e.preventDefault();
  });
  const endDrag = () => { if (!drag) return; if (drag.moved) { ilohDragged = Date.now(); sc.classList.remove('dragging'); } drag = null; };
  sc.addEventListener('pointerup', endDrag); sc.addEventListener('pointercancel', endDrag);
  sc.addEventListener('dragstart', e => e.preventDefault());
  sc.addEventListener('wheel', e => {
    if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // défilement horizontal (pavé tactile) : on laisse faire
    const zin = e.deltaY < 0;
    if ((!zin && ilohView.z <= 1) || (zin && ilohView.z >= ILOH_ZMAX)) return;
    e.preventDefault();
    const r = sc.getBoundingClientRect(), k = e.deltaMode === 1 ? .05 : e.deltaMode === 2 ? 1 : .0015;
    setIlohZoom(ilohView.z * Math.exp(-e.deltaY * k), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  placeIlohCard();
}
// La fiche est posée hors de la carte qui défile : jamais coupée au bord. Elle suit la yourte quand on fait défiler la carte.
function placeIlohCard() {
  const card = document.querySelector('.yurt-card'), wrap = document.querySelector('.iloh-wrap'), hit = ilohView.sel != null && document.querySelector(`[data-yurt="${ilohView.sel}"]`);
  if (!card || !wrap || !hit) return;
  const W = wrap.getBoundingClientRect(), H = hit.getBoundingClientRect(), sc = document.querySelector('.iloh-scroll').getBoundingClientRect();
  const cw = card.offsetWidth, ch = card.offsetHeight, m = 6;
  const cx = Math.min(Math.max(H.left + H.width / 2, sc.left), sc.right) - W.left;
  const left = Math.min(Math.max(cx - cw / 2, m), W.width - cw - m);
  const top = Math.min(Math.max(H.top, sc.top), sc.bottom) - W.top, bottom = Math.min(Math.max(H.bottom, sc.top), sc.bottom) - W.top;
  // Au-dessus de la yourte s'il y a la place dans le cadre de la carte, sinon en dessous.
  const above = top - ch - 8 >= sc.top - W.top, t = above ? top - ch - 8 : bottom + 8;
  card.style.left = left + 'px'; card.style.top = t + 'px';
}
// La carte (agrandie sur téléphone ou zoomée) défile : on amène le lieu choisi au milieu.
const centerYurt = (key, smooth) => {
  const sc = document.querySelector('.iloh-scroll'), y = YURTS[key] || ILOH_SPOTS[key];
  if (sc && y) {
    const cx = ILOH_SPOTS[key] ? y.x + y.w / 2 : y.x, cy = ILOH_SPOTS[key] ? y.y + y.h / 2 : y.y + 4;
    sc.scrollTo({ left: sc.scrollWidth * cx / 100 - sc.clientWidth / 2, top: sc.scrollHeight * cy / 100 - sc.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
  }
  placeIlohCard(); if (smooth) setTimeout(placeIlohCard, 450);
};
const ilohRefresh = (keep = true) => { const sc = document.querySelector('.iloh-scroll'), pos = sc ? [sc.scrollLeft, sc.scrollTop] : [0, 0], y = window.scrollY, h = fullH();
  renderIloh(); const sc2 = document.querySelector('.iloh-scroll'); if (sc2 && keep) { sc2.scrollLeft = pos[0]; sc2.scrollTop = pos[1]; }
  placeIlohCard(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
// Zoom : la carte grandit autour d'un point du cadre (le pointeur de la souris, ou le centre pour les boutons),
// sans réafficher la page. Les boutons passent d'un palier à l'autre ; la molette zoome en continu.
let ilohDragged = 0;
const ILOH_ZMAX = ILOH_ZOOMS[ILOH_ZOOMS.length - 1];
const setIlohZoom = (z, ax, ay) => {
  z = Math.round(Math.min(Math.max(z, 1), ILOH_ZMAX) * 100) / 100; if (z === ilohView.z) return;
  const sc = document.querySelector('.iloh-scroll'), map = document.querySelector('.iloh-map');
  ilohView.z = z; if (!sc || !map) return;
  ax ??= sc.clientWidth / 2; ay ??= sc.clientHeight / 2;
  const fx = (sc.scrollLeft + ax) / sc.scrollWidth, fy = (sc.scrollTop + ay) / sc.scrollHeight;
  map.style.setProperty('--z', z); sc.classList.toggle('zoomed', z > 1);
  sc.scrollLeft = fx * sc.scrollWidth - ax; sc.scrollTop = fy * sc.scrollHeight - ay;
  document.querySelector('.iloh-zlabel').textContent = Math.round(z * 100) + ' %';
  document.querySelector('[data-iloh-zoom="-1"]').disabled = z <= 1;
  document.querySelector('[data-iloh-zoom="1"]').disabled = z >= ILOH_ZMAX;
  placeIlohCard();
};
const zoomIloh = d => setIlohZoom(d > 0 ? ILOH_ZOOMS.find(x => x > ilohView.z + .01) ?? ILOH_ZMAX : [...ILOH_ZOOMS].reverse().find(x => x < ilohView.z - .01) ?? 1);
addEventListener('resize', () => { if (current === 'iloh') placeIlohCard(); });
document.addEventListener('change', e => { const s = e.target.closest?.('[data-guest-add]'); if (!s || !s.value) return;
  const n = s.dataset.guestAdd; setGuests(n, [...(ILOH_GUESTS[n] || []), s.value]); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-yurt]'), yo = e.target.closest('[data-yurt-of]'), zb = e.target.closest('[data-iloh-zoom]');
  if (yo) return openIloh(yo.dataset.yurtOf);
  if (zb) return zoomIloh(+zb.dataset.ilohZoom);
  if (e.target.closest('[data-iloh-who]')) { ilohView.who = !ilohView.who; return ilohRefresh(); }
  if (e.target.closest('[data-yurt-close]')) { ilohView.sel = null; return ilohRefresh(); }
  const gd = e.target.closest('[data-guest-del]');
  if (gd) { const [n, cid] = gd.dataset.guestDel.split(':'); return setGuests(n, (ILOH_GUESTS[n] || []).filter(x => x !== cid)); }
  if (b && Date.now() - ilohDragged < 300) return;   // fin d'un glissé de la carte : pas un clic
  if (b) { ilohView.sel = String(ilohView.sel) === b.dataset.yurt ? null : b.dataset.yurt; ilohRefresh(); if (ilohView.sel) centerYurt(ilohView.sel, true); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && current === 'iloh' && ilohView.sel) { ilohView.sel = null; ilohRefresh(); } });

// ---------- Logistique : demandes de matériel à Khokkutsai, responsable de la logistique ----------
// requests/{id} = { from (joueur), charId, item, note, at, status: 'pending' | 'done', doneAt }.
// Les règles Firestore réservent la liste complète au joueur de Khokkutsai ; chacun ne lit que ses propres demandes.
const LOGI_CHAR = 'khokkutsai';
const REQUESTS = {};   // rempli par sync.js
const isLogi = () => playerOf(LOGI_CHAR) === me;
const reqView = { char: null, msg: '', step: null };   // step : demande en cours de passage en préparation ou de refus
const fmtAt = ms => fmtDay(new Date(ms));
const addRequest = (charId, item, note) => {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at = Date.now();
  const r = { from: me, charId, item, note: note || '', at, status: 'pending' };
  REQUESTS[id] = r; window.RP_SYNC?.saveRequest(id, r);
  if (!isLogi()) NEWS.unshift({ to: playerOf(LOGI_CHAR), text: `Demande de matériel de ${nameOf(charId)} : ${item}`, charId: LOGI_CHAR, key: 'req:' + id, read: false, at });
};
// Étapes : en attente → en préparation (date prévue, facultative) → livrée ; ou refusée (motif). Une nouvelle à chaque étape.
const reqNews = (id, r, key, text) => { if (r.from !== me) NEWS.unshift({ to: r.from, text, charId: r.charId, key: key + ':' + id, read: false, at: Date.now() }); };
const reqStep = (id, patch) => { const r = REQUESTS[id]; Object.assign(r, patch); window.RP_SYNC?.updateRequest(id, patch); return r; };
const validateRequest = id => {
  const r = REQUESTS[id]; if (!r || r.status === 'done' || r.status === 'refused') return;
  reqStep(id, { status: 'done', doneAt: Date.now() });
  reqNews(id, r, 'reqok', `Commande « ${r.item} » : livraison aujourd'hui. Merci au responsable de la logistique !`);
};
const prepareRequest = (id, eta) => {
  const r = REQUESTS[id]; if (!r || r.status !== 'pending') return;
  reqStep(id, { status: 'preparing', eta: eta || null, stepAt: Date.now() });
  reqNews(id, r, 'reqprep', `Commande « ${r.item} » en préparation${eta ? ` : livraison prévue le ${fmtIso(eta)}` : ''}.`);
};
const refuseRequest = (id, reason) => {
  const r = REQUESTS[id]; if (!r || !['pending', 'preparing'].includes(r.status)) return;
  reqStep(id, { status: 'refused', reason: reason || '', stepAt: Date.now() });
  reqNews(id, r, 'reqno', `Commande « ${r.item} » refusée${reason ? ` : ${reason}` : ''}.`);
};
const cancelRequest = id => { const r = REQUESTS[id]; if (!r || r.status !== 'pending' || r.from !== me) return;
  delete REQUESTS[id]; window.RP_SYNC?.deleteRequest(id); dropNews(['req:' + id]); };
const REQ_STATUS = { pending: 'En attente', preparing: 'En préparation', done: 'Livrée', refused: 'Refusée' };
const reqLine = ([id, r], logi) => `<li class="req ${r.status}"><div><b>${esc(r.item)}</b>
    <small>${logi ? `Pour ${esc(nameOf(r.charId))} · ` : `${esc(nameOf(r.charId))} · `}demandé le ${fmtAt(r.at)}${r.status === 'done' ? ` · livré le ${fmtAt(r.doneAt)}` : ''}${r.status === 'preparing' && r.eta ? ` · livraison prévue le ${fmtIso(r.eta)}` : ''}</small>
    ${r.note ? `<span class="req-note">${esc(r.note)}</span>` : ''}
    ${r.status === 'refused' && r.reason ? `<span class="req-note">Motif : ${esc(r.reason)}</span>` : ''}
    ${logi && reqView.step?.id === id ? reqView.step.kind === 'prep'
      ? `<span class="req-step"><label><span>Livraison prévue le (facultatif)</span><input type="date" id="req-eta" min="${isoDay(rpDay)}"></label>
          <span><button type="button" class="btn" data-req-prep-ok="${id}">Passer en préparation</button> <button type="button" class="link small" data-req-step-no>Annuler</button></span></span>`
      : `<span class="req-step"><input type="text" id="req-reason" maxlength="200" placeholder="Motif du refus (facultatif)">
          <span><button type="button" class="btn danger" data-req-no-ok="${id}">Refuser la demande</button> <button type="button" class="link small" data-req-step-no>Annuler</button></span></span>` : ''}</div>
  ${r.status === 'done' ? `<span class="req-ok">${icon('checks')}Livrée</span>`
    : r.status === 'refused' ? `<span class="req-wait refused">Refusée</span>`
    : logi ? `<span class="req-actions">${r.status === 'pending' ? `<button type="button" class="link small" data-req-prep="${id}">En préparation</button>` : '<span class="req-wait">En préparation</span>'}
        <button type="button" class="join-btn" data-req-ok="${id}">${icon('checks')}Validée</button>
        <button type="button" class="link small danger" data-req-no="${id}">Refuser</button></span>`
    : `<span class="req-wait">${REQ_STATUS[r.status]}</span>${r.status === 'pending' ? `<button type="button" class="link small" data-req-cancel="${id}">Annuler</button>` : ''}`}</li>`;
const logisticsHtml = id => {
  const all = Object.entries(REQUESTS).sort((a, b) => b[1].at - a[1].at), logi = isLogi();
  const mineChars = C.filter(c => c.player === me), open = all.filter(([, r]) => ['pending', 'preparing'].includes(r.status)), closed = all.filter(([, r]) => ['done', 'refused'].includes(r.status));
  const pick = reqView.char && mineChars.some(c => c.id === reqView.char) ? reqView.char : mineChars[0]?.id;
  return `<section class="logi"><h2>${icon('box')}Logistique</h2>
    <p class="reserved">${esc(nameOf(LOGI_CHAR))} est ${C.find(c => c.id === LOGI_CHAR)?.gender === 'f' ? 'la responsable' : 'le responsable'} de la logistique de l'Iloh. Une demande de matériel lui est transmise aussitôt.</p>
    ${mineChars.length ? `<div class="req-form">
      <label><span>Pour</span><select id="req-char">${mineChars.map(c => `<option value="${c.id}" ${c.id === pick ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      <input type="text" id="req-item" maxlength="120" placeholder="Ex. : Nouvelle yourte, nouveau bureau…" enterkeyhint="send">
      <input type="text" id="req-note" maxlength="300" placeholder="Précisions (facultatif)">
      <button type="button" class="btn" id="req-send">Envoyer la demande</button>
      ${reqView.msg ? `<p class="reserved" aria-live="polite">${esc(reqView.msg)}</p>` : ''}</div>` : ''}
    ${logi ? `<h3>Demandes en cours${open.length ? ` <span class="badge">${open.length}</span>` : ''}</h3>
      ${open.length ? `<ul class="req-list">${open.map(x => reqLine(x, true)).join('')}</ul>` : '<p class="reserved">Aucune demande en attente.</p>'}
      ${closed.length ? `<details class="req-done"><summary>Demandes traitées (${closed.length})</summary><ul class="req-list">${closed.slice(0, 30).map(x => reqLine(x, true)).join('')}</ul></details>` : ''}
      <p class="reserved">Cette liste n'est visible que de toi.</p>`
    : (m => m.length ? `<h3>Mes demandes</h3><ul class="req-list">${m.slice(0, 20).map(x => reqLine(x, false)).join('')}</ul>` : '')(all.filter(([, r]) => r.from === me))}
  </section>`;
};
// Demandes en cours (pastille de l'onglet, pour le joueur de Khokkutsai seulement).
const logiOpen = () => isLogi() ? Object.values(REQUESTS).filter(r => r && ['pending', 'preparing'].includes(r.status)).length : 0;
// Onglet « Logistique » de la fiche de Khokkutsai : une page à part, sur le modèle du shagaï d'Henbilee.
function renderLogi() {
  root.className = 't-khurdan';
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="${LOGI_CHAR}">‹ Fiche de ${esc(nameOf(LOGI_CHAR))}</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>La logistique de l'Iloh</h1></header>
    ${logisticsHtml(LOGI_CHAR)}`;
}
const logiRefresh = () => { if (current !== 'logistique') return renderChar(current);
  const y = window.scrollY, h = fullH(); renderLogi(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('change', e => { if (e.target.id === 'req-char') reqView.char = e.target.value; });
document.addEventListener('click', e => {
  const q = sel => e.target.closest(sel);
  const ok = q('[data-req-ok]'), cancel = q('[data-req-cancel]'), prep = q('[data-req-prep]'), no = q('[data-req-no]'), prepOk = q('[data-req-prep-ok]'), noOk = q('[data-req-no-ok]');
  if (ok) { validateRequest(ok.dataset.reqOk); reqView.msg = ''; reqView.step = null; return logiRefresh(); }
  if (prep) { reqView.step = { id: prep.dataset.reqPrep, kind: 'prep' }; return logiRefresh(); }
  if (no) { reqView.step = { id: no.dataset.reqNo, kind: 'no' }; return logiRefresh(); }
  if (q('[data-req-step-no]')) { reqView.step = null; return logiRefresh(); }
  if (prepOk) { prepareRequest(prepOk.dataset.reqPrepOk, document.getElementById('req-eta')?.value || null); reqView.step = null; return logiRefresh(); }
  if (noOk) { refuseRequest(noOk.dataset.reqNoOk, document.getElementById('req-reason')?.value.trim() || ''); reqView.step = null; return logiRefresh(); }
  if (cancel) { cancelRequest(cancel.dataset.reqCancel); return logiRefresh(); }
  if (e.target.closest('#req-send')) {
    const f = document.getElementById('req-item'), item = f.value.trim(); if (!item) return f.focus();
    const charId = document.getElementById('req-char').value;
    addRequest(charId, item, document.getElementById('req-note').value.trim());
    reqView.msg = isLogi() ? 'Demande ajoutée à ta liste.' : `Demande envoyée à ${nameOf(LOGI_CHAR)}.`; logiRefresh();
  }
});
document.addEventListener('keydown', e => { if ((e.target.id === 'req-item' || e.target.id === 'req-note') && e.key === 'Enter') { e.preventDefault(); document.getElementById('req-send')?.click(); } });

// ---------- Potions de Cheyenne : stock, commandes, prises dans le stock ----------
// shared/potions = { cap (capacité du stock), stock: { potion: nombre }, learned: { potion: true } (potion apprise depuis),
//   orders: { id: { pot, n, c (personnage), p (joueur), note, at, status: 'asked' | 'ok' | 'no', doneAt } },
//   log: { id: { pot, c, p, at } } (qui a pris quoi) }. Tant que le document n'existe pas, le stock de départ s'affiche.
// Tout joueur peut prendre une potion du stock ou en commander une ; le joueur de Cheyenne (et l'admin) gère le stock et les commandes.
const POT_CHAR = 'cheyenne';
const POT_TYPES = { potion: { label: 'Potion', hint: 'exclusivement liquides : elles doivent être <b>ingérées</b> (bues, respirées…) pour faire effet.' },
  onguent: { label: 'Onguent', hint: 'exclusivement solides : ils doivent être <b>appliqués, étalés</b> sur une surface pour être utilisés.' },
  explosif: { label: 'Explosif', hint: 'exclusivement gazeux : ils doivent être <b>lancés, jetés</b> pour appliquer leur effet à l\'impact.' },
  aucun: { label: '-' } };
const POT_LIST = [
  // Soutien
  { id: 'bandages', name: 'Bandages', type: 'aucun', rar: 1, dif: 1, cat: 'soutien', color: '#d9cfb5', desc: 'Un bandage propre (une utilisation). Empêche une blessure de s\'aggraver.' },
  { id: 'cataplasme', name: 'Cataplasme', type: 'onguent', rar: 1, dif: 1, cat: 'soutien', color: '#ece9e0', desc: 'Un cataplasme à appliquer directement sur une plaie. Retarde d\'1 tour la perte d\'1 PV.' },
  { id: 'soin', name: 'Potion de soin', type: 'potion', rar: 1, dif: 1, cat: 'soutien', color: '#d63fd0', desc: 'Restaure 1 PV.' },
  { id: 'antidote', name: 'Antidote', type: 'potion', rar: 1, dif: 1, cat: 'soutien', color: '#c84a5a', desc: 'Neutralise 1 poison.' },
  { id: 'antibrulure', name: 'Antibrûlure', type: 'onguent', rar: 1, dif: 1, cat: 'soutien', color: '#e4e2dc', desc: 'Retire 1 brûlure.' },
  { id: 'paraelement', name: 'Potion para-élément', type: 'onguent', rar: 2, dif: 1, cat: 'soutien', color: '#3d8a4e', desc: 'Immunise (1 tour) à l\'effet d\'un élément : feu, eau, vent, terre, foudre ou glace (à déterminer en amont).' },
  { id: 'croissance', name: 'Formules de croissance', type: 'potion', rar: 1, dif: 2, cat: 'soutien', color: '#4fbf5a', desc: 'Accélère la croissance des plantes.' },
  { id: 'ecorce', name: 'Huile de peau d\'écorce', type: 'onguent', rar: 2, dif: 2, cat: 'soutien', color: '#8c3a2e', desc: 'Annule le 1er PV de dégâts subi. Non cumulatif avec lui-même.' },
  { id: 'lucioles', name: 'Huile des lucioles', type: 'onguent', rar: 3, dif: 2, cat: 'soutien', color: '#f0efe0', desc: 'La surface sur laquelle l\'onguent est appliqué sera entourée d\'une lumière douce permettant de voir à 1 m.' },
  { id: 'animation', name: 'Potion d\'animation', type: 'potion', rar: 2, dif: 2, cat: 'soutien', color: '#8ee04f', desc: 'Réduit un effet de paralysie d\'un tour.' },
  { id: 'lumiere', name: 'Potion de lumière', type: 'potion', rar: 1, dif: 2, cat: 'soutien', color: '#e3e1d4', desc: 'Retire un effet de Cécité.' },
  { id: 'bardam', name: 'Potion de Bardam', type: 'potion', rar: 2, dif: 2, cat: 'soutien', color: '#3f8fe0', desc: 'Augmente une statistique d\'1 point (à définir en amont).' },
  { id: 'oeilvif', name: 'Potion d\'œil vif', type: 'potion', rar: 2, dif: 2, cat: 'soutien', color: '#39c45a', desc: 'Affûte les sens (bonus de +50 sur les jets de Perception).' },
  // Attaque
  { id: 'affutage', name: 'Huile d\'affûtage', type: 'onguent', rar: 1, dif: 1, cat: 'attaque', color: '#b9c64a', desc: 'Permet d\'infliger 1 dégât supplémentaire avec l\'arme sur laquelle il est appliqué (non cumulatif).' },
  { id: 'poison', name: 'Poison basique', type: 'onguent', rar: 1, dif: 1, cat: 'attaque', color: '#7a4fc0', desc: 'Permet d\'infliger 1 Poison supplémentaire avec l\'arme sur laquelle il est appliqué (non cumulatif).' },
  { id: 'azim', name: 'Feu d\'Azim', type: 'onguent', rar: 1, dif: 1, cat: 'attaque', color: '#9b3b3b', desc: 'Permet d\'infliger 1 Brûlure supplémentaire avec l\'arme sur laquelle il est appliqué (non cumulatif).' },
  { id: 'yalaa', name: 'Bombe de Yalaa', type: 'explosif', rar: 1, dif: 1, cat: 'attaque', color: '#c77a4a', desc: 'Répand une odeur insoutenable dans une zone de 1 m de rayon autour du point d\'impact, infligeant un malus aux capacités liées aux odeurs.' },
  { id: 'hurlecepes', name: 'Bombe aux hurlecèpes', type: 'explosif', rar: 1, dif: 1, cat: 'attaque', color: '#5fa84a', desc: 'Crée un nuage de spores dans une zone de 1 m de rayon autour du point d\'impact, causant des hallucinations légères à toute personne s\'y trouvant.' },
  { id: 'soporifique', name: 'Poudre soporifique', type: 'explosif', rar: 1, dif: 1, cat: 'attaque', color: '#8a8f96', desc: 'Crée un nuage dans une zone de 1 m de rayon autour du point d\'impact, plongeant toute personne s\'y trouvant dans le Sommeil pendant 1d3 tours.' },
  { id: 'fumigene', name: 'Poudre fumigène', type: 'explosif', rar: 1, dif: 2, cat: 'attaque', color: '#6b7a99', desc: 'Crée un nuage de fumée dans une zone de 1 m de rayon autour du point d\'impact, réduisant la visibilité de toute personne à l\'intérieur.' },
  { id: 'tonnerre', name: 'Poudre de coup de tonnerre', type: 'explosif', rar: 1, dif: 2, cat: 'attaque', color: '#efe7c4', desc: 'Crée un nuage de lumière aveuglante (flash) dans une zone de 1 m de rayon autour du point d\'impact.' },
  { id: 'colere', name: 'Colère de Nhaama', type: 'explosif', rar: 2, dif: 2, cat: 'attaque', color: '#3d6fd6', desc: 'Crée une explosion élémentaire (feu, eau, vent, terre, foudre ou glace, à définir en amont) dans une zone de 1 m de rayon autour du point d\'impact. Inflige 1 dégât.' },
  { id: 'silence', name: 'Silence des Hainags', type: 'explosif', rar: 3, dif: 2, cat: 'attaque', color: '#a8754d', desc: 'Crée un nuage dans une zone de 1 m de rayon autour du point d\'impact, réduisant toute personne s\'y trouvant au Silence pendant 1d3 tours.' },
  { id: 'fungus', name: 'Bombe de fungus', type: 'explosif', rar: 2, dif: 2, cat: 'attaque', color: '#4f9a4f', desc: 'Crée un nuage de spores dans une zone de 1 m de rayon autour du point d\'impact, causant des hallucinations modérées à toute personne s\'y trouvant.' },
  // En cours d'apprentissage
  { id: 'reveil', name: 'Potion de réveil', type: 'potion', rar: 2, dif: 3, cat: 'soutien', learn: true, color: '#e88a3a', desc: 'Permet de résister au 1er effet de Sommeil reçu.' },
  { id: 'branchies', name: 'Potion de branchies', type: 'potion', rar: 3, dif: 3, cat: 'soutien', learn: true, color: '#4fc4b0', desc: 'Permet de respirer sous l\'eau pendant 1d3 tours.' },
  { id: 'energie', name: 'Potion d\'énergie', type: 'potion', rar: 3, dif: 3, cat: 'soutien', learn: true, color: '#e6d84a', desc: 'Permet au joueur de gagner 1 action gratuite après consommation de la potion (non cumulatif).' },
  { id: 'guerison', name: 'Potion de guérison', type: 'potion', rar: 3, dif: 3, cat: 'soutien', learn: true, color: '#ede79a', desc: 'Évite la mort d\'un joueur en lui permettant de conserver 1 PV (non cumulatif avec lui-même).' },
  { id: 'mols', name: 'Fléau des Mols', type: 'explosif', rar: 2, dif: 3, cat: 'attaque', learn: true, color: '#c94040', desc: 'Réduit d\'1 point une statistique (à définir en amont) de toute personne se trouvant dans une zone d\'1 m autour du point d\'impact.' },
  { id: 'acide', name: 'Bombe d\'acide', type: 'explosif', rar: 2, dif: 3, cat: 'attaque', learn: true, color: '#59a84a', desc: 'Pose au sol une substance corrosive sur une zone de 1 m de rayon, infligeant un Poison à toute cible s\'y trouvant.' },
  { id: 'paralysante', name: 'Bombe paralysante', type: 'explosif', rar: 2, dif: 3, cat: 'attaque', learn: true, color: '#d6b83a', desc: 'Paralyse quiconque se trouve dans une zone de 1 m de rayon du point d\'impact pendant 1d3 tours.' },
  { id: 'courroux', name: 'Courroux de Nhaama', type: 'explosif', rar: 2, dif: 3, cat: 'attaque', learn: true, color: '#3a5fd0', desc: 'Crée une explosion élémentaire (feu, eau, vent, terre, foudre ou glace, à définir en amont) dans une zone de 3 m de rayon autour du point d\'impact. Inflige 3 dégâts.' },
];
// Stock au 14/11/2026.
const POT_INIT = { cap: 20, stock: { soin: 0, lumiere: 1, affutage: 1, antidote: 2, soporifique: 1, cataplasme: 2, antibrulure: 1, hurlecepes: 1, bandages: 2 } };
let POT = null;   // rempli par sync.js (null : document pas encore créé)
const potView = { take: null, order: null, char: null, n: 1, msg: '', add: '', addN: 1, clear: false };
const potData = () => POT || POT_INIT;
const potOf = id => POT_LIST.find(x => x.id === id);
const potName = id => potOf(id)?.name || id;
const isAlch = () => playerOf(POT_CHAR) === me;
const canManagePot = () => isAlch() || isAdminMe();
const potKnown = x => !x.learn || !!potData().learned?.[x.id];
const potStock = () => Object.entries(potData().stock || {}).filter(([k, n]) => potOf(k) && Number.isFinite(+n)).sort((a, b) => POT_LIST.indexOf(potOf(a[0])) - POT_LIST.indexOf(potOf(b[0])));
const potTotal = () => potStock().reduce((a, [, n]) => a + Math.max(0, +n), 0);
const potCap = () => Math.max(1, +potData().cap || 20);
const potOrdersOpen = () => isAlch() ? Object.values(potData().orders || {}).filter(o => o?.status === 'asked').length : 0;
const potMyChars = () => C.filter(c => playerOf(c.id) === me && c.id !== POT_CHAR);
const potQty = (n, id) => `${n} × ${potName(id)}`;
const potStars = n => '★'.repeat(Math.max(1, Math.min(3, n || 1)));
const potId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Fusion locale (null = supprimer), puis écriture : la première écriture crée le document avec le stock de départ.
const potMerge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v === null) delete a[k]; else if (v && typeof v === 'object' && !Array.isArray(v)) potMerge(a[k] && typeof a[k] === 'object' ? a[k] : (a[k] = {}), v); else a[k] = v; } return a; };
const potSave = f => { if (!POT) { POT = JSON.parse(JSON.stringify(POT_INIT)); f = potMerge(JSON.parse(JSON.stringify(POT_INIT)), f); }
  potMerge(POT, JSON.parse(JSON.stringify(f))); window.RP_SYNC?.potSet?.(f); };
const potNews = (to, key, text, charId) => { if (!to || to === me) return; const n = { to, text, charId };
  if (window.RP_SYNC?.newsOnce) RP_SYNC.newsOnce(key, n); else NEWS.unshift({ ...n, key, read: false, at: Date.now() }); };
// Prendre une potion : une de moins dans le stock (vérifié au moment d'écrire), notée dans l'historique de Cheyenne, rangée dans l'inventaire du personnage.
// num : combien (une seule d'habitude) ; back : elles remplacent des potions consommées, qui ne sont plus barrées.
const potTake = async (pot, c, num = 1, back = false) => {
  const n = +(potData().stock?.[pot]) || 0; if (n < num || !isChar(c)) return false;
  const lid = potId(), entry = { pot, c, p: me, at: Date.now(), ...(num > 1 ? { n: num } : {}) };
  const init = POT ? null : JSON.parse(JSON.stringify(POT_INIT));
  if (!POT) POT = JSON.parse(JSON.stringify(POT_INIT));
  const was = JSON.stringify(INV[c] || null), own = POT;
  POT.stock[pot] = n - num; (POT.log ||= {})[lid] = entry; invGot(c, pot, num, back);
  const ok = window.RP_SYNC?.potTake ? await RP_SYNC.potTake(pot, lid, entry, init, back) : true;
  if (!ok) { const old = JSON.parse(was); if (old) INV[c] = old; else delete INV[c]; if (POT?.log) delete POT.log[lid];
    // null : la base n'a pas répondu, la potion est toujours dans le stock.
    if (ok === null) { if (init && POT === own) POT = null; else if (+POT?.stock?.[pot] === n - num) POT.stock[pot] = n; }
    potView.msg = ok === null ? 'La potion n\'a pas pu être prise : vérifie ta connexion et réessaie.' : `Plus de ${potName(pot)} dans le stock.`; }
  return ok;
};
const potOrder = (pot, c, n, note) => { const id = potId(), o = { pot, n, c, p: me, note: note || '', at: Date.now(), status: 'asked' };
  potSave({ orders: { [id]: o } });
  potNews(playerOf(POT_CHAR), 'pot:' + id, `Commande de potion pour ${nameOf(POT_CHAR)} : ${nameOf(c)} demande ${potQty(n, pot)}${note ? ` (« ${note} »)` : ''}.`, POT_CHAR); };
const potAnswer = (id, ok) => { const o = potData().orders?.[id]; if (!o || o.status !== 'asked') return;
  potSave({ orders: { [id]: { status: ok ? 'ok' : 'no', doneAt: Date.now() } } }); dropNews(['pot:' + id]);
  potNews(o.p, (ok ? 'potok:' : 'potno:') + id, ok ? `${nameOf(POT_CHAR)} a préparé ta commande : ${potQty(o.n, o.pot)} pour ${nameOf(o.c)}.`
    : `${nameOf(POT_CHAR)} ne peut pas préparer ta commande : ${potQty(o.n, o.pot)} pour ${nameOf(o.c)}.`, o.c); };
const potCancel = id => { const o = potData().orders?.[id]; if (!o || o.p !== me || o.status !== 'asked') return; potSave({ orders: { [id]: null } }); dropNews(['pot:' + id]); };
// Icône dessinée selon le type (fiole, pot, sachet, rouleau), teintée de la couleur de la préparation.
const potIcon = x => { const c = x.color || '#aaa', body = {
    potion: `<path d="M19 6h10v8c6 2 10 7 10 13a15 15 0 0 1-30 0c0-6 4-11 10-13z" fill="#e9eef2" fill-opacity=".25" stroke="currentColor" stroke-width="1.6"/><path d="M11 28a13 13 0 0 0 26 0z" fill="${c}"/><rect x="18" y="3" width="12" height="5" rx="1.5" fill="#a57a4f"/>`,
    onguent: `<rect x="12" y="15" width="24" height="26" rx="5" fill="#e9eef2" fill-opacity=".25" stroke="currentColor" stroke-width="1.6"/><rect x="14" y="24" width="20" height="15" rx="3" fill="${c}"/><rect x="14" y="8" width="20" height="8" rx="2" fill="#a57a4f"/>`,
    explosif: `<path d="M9 16l15-6 15 6-4 22H13z" fill="#f2efe6" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 16l15 7 15-7" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6"/><circle cx="24" cy="29" r="6" fill="${c}"/>`,
    aucun: `<rect x="10" y="12" width="28" height="24" rx="3" fill="${c}" stroke="currentColor" stroke-width="1.4"/><path d="M14 19h20M14 24h20M14 29h14" stroke="currentColor" stroke-width="1" opacity=".45"/>` }[x.type] || '';
  return `<svg class="pot-ico" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`; };
const potCharSel = () => { const L = potMyChars(), pick = L.some(c => c.id === potView.char) ? potView.char : L[0]?.id;
  return L.length > 1 ? `<select data-pot-char aria-label="Personnage">${L.map(c => `<option value="${c.id}" ${c.id === pick ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : `<b>${esc(L[0] ? L[0].name : '')}</b>`; };
const potPick = () => { const L = potMyChars(); return L.some(c => c.id === potView.char) ? potView.char : L[0]?.id; };
const potFormHtml = x => potView.take === x.id ? `<div class="pot-form"><span>Prendre 1 ${esc(x.name)} pour</span>${potCharSel()}
    <button type="button" class="btn" data-pot-take-ok="${x.id}">Prendre</button><button type="button" class="link small" data-pot-close>Annuler</button></div>`
  : potView.order === x.id ? `<div class="pot-form"><span>Commander</span><input type="number" data-pot-n min="1" max="5" step="1" value="${potView.n}" aria-label="Quantité"><span>${esc(x.name)} pour</span>${potCharSel()}
    <input type="text" data-pot-note maxlength="150" placeholder="Précision (facultatif)" aria-label="Précision">
    <button type="button" class="btn" data-pot-order-ok="${x.id}">Envoyer à ${esc(nameOf(POT_CHAR))}</button><button type="button" class="link small" data-pot-close>Annuler</button></div>` : '';
const potCardHtml = (x, n) => { const stock = n !== undefined, mine = potMyChars().length, alch = canManagePot();
  return `<div class="pot t-${x.type}${stock && n < 1 ? ' empty' : ''}" id="pot-${x.id}">${potIcon(x)}<div class="pot-txt">
    <b>${esc(x.name)}${stock ? ` <span class="pot-n">×${n}</span>` : ''}</b>
    <small>${POT_TYPES[x.type].label === '-' ? 'Sans type' : POT_TYPES[x.type].label} · rareté ${potStars(x.rar)} · difficulté ${potStars(x.dif)}</small>
    <p>${esc(x.desc)}</p>
    <div class="pot-acts">${stock && alch ? `<span class="pot-step"><button type="button" class="link small ico-btn" data-pot-minus="${x.id}" ${n < 1 ? 'disabled' : ''} title="Une de moins" aria-label="Une ${esc(x.name)} de moins">${icon('minus')}</button>
        <button type="button" class="link small ico-btn" data-pot-plus="${x.id}" ${potTotal() >= potCap() ? 'disabled' : ''} title="Une de plus" aria-label="Une ${esc(x.name)} de plus">${icon('plus')}</button>
        ${n < 1 ? `<button type="button" class="link small ico-btn" data-pot-drop="${x.id}" title="Retirer de la liste" aria-label="Retirer ${esc(x.name)} de la liste">${icon('trash')}</button>` : ''}</span>` : ''}
      ${stock && n > 0 && mine ? `<button type="button" class="join-btn" data-pot-take="${x.id}">${icon('box')}Prendre</button>` : ''}
      ${potKnown(x) && mine && !isAlch() ? `<button type="button" class="link small ico-btn pot-order" data-pot-order="${x.id}" title="Commander à ${esc(nameOf(POT_CHAR))}" aria-label="Commander ${esc(x.name)} à ${esc(nameOf(POT_CHAR))}">${icon('delivery')}</button>` : ''}
      ${!stock && x.learn && alch ? `<button type="button" class="link small" data-pot-learn="${x.id}">${potKnown(x) ? 'Plus maîtrisée' : 'Maîtrisée !'}</button>` : ''}</div>
    ${potFormHtml(x)}</div></div>`; };
const potOrderLine = ([id, o], alch) => `<li class="req ${o.status === 'asked' ? 'pending' : o.status === 'ok' ? 'done' : 'refused'}"><div><b>${esc(potQty(o.n, o.pot))}</b>
    <small>Pour ${esc(nameOf(o.c))}${alch ? ` (${esc(PLAYER_NAME[o.p] || o.p)})` : ''} · commandé le ${fmtAt(o.at)}${o.doneAt ? ` · ${o.status === 'ok' ? 'prête' : 'refusée'} le ${fmtAt(o.doneAt)}` : ''}</small>
    ${o.note ? `<span class="req-note">${esc(o.note)}</span>` : ''}</div>
  ${o.status === 'ok' ? `<span class="req-ok">${icon('checks')}Prête</span>` : o.status === 'no' ? '<span class="req-wait refused">Refusée</span>'
    : alch ? `<span class="req-actions"><button type="button" class="join-btn" data-pot-ok="${id}">${icon('checks')}Commande prête</button><button type="button" class="link small danger" data-pot-no="${id}">Refuser</button></span>`
    : `<span class="req-wait">En préparation</span>${o.p === me ? `<button type="button" class="link small" data-pot-cancel="${id}">Annuler</button>` : ''}`}</li>`;
const potionsHtml = () => {
  const st = potStock(), alch = canManagePot(), orders = Object.entries(potData().orders || {}).filter(([, o]) => o && potOf(o.pot)).sort((a, b) => b[1].at - a[1].at);
  const open = orders.filter(([, o]) => o.status === 'asked'), closed = orders.filter(([, o]) => o.status !== 'asked'), mineO = orders.filter(([, o]) => o.p === me);
  const log = Object.values(potData().log || {}).filter(x => x && potOf(x.pot)).sort((a, b) => b.at - a.at);
  const cat = (L, title, ic) => L.length ? `<details class="ev-new pot-cat" data-pot-fold="${title}"${potView['f:' + title] ? ' open' : ''}><summary>${icon(ic)}${title} <small>(${L.length})</small></summary><div class="pot-grid">${L.map(x => potCardHtml(x)).join('')}</div></details>` : '';
  const known = POT_LIST.filter(potKnown);
  return `<section class="logi potions"><h2>${icon('flame')}Stock de ${esc(nameOf(POT_CHAR))} <span class="pot-count${potTotal() >= potCap() ? ' full' : ''}">${potTotal()}/${potCap()}</span></h2>
    ${potView.msg ? `<p class="reserved" aria-live="polite">${esc(potView.msg)}</p>` : ''}
    ${st.length ? `<div class="pot-grid">${st.map(([k, n]) => potCardHtml(potOf(k), +n)).join('')}</div>` : '<p class="reserved">Le stock est vide.</p>'}
    ${alch ? `<div class="pot-add"><select id="pot-add" aria-label="Potion à ajouter"><option value="">Ajouter au stock…</option>${known.map(x => `<option value="${x.id}" ${potView.add === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
        <input type="number" id="pot-add-n" min="1" max="20" step="1" value="${potView.addN}" aria-label="Nombre"><button type="button" class="btn" id="pot-add-ok">Ajouter</button>
        <label class="pot-cap"><span>Capacité</span><input type="number" id="pot-cap" min="1" max="99" step="1" value="${potCap()}"></label></div>` : ''}
    <div class="pot-legend">${['potion', 'onguent', 'explosif'].map(t => `<p class="t-${t}">${potIcon({ type: t, color: t === 'potion' ? '#d63fd0' : t === 'onguent' ? '#b9c64a' : '#8a8f96' })}<span>Les <b>${POT_TYPES[t].label.toLowerCase()}s</b> sont ${POT_TYPES[t].hint}</span></p>`).join('')}</div>
    ${isAlch() ? `<h3>Commandes${open.length ? ` <span class="badge">${open.length}</span>` : ''}</h3>
      ${open.length ? `<ul class="req-list">${open.map(x => potOrderLine(x, true)).join('')}</ul>` : '<p class="reserved">Aucune commande en attente.</p>'}
      ${closed.length ? `<details class="req-done"><summary>Commandes traitées (${closed.length})</summary><ul class="req-list">${closed.slice(0, 30).map(x => potOrderLine(x, true)).join('')}</ul></details>` : ''}`
      : mineO.length ? `<h3>Mes commandes</h3><ul class="req-list">${mineO.slice(0, 20).map(x => potOrderLine(x, false)).join('')}</ul>` : ''}
    ${alch ? `<h3>Pris dans le stock</h3>${log.length ? `<ul class="pot-log">${log.slice(0, 60).map(x => `<li><small>${fmtAt(x.at)}</small><span>${esc(nameOf(x.c))} <small>(${esc(PLAYER_NAME[x.p] || x.p)})</small> a pris ${esc(x.n > 1 ? potQty(x.n, x.pot) : potName(x.pot))}</span></li>`).join('')}</ul>
        ${potView.clear ? `<p class="proj-confirm"><span>Effacer tout l'historique ?</span><button type="button" class="link small danger" data-pot-clear-ok>Effacer</button><button type="button" class="link small" data-pot-clear-no>Annuler</button></p>`
          : `<button type="button" class="link small pot-clear" data-pot-clear>Effacer l'historique</button>`}` : '<p class="reserved">Personne n\'a encore pris de potion.</p>'}
      <p class="reserved">Les commandes et cet historique ne sont affichés qu'au joueur de ${esc(nameOf(POT_CHAR))}${isAlch() ? '' : ' (et à l\'admin)'}.</p>` : ''}
    <h3>Toutes les préparations</h3>
    ${mineO.length || potMyChars().length ? `<p class="reserved">${icon('delivery')} : commander à ${esc(nameOf(POT_CHAR))} ; elle reçoit aussitôt une notification.</p>` : ''}
    ${cat(POT_LIST.filter(x => potKnown(x) && x.cat === 'soutien'), 'Soutien', 'shield')}
    ${cat(POT_LIST.filter(x => potKnown(x) && x.cat === 'attaque'), 'Attaque', 'zigzag')}
    ${cat(POT_LIST.filter(x => !potKnown(x)), 'En cours d\'apprentissage', 'hourglass')}
  </section>`;
};
function renderPotions() {
  root.className = 't-khurdan';
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="${POT_CHAR}">‹ Fiche de ${esc(nameOf(POT_CHAR))}</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Les potions de ${esc(nameOf(POT_CHAR))}</h1></header>
    ${potionsHtml()}`;
}
const potRefresh = () => { if (current !== 'potions') return; const y = window.scrollY, h = fullH(); renderPotions(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset?.potFold) potView['f:' + d.dataset.potFold] = d.open; }, true);
document.addEventListener('change', e => { const t = e.target;
  if (t.matches?.('[data-pot-char]')) potView.char = t.value;
  if (t.matches?.('[data-pot-n]')) potView.n = Math.max(1, Math.min(5, Math.round(+t.value) || 1));
  if (t.id === 'pot-add') potView.add = t.value;
  if (t.id === 'pot-add-n') potView.addN = Math.max(1, Math.min(20, Math.round(+t.value) || 1));
  if (t.id === 'pot-cap' && canManagePot()) { potSave({ cap: Math.max(1, Math.min(99, Math.round(+t.value) || 20)) }); potRefresh(); } });
document.addEventListener('click', async e => {
  if (current !== 'potions') return;
  const q = s => e.target.closest(s), set = (k, v) => { potView.take = potView.order = null; potView.msg = ''; if (k) potView[k] = v; potRefresh(); };
  let b;
  if ((b = q('[data-pot-take]'))) return set('take', b.dataset.potTake);
  if ((b = q('[data-pot-order]'))) { potView.n = 1; return set('order', b.dataset.potOrder); }
  if (q('[data-pot-close]')) return set();
  if ((b = q('[data-pot-take-ok]'))) { const pot = b.dataset.potTakeOk, c = potPick(); b.disabled = true;
    const ok = await potTake(pot, c); potView.take = null; if (ok) potView.msg = `${nameOf(c)} a pris 1 ${potName(pot)}. C'est dans son inventaire.`; return potRefresh(); }
  if ((b = q('[data-pot-order-ok]'))) { const pot = b.dataset.potOrderOk, c = potPick(), n = Math.max(1, Math.min(5, Math.round(+document.querySelector('[data-pot-n]')?.value) || 1));
    potOrder(pot, c, n, (document.querySelector('[data-pot-note]')?.value || '').trim().replace(/\s+/g, ' ')); potView.order = null;
    potView.msg = `Commande envoyée à ${nameOf(POT_CHAR)} : ${potQty(n, pot)} pour ${nameOf(c)}.`; return potRefresh(); }
  if ((b = q('[data-pot-cancel]'))) { potCancel(b.dataset.potCancel); return potRefresh(); }
  if (!canManagePot()) return;
  const n = id => +(potData().stock?.[id]) || 0;
  if ((b = q('[data-pot-plus]'))) { if (potTotal() < potCap()) potSave({ stock: { [b.dataset.potPlus]: n(b.dataset.potPlus) + 1 } }); return potRefresh(); }
  if ((b = q('[data-pot-minus]'))) { potSave({ stock: { [b.dataset.potMinus]: Math.max(0, n(b.dataset.potMinus) - 1) } }); return potRefresh(); }
  if ((b = q('[data-pot-drop]'))) { potSave({ stock: { [b.dataset.potDrop]: null } }); return potRefresh(); }
  if (q('#pot-add-ok')) { const id = document.getElementById('pot-add').value, k = Math.max(1, Math.min(20, Math.round(+document.getElementById('pot-add-n').value) || 1));
    if (!id) return document.getElementById('pot-add').focus();
    const room = potCap() - potTotal(), add = Math.min(k, room);
    if (add < 1) { potView.msg = `Le stock est plein (${potCap()}).`; return potRefresh(); }
    potSave({ stock: { [id]: n(id) + add } }); potView.add = ''; potView.addN = 1;
    potView.msg = add < k ? `Stock plein : ${add} ajoutée${add > 1 ? 's' : ''} seulement.` : ''; return potRefresh(); }
  if ((b = q('[data-pot-learn]'))) { const id = b.dataset.potLearn; potSave({ learned: { [id]: potData().learned?.[id] ? null : true } }); return potRefresh(); }
  if ((b = q('[data-pot-ok]'))) { potAnswer(b.dataset.potOk, true); return potRefresh(); }
  if ((b = q('[data-pot-no]'))) { potAnswer(b.dataset.potNo, false); return potRefresh(); }
  if (q('[data-pot-clear]')) { potView.clear = true; return potRefresh(); }
  if (q('[data-pot-clear-no]')) { potView.clear = false; return potRefresh(); }
  if (q('[data-pot-clear-ok]')) { potView.clear = false; potSave({ log: Object.fromEntries(Object.keys(potData().log || {}).map(k => [k, null])) }); return potRefresh(); }
});

// ==== Humeurs : code commun à Journée RP et Iloh Khurdan (garder les deux copies identiques) ====
// L'humeur du jour est une phrase libre (« Tendu après le conseil, apaisé par une chevauchée… »). Pour les statistiques et la
// frise du wrap, on y repère des mots d'humeur, rangés en grandes familles (masculin, féminin, pluriel). Une phrase peut relever de
// plusieurs familles ; un mot n'est reconnu qu'en début de mot (« détendu » ne compte pas comme « tendu »).
const MOOD_FAMILIES = [
  { id: 'serenite', label: 'Sérénité', color: '#7fb3a6', stems: ['serein', 'seren', 'sérén', 'satisf', 'apais', 'calme', 'paisib', 'tranquil', 'détend', 'zen(?!\\p{L})', 'reposé', 'soulag', 'confiant'] },
  { id: 'joie', label: 'Joie', color: '#e7c35a', stems: ['joyeu', 'joie', 'heureu', 'enjou', 'entrain', 'rieu', 'gaie?s?(?!\\p{L})', 'ravie?s?(?!\\p{L})', 'content', 'enthousias', 'euphori', 'amusé', 'radieu', 'guilleret', 'jovial', 'ri(?:t|ait|re)(?!\\p{L})', 'fier', 'fière'] },
  { id: 'tendresse', label: 'Tendresse', color: '#e38fa8', stems: ['tendr', 'amoureu', 'câlin', 'affectueu', 'complice', 'attendri', 'chaleureu', 'aimant', 'romantique'] },
  { id: 'determination', label: 'Détermination', color: '#c96f4a', stems: ['détermin', 'motiv', 'concentr', 'résolu', 'décidé', 'ambiti', 'combati', 'focalis', 'acharn', 'volontaire', 'impatient'] },
  { id: 'fatigue', label: 'Fatigue', color: '#b5a37c', stems: ['fatigu', 'épuis', 'lasse?s?(?!\\p{L})', 'éreint', 'crevé', 'exténu', 'somnol', 'vidé', 'courbatu', 'harassé', 'endolori'] },
  { id: 'tension', label: 'Tension', color: '#8a7f9e', stems: ['tendue?s?(?!\\p{L})', 'nerveu', 'inquie', 'inquiè', 'anxi', 'préoccup', 'stress', 'angoiss', 'crisp', 'méfian', 'sur (?:ses|leurs) gardes', 'tourment', 'troublé', 'perturb', 'mal à l[\'’]aise', 'gêné'] },
  { id: 'colere', label: 'Colère', color: '#c0504d', stems: ['irrit', 'agac', 'colère', 'furi', 'frustr', 'énerv', 'rageu', 'exaspér', 'grognon', 'contrari', 'bougon', 'vexé', 'ronchon', 'excédé', 'mauvaise humeur'] },
  { id: 'melancolie', label: 'Mélancolie', color: '#6f7fa6', stems: ['trist', 'mélancol', 'nostalg', 'pensi', 'seule?s?(?!\\p{L})', 'morose', 'abattu', 'déprim', 'songeu', 'chagrin', 'abattue', 'blessé', 'perdu', 'vide(?!\\p{L})', 'cafard'] },
];
MOOD_FAMILIES.forEach(f => { f.re = new RegExp('(?<!\\p{L})(?:' + f.stems.join('|') + ')', 'iu'); });
const moodFams = text => text ? MOOD_FAMILIES.filter(f => f.re.test(String(text))) : [];
// Familles d'humeur d'une liste de phrases, de la plus fréquente à la moins fréquente : [[libellé, nombre]].
const moodTally = texts => tally(texts.flatMap(t => moodFams(t).map(f => f.label)));
const moodFamOf = label => MOOD_FAMILIES.find(f => f.label === label) || null;
// ==== Fin du code commun des humeurs ====
// ---------- Nouvelles de la steppe : bandeau défilant en haut de l'accueil ----------
// shared/steppe = { items: { id: { title, desc, c (personnage qui l'annonce), anon (anonyme), p (joueur), at } } } (anciennes : text).
// Chaque joueur ajoute une nouvelle : un titre qui défile dans le bandeau pendant 3 jours, et une description facultative qui se
// déploie quand on touche le titre ; ensuite elle passe dans les archives (page « steppe »). Elle peut être anonyme : personne ne voit
// qui l'a publiée. Pas de nouvelle en cours : pas de bandeau. L'auteur (ou l'admin) peut retirer sa nouvelle.
let STEPPE = null;   // rempli par sync.js
const STEPPE_TTL = 3 * 864e5, STEPPE_KEEP = 300;
const steppeView = { char: null, msg: '', del: null, open: null };
const steppeTitle = x => x.title || x.text || '';
const steppeItems = () => Object.entries(STEPPE?.items || {}).filter(([, x]) => steppeTitle(x)).sort((a, b) => b[1].at - a[1].at);
const steppeLive = () => steppeItems().filter(([, x]) => Date.now() - x.at < STEPPE_TTL);
const steppeOld = () => steppeItems().filter(([, x]) => Date.now() - x.at >= STEPPE_TTL);
const steppeWho = x => x.anon ? '' : x.c && isChar(x.c) ? nameOf(x.c) : PLAYER_NAME[x.p] || '';
const steppeLeft = x => { const h = Math.max(0, Math.ceil((x.at + STEPPE_TTL - Date.now()) / 36e5)); return h > 24 ? `encore ${Math.ceil(h / 24)} jours` : `encore ${h} h`; };
const steppeSave = f => { STEPPE ||= { items: {} }; Object.entries(f.items || {}).forEach(([k, v]) => { if (v === null) delete STEPPE.items[k]; else STEPPE.items[k] = v; });
  window.RP_SYNC?.steppeSet?.(f); };
const steppeMeta = (x, live) => [x.anon ? 'Anonyme' : steppeWho(x), fmtAt(x.at), live ? steppeLeft(x) : ''].filter(Boolean).map(esc).join(' · ');
const steppeDesc = x => x.desc ? `<p class="steppe-desc">${esc(x.desc)}</p>` : '';
// Bandeau : les titres défilent en boucle (position calée sur l'heure, pour ne pas repartir du début à chaque mise à jour de l'écran).
// Toucher un titre déploie sa description sous le bandeau.
function steppeBandHtml() {
  const L = steppeLive(); if (!L.length) return '';
  const item = ([id, x], tab = true) => `<button type="button" class="steppe-item${x.desc ? ' more' : ''}${steppeView.open === id ? ' on' : ''}" data-steppe-open="${id}"${tab ? '' : ' tabindex="-1"'}>${esc(steppeTitle(x))}${steppeWho(x) ? ` <small>— ${esc(steppeWho(x))}</small>` : ''}${x.desc ? ' <span class="steppe-more" aria-hidden="true">▾</span>' : ''}</button>`;
  const line = tab => L.map(e => item(e, tab)).join('<span class="steppe-sep" aria-hidden="true">✦</span>') + '<span class="steppe-sep" aria-hidden="true">✦</span>';
  const len = L.reduce((a, [, x]) => a + steppeTitle(x).length + 14, 0), d = Math.max(18, Math.round(len * .28));
  const open = L.find(([id]) => id === steppeView.open);
  return `<section class="steppe-band-wrap"><div class="steppe-band" aria-label="Nouvelles de la steppe">
    <button type="button" class="steppe-label" data-go="steppe" aria-label="Nouvelles de la steppe">${icon('flag')}<span>Nouvelles de la steppe</span></button>
    <div class="steppe-track"><div class="steppe-run${open ? ' paused' : ''}" style="--d:${d}s;animation-delay:-${((Date.now() / 1000) % d).toFixed(2)}s">
      <div class="steppe-line">${line(true)}</div><div class="steppe-line" aria-hidden="true">${line(false)}</div></div></div>
    <div class="steppe-list">${L.map(e => item(e)).join('')}</div></div>
    ${open ? `<div class="steppe-open" aria-live="polite"><div class="steppe-open-top"><b>${esc(steppeTitle(open[1]))}</b>
        <button type="button" class="link small ico-btn" data-steppe-open="${open[0]}" title="Refermer" aria-label="Refermer">×</button></div>
      ${steppeDesc(open[1]) || '<p class="reserved">Pas de détail pour cette nouvelle.</p>'}<small>${steppeMeta(open[1], true)}</small></div>` : ''}
  </section>`;
}
const steppeLineHtml = ([id, x], live) => `<li><details class="steppe-li"${steppeView.open === id ? ' open' : ''} data-steppe-fold="${id}"><summary><span class="steppe-sum"><b>${esc(steppeTitle(x))}</b><small>${steppeMeta(x, live)}</small></span>${x.desc ? '<span class="steppe-more" aria-hidden="true">▾</span>' : ''}</summary>
    ${steppeDesc(x)}
    ${(x.p === me || isAdminMe()) ? steppeView.del === id ? `<p class="proj-confirm"><span>Retirer cette nouvelle ?</span><button type="button" class="link small danger" data-steppe-del-ok="${id}">Retirer</button><button type="button" class="link small" data-steppe-del-no>Annuler</button></p>`
      : `<button type="button" class="link small steppe-del" data-steppe-del="${id}">${icon('trash')}Retirer</button>` : ''}</details></li>`;
function renderSteppe() {
  root.className = 't-khurdan';
  const L = steppeLive(), O = steppeOld(), mine = C.filter(c => playerOf(c.id) === me), pick = steppeView.char === '__anon' || mine.some(c => c.id === steppeView.char) ? steppeView.char : '';
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Nouvelles de la steppe</h1></header>
    <section class="steppe-page">
      <p class="reserved">Une nouvelle ou une actualité pour tout l'Iloh (un arrivage, une compétition, une rumeur…). Son titre défile en haut de l'accueil pendant 3 jours ; on le touche pour lire les détails. Ensuite, elle rejoint les archives.</p>
      <div class="steppe-form">
        <input type="text" id="steppe-title" maxlength="90" placeholder="Titre : Arrivage de poisson frais…" aria-label="Titre de la nouvelle">
        <textarea id="steppe-desc" maxlength="1200" rows="3" placeholder="Description et détails (facultatif)" aria-label="Description"></textarea>
        <div class="steppe-form-row"><label><span>Annoncée par</span><select id="steppe-char"><option value="">${esc(PLAYER_NAME[me] || 'moi')} (joueur)</option>${mine.map(c => `<option value="${c.id}" ${c.id === pick ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="__anon" ${pick === '__anon' ? 'selected' : ''}>Anonyme (personne ne saura qui la publie)</option></select></label>
          <button type="button" class="btn" id="steppe-add">${icon('plus')}Publier</button></div>
        ${steppeView.msg ? `<p class="reserved" aria-live="polite">${esc(steppeView.msg)}</p>` : ''}
      </div>
      <h2>${icon('flag')}En ce moment${L.length ? ` <span class="badge">${L.length}</span>` : ''}</h2>
      ${L.length ? `<ul class="steppe-ul">${L.map(x => steppeLineHtml(x, true)).join('')}</ul>` : '<p class="reserved">Aucune nouvelle en ce moment : le bandeau est caché sur l\'accueil.</p>'}
      ${O.length ? `<details class="ev-new steppe-arch"><summary>${icon('clock')}Archives (${O.length})</summary><ul class="steppe-ul">${O.map(x => steppeLineHtml(x, false)).join('')}</ul></details>` : ''}
    </section>`;
}
const steppeRefresh = () => { const y = window.scrollY, h = fullH(); current === 'steppe' ? renderSteppe() : current === 'home' ? renderHome() : null; holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('change', e => { if (e.target.id === 'steppe-char') steppeView.char = e.target.value; });
document.addEventListener('toggle', e => { const d = e.target; if (!d.dataset?.steppeFold) return; if (d.open) steppeView.open = d.dataset.steppeFold; else if (steppeView.open === d.dataset.steppeFold) steppeView.open = null; }, true);
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if ((b = q('[data-steppe-open]'))) { const id = b.dataset.steppeOpen; steppeView.open = steppeView.open === id ? null : id; return steppeRefresh(); }
  if (current !== 'steppe') return;
  if (q('#steppe-add')) { const t = document.getElementById('steppe-title'), title = t.value.trim().replace(/\s+/g, ' ').slice(0, 90);
    const desc = document.getElementById('steppe-desc').value.trim().replace(/\n{3,}/g, '\n\n').slice(0, 1200);
    if (!title) { steppeView.msg = 'Donne d\'abord un titre à la nouvelle.'; return t.focus(); }
    const who = document.getElementById('steppe-char').value, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const old = steppeOld().slice(STEPPE_KEEP);   // on ne garde que les 300 dernières archives
    steppeSave({ items: { [id]: { title, desc, ...(who && who !== '__anon' ? { c: who } : {}), anon: who === '__anon', p: me, at: Date.now() }, ...Object.fromEntries(old.map(([k]) => [k, null])) } });
    steppeView.msg = `C'est en ligne${who === '__anon' ? ', sans nom' : ''} : la nouvelle défile en haut de l'accueil pendant 3 jours.`; return steppeRefresh(); }
  if ((b = q('[data-steppe-del]'))) { steppeView.del = b.dataset.steppeDel; return steppeRefresh(); }
  if (q('[data-steppe-del-no]')) { steppeView.del = null; return steppeRefresh(); }
  if ((b = q('[data-steppe-del-ok]'))) { const x = STEPPE?.items?.[b.dataset.steppeDelOk]; if (x && (x.p === me || isAdminMe())) steppeSave({ items: { [b.dataset.steppeDelOk]: null } }); steppeView.del = null; return steppeRefresh(); }
});
document.addEventListener('keydown', e => { if (e.target.id === 'steppe-title' && e.key === 'Enter') { e.preventDefault(); document.getElementById('steppe-desc')?.focus(); } });
// Une nouvelle qui arrive à ses 3 jours disparaît du bandeau sans attendre une mise à jour.
setInterval(() => { if (current === 'home' && !!document.querySelector('.steppe-band') !== !!steppeLive().length) steppeRefresh(); }, 60e3);

// ---------- Historique chargé à la demande (liens, recherche) ----------
const histDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
// Charge les mois [de, à] (Date au 1er du mois) pour tout le groupe, puis réaffiche la page.
const loadMonths = async (from, n) => {
  if (!window.RP_SYNC) return;
  const todo = [];
  for (let i = 0; i < n; i++) { const d = new Date(from.getFullYear(), from.getMonth() + i, 1); if (!RP_SYNC.hasMonth(d.getFullYear(), d.getMonth())) todo.push(RP_SYNC.loadMonth(d.getFullYear(), d.getMonth())); }
  if (todo.length) await Promise.all(todo);
  return todo.length;
};
// Journées d'un personnage (historique + aujourd'hui) : [Date, entrée].
const daysOf = id => { const today = keyOf(rpDay);
  const h = Object.entries((typeof HISTORY === 'undefined' ? {} : HISTORY)[id] || {}).filter(([k]) => k !== today).map(([k, e]) => [histDate(k), e]);
  if (state[id]?.done || state[id]?.checked?.size) h.push([rpDay, state[id]]);
  return h; };

// ---------- Onglet « Liens » d'un personnage : avec qui il passe ses journées, d'après les activités communes notées (withActs) ----------
// « 30 derniers jours » plutôt que le mois en cours : l'onglet n'est pas vide au début de chaque mois.
const LINK_PERIODS = [{ id: '30j', label: '30 derniers jours', days: 30 }, { id: '3mois', label: '3 derniers mois', months: 3 }, { id: 'annee', label: 'Cette année', months: null }];
const linksView = { period: '30j', loading: false };
const periodStart = p => p.days ? new Date(rpDay.getFullYear(), rpDay.getMonth(), rpDay.getDate() - p.days + 1) : p.months ? new Date(rpDay.getFullYear(), rpDay.getMonth() - p.months + 1, 1) : new Date(rpDay.getFullYear(), 0, 1);
// Compagnons d'un personnage depuis « start », notés sur sa fiche ou sur la leur : [{ o, n (jours, un seul par date), last, acts }].
const linksOf = (id, start) => {
  const by = {};
  for (const c of C) for (const [d, e] of daysOf(c.id)) {
    if (d < start || d > rpDay) continue;
    for (const [l, ids] of Object.entries(e.withActs || {})) {
      if (!canShareAct(l) || !(e.checked?.has?.(l) || e.checked?.includes?.(l))) continue;
      for (const o of c.id === id ? ids : ids.includes(id) ? [c.id] : []) {
        if (!isChar(o) || o === id) continue;
        const x = by[o] ||= { o, days: new Set(), last: d, acts: {} }, k = keyOf(d);
        x.days.add(k); if (d > x.last) x.last = d; (x.acts[l] ||= new Set()).add(k);
      }
    }
  }
  return Object.values(by).map(x => ({ o: x.o, n: x.days.size, last: x.last, acts: Object.entries(x.acts).sort((a, b) => b[1].size - a[1].size).slice(0, 3).map(([l]) => l) }))
    .sort((x, y) => y.n - x.n || nameOf(x.o).localeCompare(nameOf(y.o), 'fr'));
};
const pColor = id => PLAYERS.find(p => p.id === playerOf(id))?.color || 'var(--dim)';
// Le personnage au centre, ses compagnons autour (dix au plus) : plus ils se voient, plus le lien est court et épais.
const linksSvg = (id, W) => {
  const top = W.slice(0, 10), max = top[0].n, half = Math.ceil(top.length / 2), cx = 200, cy = 155;
  const at = top.map((x, i) => { const a = -Math.PI / 2 + (i < half ? 2 * i : 2 * (i - half) + 1) * 2 * Math.PI / top.length, r = 1 - .38 * x.n / max;   // proches et lointains alternés : les noms ne se touchent pas
    return { ...x, x: (cx + 160 * r * Math.cos(a)).toFixed(1), y: (cy + 135 * r * Math.sin(a)).toFixed(1) }; });
  return `<svg class="links-net" viewBox="0 0 400 325" role="img" aria-label="${esc(nameOf(id))} au centre, relié à ${esc(andList(top.map(x => nameOf(x.o))))}">
    ${at.map(x => `<line x1="${cx}" y1="${cy}" x2="${x.x}" y2="${x.y}" stroke-width="${(1.5 + 5.5 * x.n / max).toFixed(1)}" stroke-opacity="${(.4 + .5 * x.n / max).toFixed(2)}"/>`).join('')}
    ${at.map(x => `<g data-liens-de="${x.o}"><title>${esc(nameOf(x.o))} : ${x.n} jour${x.n > 1 ? 's' : ''}</title><circle cx="${x.x}" cy="${x.y}" r="22" fill="transparent"/><circle cx="${x.x}" cy="${x.y}" r="8" fill="${pColor(x.o)}"/><text x="${x.x}" y="${+x.y + (+x.y < cy ? -14 : 23)}">${esc(nameOf(x.o))}</text></g>`).join('')}
    <g class="moi"><circle cx="${cx}" cy="${cy}" r="13" fill="${pColor(id)}" stroke="var(--gold)" stroke-width="2.5"/><text x="${cx}" y="${cy + 33}">${esc(nameOf(id))}</text></g>
  </svg>`;
};
function renderLiens(id) {
  const c = C.find(x => x.id === id), t = THEMES[c.theme], p = LINK_PERIODS.find(x => x.id === linksView.period), W = linksOf(id, periodStart(p)), max = W[0]?.n || 1;
  root.className = t.cls;
  document.getElementById('view').innerHTML = `
    ${tabsHtml(id)}
    <header><p class="kicker">${t.glyph} ${c.groups.join(' · ')}</p><h1>${c.name}${c.surname ? `<small>${c.surname}</small>` : ''}</h1></header>
    <section class="liens"><h2>${icon('users')}Les liens ${deName(c.name)}</h2><p class="reserved">Avec qui ${c.name} passe ses journées, d'après les activités communes notées.</p>
      <div class="place-list" role="group" aria-label="Période">${LINK_PERIODS.map(x => `<button type="button" data-links-period="${x.id}" aria-pressed="${x.id === p.id}">${x.label}</button>`).join('')}</div>
      ${linksView.loading ? '<p class="reserved">Chargement de l\'historique…</p>' : ''}
      ${W.length ? `${linksSvg(id, W)}${mailFoldHtml('liens', 'checks', 'Détail par personnage', W.length, `<ul class="duos">${W.map(x => `<li><span class="duo-names"><i class="yc-dot" style="background:${pColor(x.o)}"></i><button type="button" class="link" data-liens-de="${x.o}">${esc(nameOf(x.o))}</button><small>${esc(x.acts.join(', '))}<br>Dernière fois : ${sameDay(x.last, rpDay) ? "aujourd'hui" : fmtDay(x.last)}</small></span>
        <span class="duo-bar"><i style="width:${Math.round(100 * x.n / max)}%"></i></span><b>${x.n} jour${x.n > 1 ? 's' : ''}</b></li>`).join('')}</ul>`)}`
      : linksView.loading ? '' : '<p class="reserved">Aucune activité commune notée sur cette période. Sous une activité cochée, « Avec d\'autres personnages ? » permet d\'en noter.</p>'}</section>`;
  bindTabs(id);
}
const openLinks = async period => {
  linksView.period = period || linksView.period; const here = () => state[current]?.view === 'liens';
  const p = LINK_PERIODS.find(x => x.id === linksView.period), start = periodStart(p);
  const n = (rpDay.getFullYear() - start.getFullYear()) * 12 + rpDay.getMonth() - start.getMonth() + 1;
  linksView.loading = !!window.RP_SYNC && Array.from({ length: n }, (_, i) => new Date(start.getFullYear(), start.getMonth() + i, 1)).some(d => !RP_SYNC.hasMonth(d.getFullYear(), d.getMonth()));
  if (here()) renderChar(current);
  if (linksView.loading) { await loadMonths(start, n).catch(console.error); linksView.loading = false; if (here()) renderChar(current); }
};

// ---------- Recherche dans l'historique ----------
const SEARCH_MONTHS = 18;   // profondeur chargée pour la recherche
const searchView = { q: '', who: '', loading: false, loaded: false };
const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Texte d'une journée pour la recherche : mood, activités (précisions, personnages présents), lieux, faits, infos, états.
const entryText = e => {
  const acts = [...(e.checked || [])].map(l => l + (e.details?.[l] ? ' : ' + e.details[l] : '') + (w => w.length ? ' avec ' + andList(w.map(nameOf)) : '')((e.withActs?.[l] || []).filter(isChar)));
  return [e.mood, ...acts, ...[...(e.places || [])], e.faits, e.infos, ...Object.values(e.stateNotes || {}), e.trip?.to ? legLabel(e.trip.to) : ''].filter(Boolean).join(' · ');
};
const snippet = (text, q) => { const i = norm(text).indexOf(norm(q)); if (i < 0) return esc(text.slice(0, 140));
  const a = Math.max(0, i - 60), b = Math.min(text.length, i + q.length + 80);
  return (a ? '…' : '') + esc(text.slice(a, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length, b)) + (b < text.length ? '…' : ''); };
const searchResults = () => {
  const q = searchView.q.trim(); if (q.length < 2) return [];
  const out = [];
  for (const c of C.filter(x => !searchView.who || x.id === searchView.who)) for (const [d, e] of daysOf(c.id)) {
    const t = entryText(e); if (norm(t).includes(norm(q))) out.push({ c, d, t });
  }
  return out.sort((a, b) => b.d - a.d).slice(0, 80);
};
const searchListHtml = () => { const q = searchView.q.trim(), R = searchResults();
  return q.length < 2 ? '<p class="reserved">Saisis au moins deux lettres.</p>'
    : `<p class="reserved">${R.length ? `${R.length}${R.length === 80 ? ' (ou plus)' : ''} journée${R.length > 1 ? 's' : ''} trouvée${R.length > 1 ? 's' : ''}` : 'Aucune journée trouvée.'}${searchView.loading ? ' · chargement de l\'historique…' : ''}</p>
    <ul class="search-res">${R.map(r => `<li><button type="button" class="search-hit" data-search-open="${r.c.id}:${keyOf(r.d)}">
      <span class="sr-head"><i class="yc-dot" style="background:${pColor(r.c.id)}"></i><b>${esc(r.c.name)}</b> <small>${fmtDay(r.d)}</small></span><span class="sr-text">${snippet(r.t, q)}</span></button></li>`).join('')}</ul>`; };
function renderSearch() {
  root.className = 't-khurdan';
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Rechercher</h1><p class="date">Dans les journées racontées : mood, activités, lieux, faits notoires…</p></header>
    <div class="search-form"><input type="search" id="search-q" value="${esc(searchView.q)}" placeholder="Ex. : massage, mammouth, Buyan…" enterkeyhint="search" autocomplete="off">
      <select id="search-who" aria-label="Personnage"><option value="">Tous les personnages</option>${[...C].sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(c => `<option value="${c.id}" ${searchView.who === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div id="search-out">${searchListHtml()}</div>`;
}
const openSearch = async () => {
  go('search'); document.getElementById('search-q')?.focus();
  if (searchView.loaded || !window.RP_SYNC) return;
  searchView.loading = true; document.getElementById('search-out') && (document.getElementById('search-out').innerHTML = searchListHtml());
  searchView.loaded = await loadMonths(new Date(rpDay.getFullYear(), rpDay.getMonth() - SEARCH_MONTHS + 1, 1), SEARCH_MONTHS).then(() => true, e => { console.error(e); return false; });
  searchView.loading = false;
  const o = document.getElementById('search-out'); if (o && current === 'search') o.innerHTML = searchListHtml();
};
document.addEventListener('input', e => { if (e.target.id === 'search-q') { searchView.q = e.target.value; const o = document.getElementById('search-out'); if (o) o.innerHTML = searchListHtml(); } });
document.addEventListener('change', e => { if (e.target.id === 'search-who') { searchView.who = e.target.value; const o = document.getElementById('search-out'); if (o) o.innerHTML = searchListHtml(); } });
document.addEventListener('click', e => {
  const lp = e.target.closest('[data-links-period]'), so = e.target.closest('[data-search-open]'), nav = e.target.closest('[data-open-page]');
  const ld = e.target.closest('[data-liens-de]'); if (ld) { state[ld.dataset.liensDe].view = 'liens'; go(ld.dataset.liensDe); window.scrollTo({ top: 0 }); return; }
  if (nav) return openSearch();
  if (lp) return openLinks(lp.dataset.linksPeriod);
  if (so) { const [id, k] = so.dataset.searchOpen.split(':'), d = histDate(k), s = state[id];
    if (sameDay(d, rpDay)) { s.view = 'day'; return go(id); }
    s.view = 'history'; s.cal = { y: d.getFullYear(), m: d.getMonth() }; s.calSel = d; go(id); }
});

// ---------- Événements du groupe : annoncés par un joueur, une nouvelle (et une notification) pour tous les autres ----------
const EVENT_TYPES = [
  { id:'info', label:"Information importante pour l'Iloh", icon:'warn' },
  { id:'chasse', label:'Grand événement de chasse', icon:'target' },
  { id:'fete', label:'Fête ou rassemblement', icon:'star' },
  { id:'ceremonie', label:'Cérémonie', icon:'flame' },
  { id:'autre', label:'Annonce à la tribu', icon:'flag' },
];
const GROUP_EVENTS = {};   // id → { type, text, by (joueur), at, until (AAAA-MM-JJ ou null) } — rempli par sync.js (shared/events)
const evType = t => EVENT_TYPES.find(x => x.id === t) || EVENT_TYPES[EVENT_TYPES.length - 1];
const evText = e => `${evType(e.type).label} : ${e.text}`;
// Date de l'événement (AAAA-MM-JJ) ; sans date de fin, il ne figure au calendrier que ce jour-là mais reste annoncé jusqu'à son retrait.
const evStart = e => e.date || isoDay(new Date(e.at));
const evOn = (e, iso) => evStart(e) <= iso && iso <= (e.until || evStart(e));
const evWhen = e => { const a = evStart(e), t = isoDay(rpDay);
  return e.until && e.until !== a ? (a > t ? `du ${fmtIso(a)} au ${fmtIso(e.until)}` : `jusqu'au ${fmtIso(e.until)}`) : a > t ? `le ${fmtIso(a)}` : a === t ? "aujourd'hui" : `depuis le ${fmtIso(a)}`; };
// Événement du jour archivé trois jours après sa date (ex. : le 20 → archivé le 23) : il quitte l'accueil et reste
// consultable dans les archives du calendrier, avec ses actions. Rien n'est supprimé.
const evArchiveFrom = () => { const d = new Date(rpDay); d.setDate(d.getDate() - 3); return isoDay(d); };
const evArchived = e => !!e?.daily && evStart(e) <= evArchiveFrom();
const archivedDaily = () => Object.entries(GROUP_EVENTS).filter(([, e]) => evArchived(e)).sort((a, b) => evStart(b[1]).localeCompare(evStart(a[1])) || b[1].at - a[1].at);
const activeEvents = () => Object.entries(GROUP_EVENTS).filter(([, e]) => e && !evArchived(e) && (!e.until || e.until >= isoDay(rpDay)))
  .sort((a, b) => evStart(a[1]).localeCompare(evStart(b[1])) || a[1].at - b[1].at);
const evView = { open: false, del: null, type: 'info', daily: false };
const evCal = { y: null, m: null, sel: null };   // calendrier des événements : mois affiché et jour choisi
const addGroupEvent = (type, text, until, date, daily) => {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at = Date.now();
  date = date || isoDay(rpDay);
  const e = { type, text, by: me, at, date, until: !daily && until && until > date ? until : null };
  if (daily) Object.assign(e, { daily: true, acts: {} });
  GROUP_EVENTS[id] = e; window.RP_SYNC?.saveEvent(id, e);
  const txt = (daily ? `Événement du jour : ${text}` : evText(e)) + (date > isoDay(rpDay) ? ` (${evWhen(e)})` : '') + (daily ? ' — viens y inscrire tes actions.' : '');
  PLAYERS.filter(p => p.id !== me).forEach(p => NEWS.unshift({ to: p.id, text: txt, charId: null, key: 'event:' + id + ':' + p.id, read: false, at }));
  return id;
};
const removeGroupEvent = id => { delete GROUP_EVENTS[id]; window.RP_SYNC?.saveEvent(id, null); dropNews([...PLAYERS.flatMap(p => ['event:' + id + ':' + p.id, 'event:' + id + ':rappel:' + p.id]), ...NEWS.map(n => n.key).filter(k => k?.startsWith('evday:' + id + ':'))]); };
const fmtIso = iso => { const [y, m, d] = iso.split('-').map(Number); return fmtDay(new Date(y, m - 1, d)); };
const isoDate = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
// Inscriptions : e.going = { personnage: joueur } (écrit champ par champ : deux inscriptions simultanées ne s'écrasent pas).
const goingOf = e => Object.keys(e?.going || {}).filter(isChar).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'fr'));
const evFinished = e => !!e.until && e.until < isoDay(rpDay);   // sans date de fin : inscriptions ouvertes tant qu'il est annoncé
const setGoing = (evId, cid, on) => { const e = GROUP_EVENTS[evId]; if (!e) return; e.going ||= {};
  if (on) e.going[cid] = me; else delete e.going[cid]; window.RP_SYNC?.setGoing?.(evId, cid, on ? me : null); };
const goingHtml = (id, e) => { const g = goingOf(e), mine = C.filter(c => c.player === me);
  return `<div class="ev-going">${g.length ? `<p class="ev-who">${icon('users')}<span>${g.length} participant${g.length > 1 ? 's' : ''} : ${g.map(cid => `<i class="yc-dot" style="background:${PLAYERS.find(p => p.id === playerOf(cid))?.color}"></i>${esc(nameOf(cid))}`).join(', ')}</span></p>` : ''}
    ${evFinished(e) || !mine.length ? '' : `<div class="ev-join"><span>Je participe avec :</span><div class="place-list subs" role="group" aria-label="Participer avec">${mine.map(c => `<button type="button" data-ev-go="${id}:${c.id}" aria-pressed="${!!e.going?.[c.id]}">${esc(c.name)}</button>`).join('')}</div></div>`}</div>`; };
// Le jour J : l'événement auquel un personnage participe peut être ajouté à sa fiche (avec les autres participants).
const evActLabel = e => e.text.length <= 60 ? e.text : evType(e.type).label;
const evActsOf = id => Object.entries(GROUP_EVENTS).filter(([, e]) => e && !e.daily && e.going?.[id] && evOn(e, isoDay(rpDay))).map(([evId, e]) => ({ evId, e, act: evActLabel(e) }));
const addEvAct = (id, evId) => {
  const e = GROUP_EVENTS[evId], s = state[id], c = C.find(x => x.id === id); if (!e) return;
  const l = evActLabel(e);
  if (!allActs(c).includes(l) && !s.specials.includes(l)) s.specials.push(l);
  s.checked.add(l);
  goingOf(e).filter(o => o !== id).forEach(o => setWith(id, l, o, true, true));   // les autres participants, sans nouvelle
  (s.withFrom ||= {})[l] = 'evenement';   // déjà dans l'événement : pas re-proposé aux autres comme activité commune
  joinSave(id);
};
// Anniversaires des personnages et grands jours khurdans (transhumances, Naadam, Mois Blanc) : affichés au calendrier.
const calSpecials = d => { const k = C.find(c => c.groups.includes('Khurdans'));
  return [...(k ? khurdanDays(k, d) : []).map(t => ({ ico: 'star', t })),
    ...C.filter(c => BIRTHDAYS[c.id] && bdayOn(BIRTHDAYS[c.id], d)).map(c => ({ ico: 'cake', t: 'Anniversaire ' + deName(c.name), cid: c.id }))]; };
const calSpecialsHtml = d => calSpecials(d).map(x => `<p class="cal-sp">${icon(x.ico)}<span>${x.cid ? `<button type="button" class="link" data-go="${x.cid}">${esc(x.t)}</button>` : esc(x.t)}</span></p>`).join('');
// Le jour d'un anniversaire, le joueur du personnage prévient les autres (une seule fois : une nouvelle déjà créée n'est pas réécrite).
document.addEventListener('click', e => { const b = e.target.closest('[data-ev-act]'); if (!b || !isChar(current)) return; addEvAct(current, b.dataset.evAct); renderChar(current); });
let bdayNewsDone = false;
const birthdayNews = () => {
  if (bdayNewsDone || !me || !window.RP_SYNC?.newsOnce) return; bdayNewsDone = true;
  C.filter(c => c.player === me && BIRTHDAYS[c.id] && bdayOn(BIRTHDAYS[c.id], rpDay)).forEach(c =>
    PLAYERS.filter(p => p.id !== me).forEach(p => RP_SYNC.newsOnce('bday:' + isoDay(rpDay) + ':' + c.id + ':' + p.id, { to: p.id, text: `C'est l'anniversaire ${deName(c.name)} !`, charId: c.id })));
};
const evCardHtml = ([id, e]) => `<div class="g-event${e.daily ? ' ev-daily-card' : ''}">${icon(evType(e.type).icon)}<div><b>${e.daily ? 'Événement du jour · ' : ''}${esc(evType(e.type).label)}</b><span>${esc(e.text)}</span>
      <small>${evWhen(e).replace(/^./, c => c.toUpperCase())} · annoncé par ${esc(PLAYER_NAME[e.by] || '?')}</small>${e.daily ? evDaySummaryHtml(id, e) : goingHtml(id, e)}</div>
      ${e.by === me || isAdminMe() ? evView.del === id ? `<span class="g-del"><button type="button" class="link small danger" data-ev-del-ok="${id}">Retirer l'annonce</button> <button type="button" class="link small" data-ev-del-no>Annuler</button></span>`
        : `<button type="button" class="link small ico-btn" data-ev-del="${id}" title="Retirer l'annonce" aria-label="Retirer l'annonce">${icon('trash')}</button>` : ''}</div>`;
const evFormHtml = date => `<details class="ev-new ev-announce"${evView.open ? ' open' : ''}><summary>${icon('plus')}Annoncer un événement sur l'Iloh</summary>
      <div class="ev-form">
        <div class="place-list" role="group" aria-label="Type d'événement">${EVENT_TYPES.map(t => `<button type="button" data-ev-type="${t.id}" aria-pressed="${evView.type === t.id}">${icon(t.icon)}${esc(t.label)}</button>`).join('')}</div>
        <input type="text" id="ev-text" maxlength="200" placeholder="Ex. : Couvre-feu à partir de ce soir" enterkeyhint="send">
        <label class="ev-daily"><input type="checkbox" id="ev-daily"${evView.daily ? ' checked' : ''}><span><b>Événement du jour</b> — une page où chaque personnage inscrit les actions qu'il entreprend ou rejoint celles des autres</span></label>
        <div class="ev-dates"><label class="ev-until"><span>Date</span><input type="date" id="ev-date" value="${date}" min="${isoDay(rpDay)}"></label>
          <label class="ev-until"${evView.daily ? ' hidden' : ''}><span>Jusqu'au (facultatif)</span><input type="date" id="ev-until" min="${date}"></label></div>
        <button type="button" class="btn" id="ev-add">Annoncer à tout le groupe</button>
        <p class="reserved">Tous les autres joueurs recevront une nouvelle et une notification.</p>
      </div></details>`;
const groupEventsHtml = () => {
  const list = activeEvents();
  return `<section class="group-events"><h2>${icon('flag')}Événements sur l'Iloh<button type="button" class="link ico-btn ev-cal-btn" data-go="events" title="Calendrier des événements" aria-label="Calendrier des événements">${icon('calendar')}</button></h2>
    ${calSpecialsHtml(rpDay)}
    ${list.map(evCardHtml).join('')}
    ${list.length || calSpecials(rpDay).length ? '' : '<p class="reserved">Aucun événement en cours.</p>'}
    ${evFormHtml(isoDay(rpDay))}</section>`;
};
// Page « Calendrier des événements » : un mois, les jours avec un événement marqués ; le jour choisi en dessous.
function renderEvents() {
  root.className = 't-khurdan';
  if (evCal.y === null) Object.assign(evCal, { y: rpDay.getFullYear(), m: rpDay.getMonth(), sel: isoDay(rpDay) });
  const { y, m } = evCal, n = daysIn(y, m), lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const all = Object.entries(GROUP_EVENTS).filter(([, e]) => e);
  const on = iso => all.filter(([, e]) => evOn(e, iso));
  const sel = evCal.sel, selList = sel ? on(sel) : [];
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Événements sur l'Iloh</h1></header>
    <section>
      <div class="cal-head"><button type="button" class="btn" data-ev-month="-1" aria-label="Mois précédent">‹</button>
        <h2>${MONTHS[m]} ${y}</h2>
        <button type="button" class="btn" data-ev-month="1" aria-label="Mois suivant">›</button></div>
      <div class="cal" role="grid">
        ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="cal-dow">${d}</span>`).join('')}
        ${'<span></span>'.repeat(lead)}
        ${Array.from({ length: n }, (_, i) => new Date(y, m, i + 1)).map(d => { const iso = isoDay(d), L = on(iso), sp = calSpecials(d), k = L.length + sp.length;
          return `<button type="button" class="cal-day ${L.length ? 'filled ev-day' : sp.length ? 'sp-day' : ''} ${sameDay(d, rpDay) ? 'today' : ''} ${sel === iso ? 'sel' : ''}" data-ev-day="${iso}">
            <span class="n">${d.getDate()}</span>${L.length ? icon(evType(L[0][1].type).icon) : sp.length ? icon(sp[0].ico) : ''}${k > 1 ? `<i class="ev-count">${k}</i>` : ''}</button>`; }).join('')}
      </div>
      <p class="reserved cal-legend">${icon('star')} grands jours khurdans · ${icon('cake')} anniversaires · les autres icônes : événements annoncés</p>
      ${sel ? `<div class="day-detail"><h3>${fmtIso(sel)}</h3>
        ${calSpecialsHtml(isoDate(sel))}
        ${selList.length ? selList.map(evCardHtml).join('') : calSpecials(isoDate(sel)).length ? '' : '<p class="reserved">Aucun événement ce jour-là.</p>'}</div>` : ''}
      ${evFormHtml(sel && sel >= isoDay(rpDay) ? sel : isoDay(rpDay))}
      ${(A => A.length ? `<details class="ev-archives"${evView.arch ? ' open' : ''}><summary>${icon('checks')}Archives des événements du jour (${A.length})</summary>
        ${A.map(([id, e]) => { const n = evDayActs(e).length, P = evDayPeople(e).length;
          return `<div class="ev-arch"><div><b>${esc(e.text)}</b><small>${fmtIso(evStart(e))} · ${n} action${n > 1 ? 's' : ''}${P ? ` · ${P} personnage${P > 1 ? 's' : ''}` : ''}</small></div>
            <button type="button" class="link small" data-evday-open="${id}">Voir les actions</button></div>`; }).join('')}</details>` : '')(archivedDaily())}
    </section>`;
}
document.addEventListener('toggle', e => { if (e.target.classList?.contains('ev-archives')) evView.arch = e.target.open; }, true);
// Réaffichage de l'accueil ou du calendrier sans saut de page (même cale que pour les fiches).
const openEventsOn = iso => {
  const d = /^\d{4}-\d\d-\d\d$/.test(iso || '') ? iso : isoDay(rpDay), [y, m] = d.split('-').map(Number);
  Object.assign(evCal, { y, m: m - 1, sel: d }); evView.del = null; go('events');
};
// Type de nouvelle (couleur) : nuit chaude, grossesse possible ou vie intime → rose ; personnage mentionné dans une activité commune → vert.
const newsKind = n => /^(night|risk|intime):/.test(n.key || '') ? 'k-hot' : /^(with|proj|evday):/.test(n.key || '') ? 'k-with' : 'k-other';
// Nouvelle cliquable : la fiche du personnage, ou le calendrier pour un événement de l'Iloh.
const newsLink = (n, inner) => /^req(ok|prep|no)?:/.test(n.key || '') ? `<button type="button" class="link" data-go="logistique">${inner}</button>`
  : /^pot(ok|no)?:/.test(n.key || '') ? `<button type="button" class="link" data-go="potions">${inner}</button>`
  : n.charId ? `<button type="button" class="link" data-go="${n.charId}">${inner}</button>`
  : n.key?.startsWith('shagai:') ? `<button type="button" class="link" data-shagai-open="${esc(n.key.split(':')[1])}">${inner}</button>`
  : n.key?.startsWith('evday:') ? `<button type="button" class="link" data-evday-open="${esc(n.key.split(':')[1])}">${inner}</button>`
  : n.key?.startsWith('event:') ? `<button type="button" class="link" data-ev-open="${esc(n.key.split(':')[1])}">${inner}</button>`
  : n.key?.startsWith('proj:') ? `<button type="button" class="link" data-proj-open="${esc(n.key.split(':')[1])}">${inner}</button>`
  : /^(mail|board|horn):/.test(n.key || '') ? `<button type="button" class="link" data-go="tableau">${inner}</button>` : `<span>${inner}</span>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-ev-open]'); if (!b) return;
  const ev = GROUP_EVENTS[b.dataset.evOpen]; openEventsOn(ev ? evStart(ev) : null); });
const evRefresh = () => {
  if (current === 'evjour') return evDayRefresh();
  if (current !== 'events' && current !== 'home') return;
  const y = window.scrollY, h = fullH();
  current === 'events' ? renderEvents() : renderHome();
  holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y);
};
// Seul le formulaire des événements (les projets et la boîte aux lettres ont leur propre réglage).
document.addEventListener('toggle', e => { if (e.target.classList?.contains('ev-announce')) evView.open = e.target.open; }, true);
document.addEventListener('click', e => {
  const t = e.target.closest('[data-ev-type]'), add = e.target.closest('#ev-add'), del = e.target.closest('[data-ev-del]'), ok = e.target.closest('[data-ev-del-ok]');
  if (t) { evView.type = t.dataset.evType; document.querySelectorAll('[data-ev-type]').forEach(b => b.setAttribute('aria-pressed', b === t)); return; }
  const go = e.target.closest('[data-ev-go]');
  if (go) { const [evId, cid] = go.dataset.evGo.split(':'); setGoing(evId, cid, go.getAttribute('aria-pressed') !== 'true'); return evRefresh(); }
  const day = e.target.closest('[data-ev-day]'), mo = e.target.closest('[data-ev-month]');
  if (day) { evCal.sel = day.dataset.evDay; evView.del = null; return evRefresh(); }
  if (mo) { const d = new Date(evCal.y, evCal.m + +mo.dataset.evMonth, 1); Object.assign(evCal, { y: d.getFullYear(), m: d.getMonth() }); return evRefresh(); }
  if (e.target.closest('[data-ev-del-no]')) { evView.del = null; return evRefresh(); }
  if (del) { evView.del = del.dataset.evDel; return evRefresh(); }
  if (ok) { evView.del = null; removeGroupEvent(ok.dataset.evDelOk); return evRefresh(); }
  if (add) {
    const f = document.getElementById('ev-text'), text = f.value.trim(); if (!text) return f.focus();
    const date = document.getElementById('ev-date').value || isoDay(rpDay);
    const nid = addGroupEvent(evView.type, text, document.getElementById('ev-until').value || null, date < isoDay(rpDay) ? isoDay(rpDay) : date, evView.daily);
    const daily = evView.daily; evView.open = false; evView.daily = false;
    if (daily && nid) return openEvDay(nid);
    evRefresh();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'ev-daily') { evView.daily = e.target.checked; const u = document.getElementById('ev-until'); if (u) { u.closest('label').hidden = evView.daily; if (evView.daily) u.value = ''; } }
  if (e.target.id === 'ev-date') { const u = document.getElementById('ev-until'); if (u) u.min = e.target.value; } });
document.addEventListener('keydown', e => { if (e.target.id === 'ev-text' && e.key === 'Enter') { e.preventDefault(); document.getElementById('ev-add')?.click(); } });
// ---------- Événement du jour : une page à part où chaque personnage inscrit les actions qu'il entreprend ou rejoint ----------
// Un événement annoncé avec « Événement du jour » (e.daily) porte e.acts = { idAction: { text, by (personnage), p (joueur), at,
//   who: { personnage: joueur } } } — écrit champ par champ : deux joueurs qui s'inscrivent en même temps ne s'écrasent pas.
// Celui qui propose une action y participe d'office ; elle se retire par son joueur, l'auteur de l'événement ou l'admin.
const evDay = { id: null, by: null, del: null, open: false, draft: '' };
const evDayActs = e => Object.entries(e?.acts || {}).filter(([, a]) => a).sort((a, b) => a[1].at - b[1].at);
const evDayWho = a => Object.keys(a.who || {}).filter(isChar).sort((x, y) => (x === a.by ? -1 : y === a.by ? 1 : nameOf(x).localeCompare(nameOf(y), 'fr')));
const evDayClosed = e => evStart(e) < isoDay(rpDay);   // le lendemain, les actions restent visibles mais ne bougent plus
const evDayPeople = e => [...new Set(evDayActs(e).flatMap(([, a]) => evDayWho(a)))];
const evDayKey = (evId, aid, tail) => `evday:${evId}:${aid}:${tail}`;
const dot = cid => `<i class="yc-dot" style="background:${PLAYERS.find(p => p.id === playerOf(cid))?.color}"></i>`;
const addEvDayAct = (evId, text, by) => {
  const e = GROUP_EVENTS[evId]; if (!e || !text || !isChar(by)) return;
  const aid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at = Date.now();
  const a = { text, by, p: me, at, who: { [by]: me } };
  (e.acts ||= {})[aid] = a; window.RP_SYNC?.saveEvDayAct?.(evId, aid, a);
  PLAYERS.filter(p => p.id !== me).forEach(p => NEWS.unshift({ to: p.id, text: `${nameOf(by)} propose « ${text} » pour l'événement du jour « ${e.text} ».`,
    charId: null, key: evDayKey(evId, aid, p.id), read: false, at }));
};
const removeEvDayAct = (evId, aid) => { const e = GROUP_EVENTS[evId], a = e?.acts?.[aid]; if (!a) return;
  delete e.acts[aid]; window.RP_SYNC?.saveEvDayAct?.(evId, aid, null);
  dropNews([...PLAYERS.map(p => evDayKey(evId, aid, p.id)), ...Object.keys(a.who || {}).map(c => evDayKey(evId, aid, 'go-' + c))]); };
const setEvDayWho = (evId, aid, cid, on) => { const a = GROUP_EVENTS[evId]?.acts?.[aid]; if (!a || cid === a.by) return;
  a.who ||= {}; if (on) a.who[cid] = me; else delete a.who[cid];
  window.RP_SYNC?.setEvDayWho?.(evId, aid, cid, on ? me : null);
  const key = evDayKey(evId, aid, 'go-' + cid);
  if (on && playerOf(a.by) !== me) NEWS.unshift({ to: playerOf(a.by), text: `${nameOf(cid)} rejoint l'action « ${a.text} » proposée par ${nameOf(a.by)} (${GROUP_EVENTS[evId].text}).`,
    charId: a.by, key, read: false, at: Date.now() });
  else if (!on) dropNews([key]);
};
// Sur la fiche, le jour J : chaque action à laquelle le personnage participe, à ajouter avec les autres participants.
const evDayActLabel = (e, a) => a.text.length + e.text.length <= 56 ? `${a.text} (${e.text})` : a.text;
const evDayActsOf = id => Object.entries(GROUP_EVENTS).filter(([, e]) => e?.daily && evOn(e, isoDay(rpDay)))
  .flatMap(([evId, e]) => evDayActs(e).filter(([, a]) => a.who?.[id]).map(([aid, a]) => ({ evId, aid, e, a, act: evDayActLabel(e, a) })));
const addEvDayToFiche = (id, evId, aid) => {
  const e = GROUP_EVENTS[evId], a = e?.acts?.[aid], s = state[id], c = C.find(x => x.id === id); if (!a) return;
  const l = evDayActLabel(e, a);
  if (!allActs(c).includes(l) && !s.specials.includes(l)) s.specials.push(l);
  s.checked.add(l);
  evDayWho(a).filter(o => o !== id).forEach(o => setWith(id, l, o, true, true));   // les autres participants, sans nouvelle
  (s.withFrom ||= {})[l] = 'evenement';   // déjà dans l'événement : pas re-proposé aux autres comme activité commune
  joinSave(id);
};
document.addEventListener('click', e => { const b = e.target.closest('[data-evd-fiche]'); if (!b || !isChar(current)) return;
  const [evId, aid] = b.dataset.evdFiche.split(':'); addEvDayToFiche(current, evId, aid); renderChar(current); });
// Carte de l'événement (accueil, calendrier) : résumé et lien vers sa page.
const evDaySummaryHtml = (id, e) => { const A = evDayActs(e), P = evDayPeople(e);
  return `<div class="ev-going"><p class="ev-who">${icon('users')}<span>${A.length ? `${A.length} action${A.length > 1 ? 's' : ''}${P.length ? ` · ${P.length} personnage${P.length > 1 ? 's' : ''} : ${P.map(c => dot(c) + esc(nameOf(c))).join(', ')}` : ''}` : 'Aucune action pour l\'instant.'}</span></p>
    <button type="button" class="btn small evd-open" data-evday-open="${id}">${icon('checks')}${evDayClosed(e) ? 'Voir les actions' : 'Voir et proposer des actions'}</button></div>`; };
const evDayCardHtml = (evId, e, [aid, a]) => {
  const who = evDayWho(a), mine = C.filter(c => c.player === me), closed = evDayClosed(e);
  const canDel = a.p === me || e.by === me || isAdminMe();
  return `<article class="evd-act" id="evd-${aid}">
    <div class="evd-head"><h3>${esc(a.text)}</h3>${canDel && !closed ? evDay.del === aid
      ? `<span class="g-del"><button type="button" class="link small danger" data-evd-del-ok="${aid}">Retirer l'action</button> <button type="button" class="link small" data-evd-del-no>Annuler</button></span>`
      : `<button type="button" class="link small ico-btn" data-evd-del="${aid}" title="Retirer l'action" aria-label="Retirer l'action">${icon('trash')}</button>` : ''}</div>
    <p class="evd-by">Proposée par ${esc(nameOf(a.by))}</p>
    <p class="ev-who">${icon('users')}<span>${who.map(c => dot(c) + esc(nameOf(c))).join(', ')}</span></p>
    ${closed || !mine.length ? '' : `<div class="ev-join"><span>Je participe avec :</span><div class="place-list subs" role="group" aria-label="Participer avec">${mine.map(c => c.id === a.by
      ? `<button type="button" aria-pressed="true" disabled title="${esc(c.name)} a proposé cette action">${esc(c.name)}</button>`
      : `<button type="button" data-evd-go="${aid}:${c.id}" aria-pressed="${!!a.who?.[c.id]}">${esc(c.name)}</button>`).join('')}</div></div>`}
  </article>`; };
function renderEvDay() {
  root.className = 't-khurdan';
  const id = evDay.id, e = GROUP_EVENTS[id], mine = C.filter(c => c.player === me);
  if (mine.length && !mine.some(c => c.id === evDay.by)) evDay.by = mine[0].id;
  const back = `<p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button> · <button type="button" class="link" data-ev-open="${esc(id || '')}">Calendrier</button></p>`;
  if (!e) { document.getElementById('view').innerHTML = `${back}<header><p class="kicker">${APP_NAME}</p><h1>Événement du jour</h1></header>
    <section><p class="reserved">Cet événement a été retiré.</p></section>`; return; }
  const A = evDayActs(e), closed = evDayClosed(e);
  document.getElementById('view').innerHTML = `${back}
    <header><p class="kicker">Événement du jour · ${esc(evType(e.type).label)}</p><h1>${esc(e.text)}</h1>
      <p class="evd-when">${evWhen(e).replace(/^./, c => c.toUpperCase())} · annoncé par ${esc(PLAYER_NAME[e.by] || '?')}</p></header>
    <section>
      <p class="reserved">${evArchived(e) ? 'Événement archivé : ses actions restent consultables ici et dans les archives du calendrier.' : closed ? 'L\'événement est passé : les actions restent visibles.' : 'Chaque personnage inscrit les actions qu\'il entreprend, ou rejoint celles proposées par les autres. Le jour J, elles s\'ajoutent à la fiche depuis « Activités communes du jour ».'}</p>
      ${A.length ? A.map(x => evDayCardHtml(id, e, x)).join('') : '<p class="reserved">Aucune action pour l\'instant.</p>'}
      ${closed || !mine.length ? '' : `<details class="ev-new evd-new"${evDay.open || !A.length ? ' open' : ''}><summary>${icon('plus')}Proposer une action</summary>
        <div class="ev-form">
          <input type="text" id="evd-text" maxlength="120" placeholder="Ex. : Apporter les fleurs" enterkeyhint="send" value="${esc(evDay.draft)}">
          ${mine.length > 1 ? `<div class="ev-join"><span>Proposée par :</span><div class="place-list subs" role="group" aria-label="Proposée par">${mine.map(c => `<button type="button" data-evd-by="${c.id}" aria-pressed="${evDay.by === c.id}">${esc(c.name)}</button>`).join('')}</div></div>` : ''}
          <button type="button" class="btn" id="evd-add">Proposer l'action</button>
          <p class="reserved">Les autres joueurs reçoivent une nouvelle ; ${mine.length > 1 ? 'le personnage choisi' : esc(mine[0].name)} y participe d'office.</p>
        </div></details>`}
    </section>`;
}
const openEvDay = id => { Object.assign(evDay, { id, del: null, open: false, draft: '' }); go('evjour'); };
const evDayRefresh = () => { if (current !== 'evjour') return evRefresh();
  const d = document.getElementById('evd-text'); if (d) evDay.draft = d.value;
  const y = window.scrollY, h = fullH(); renderEvDay(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('toggle', e => { if (e.target.classList?.contains('evd-new')) evDay.open = e.target.open; }, true);
document.addEventListener('input', e => { if (e.target.id === 'evd-text') evDay.draft = e.target.value; });
document.addEventListener('click', e => {
  const t = e.target;
  const o = t.closest('[data-evday-open]'); if (o) return openEvDay(o.dataset.evdayOpen);
  if (current !== 'evjour') return;
  const by = t.closest('[data-evd-by]'); if (by) { evDay.by = by.dataset.evdBy; document.querySelectorAll('[data-evd-by]').forEach(b => b.setAttribute('aria-pressed', b === by)); return; }
  const g = t.closest('[data-evd-go]'); if (g) { const [aid, cid] = g.dataset.evdGo.split(':'); setEvDayWho(evDay.id, aid, cid, g.getAttribute('aria-pressed') !== 'true'); return evDayRefresh(); }
  if (t.closest('[data-evd-del-no]')) { evDay.del = null; return evDayRefresh(); }
  const d = t.closest('[data-evd-del]'); if (d) { evDay.del = d.dataset.evdDel; return evDayRefresh(); }
  const ok = t.closest('[data-evd-del-ok]'); if (ok) { evDay.del = null; removeEvDayAct(evDay.id, ok.dataset.evdDelOk); return evDayRefresh(); }
  if (t.closest('#evd-add')) { const f = document.getElementById('evd-text'), v = f.value.trim().replace(/\s+/g, ' '); if (!v) return f.focus();
    addEvDayAct(evDay.id, v, evDay.by); evDay.draft = ''; evDay.open = false; evDayRefresh(); }
});
document.addEventListener('keydown', e => { if (e.target.id === 'evd-text' && e.key === 'Enter') { e.preventDefault(); document.getElementById('evd-add')?.click(); } });
// ---------- Shagaï d'Henbilee : demande d'augure, quatre osselets lancés par Henbilee, augure privé ----------
// shagai/{id} = { by (personnage qui demande), p (son joueur), q (question), at, status: 'asked' | 'accepted' | 'refused' | 'done',
//   day (AAAA-MM-JJ), acceptedAt, model, vals: [4 nombres de 000 à 999], doneAt, seen (le demandeur a vu le tirage) }.
// Seuls le joueur d'Henbilee et celui qui demande lisent la demande : rien sur Discord, rien dans les nouvelles des autres.
// Un seul tirage par demande. Le demandeur le suit en direct sur la page, ou le voit rejoué une fois à son arrivée.
const SHAMAN = 'henbilee', SHAGAI_ACT = 'Tirage du shagaï';
const SHAGAI = {};
const shView = { focus: null, model: 'ivoire', by: null, draft: '', playing: null };
const shPlayed = new Set();       // tirages déjà animés sur cet appareil (en attendant l'écriture de « seen »)
let shAnimating = false, shDirty = false;
const isShaman = () => playerOf(SHAMAN) === me;
const SH_FACES = {
  cheval: { name: 'Cheval', plural: 'Chevaux', ranges: [[0, 81], [218, 271], [311, 353], [710, 780]] },
  rapace: { name: 'Rapace', plural: 'Rapaces', ranges: [[82, 146], [474, 522], [663, 709], [781, 869]] },
  mouton: { name: 'Mouton', plural: 'Moutons', ranges: [[147, 217], [437, 473], [523, 608], [870, 925]] },
  chevre: { name: 'Chèvre', plural: 'Chèvres', ranges: [[272, 310], [354, 436], [609, 662], [926, 999]] },
};
const SH_ORDER = ['cheval', 'rapace', 'mouton', 'chevre'];
const shFace = n => SH_ORDER.find(k => SH_FACES[k].ranges.some(([a, b]) => n >= a && n <= b));
// Augures : clé = nombre de Chevaux, Rapaces, Moutons, Chèvres.
const SH_AUG = {
  '4000': ['Meilleure chance', 'bon', 'Ce soir, tous les vents te sont doux.'],
  '0400': ['Vœux assouvis', 'bon', 'Les esprits ont entendu ton murmure.'],
  '0040': ['Chance durable', 'bon', 'Cette braise tiendra plus d’une nuit.'],
  '0004': ['Péril écarté', 'bon', 'La grêle s’est dissipée avant d’atteindre les tentes.'],
  '3100': ['Départ ou arrivée imminente', 'neutre', 'Les esprits entendent déjà des sabots.'],
  '3010': ['Absence d’obstacle', 'bon', 'Le souffle de la Mère ouvre les herbes devant toi.'],
  '3001': ['Accalmie', 'neutre', 'Le vent se couche un moment dans les herbes.'],
  '1300': ['Bonheur durable', 'bon', 'Cette joie a trouvé où faire son nid.'],
  '0310': ['Soutien inattendu', 'bon', 'Un feu t’attend là où tu croyais la steppe vide.'],
  '0301': ['Occasion de courte durée', 'neutre', 'Regarde… les nuages s’écartent un instant.'],
  '1030': ['Sécurité de votre côté', 'bon', 'La Mère veille sur le feu des tiens.'],
  '0130': ['Réussite négative', 'neutre', 'La coupe sera pleine. Le goût en sera amer.'],
  '0031': ['Succès du bon côté', 'bon', 'Les tiens rentreront les paniers pleins.'],
  '1003': ['Avec la mauvaise langue', 'echec', 'Un mot de travers, et l’herbe sèche prend feu.'],
  '0103': ['Influence de l’extérieur', 'neutre', 'Le vent qui tourne vient de l’autre versant.'],
  '0013': ['Échec', 'echec', 'Cette graine dormira encore sous terre.'],
  '2200': ['Succès', 'bon', 'Le fruit est mûr. La branche se penche.'],
  '2020': ['Réussite sans difficulté', 'bon', 'Le nœud cèdera entre tes doigts.'],
  '2002': ['Situation conflictuelle', 'echec', 'Deux vents se lèvent face à face.'],
  '0220': ['Favorable pour vous, mais malaisé', 'neutre', 'Le col est ouvert. La montée sera longue.'],
  '0202': ['Absence d’obstacle', 'bon', 'La rivière te laissera passer à pied.'],
  '0022': ['Accomplissement', 'bon', 'Il ne manque qu’un fil à l’ouvrage.'],
  '2110': ['Choix à mûrir', 'neutre', 'Deux sentiers luisent sous la même lune.'],
  '2101': ['Affaire rompue', 'echec', 'Le fil cède à la dernière maille.'],
  '2011': ['Occasion manquée', 'echec', 'Quand tu lèves les yeux, l’oiseau a déjà pris le vent.'],
  '1210': ['Réception de rumeurs ou de ragots', 'echec', 'Un murmure passe de feu en feu.'],
  '1201': ['Empêchement bienfaisant', 'neutre', 'Le gué te retient. Plus loin, l’eau gronde.'],
  '0211': ['Réussite douteuse', 'neutre', 'Dans la brume, l’autre rive se devine à peine.'],
  '1120': ['Favorable pour le côté adverse', 'echec', 'Le vent porte leurs chevaux un peu plus loin.'],
  '1021': ['Détour forcé', 'echec', 'Les pierres ont roulé sur le sentier.'],
  '0121': ['Réussite médiocre ou insuffisante', 'neutre', 'Il y aura quelques grains au fond du panier.'],
  '1102': ['Longévité heureuse', 'bon', 'Tu verras fleurir bien d’autres printemps.'],
  '1012': ['Contretemps passager', 'neutre', 'Un caillou sous la semelle. Le chemin continue.'],
  '0112': ['Succès pour autrui', 'neutre', 'C’est dans d’autres mains que le fruit tombera.'],
  '1111': ['Bonne fortune rapide', 'bon', 'La chance a déjà soulevé le pan de ta tente.'],
};
const SH_TYPE = { bon: 'Bonne fortune', neutre: 'Neutre ou mitigé', echec: 'Échec ou malchance' };
const shFaces = d => (d.vals || []).map(shFace);
const shAugure = d => { const f = shFaces(d), n = SH_ORDER.map(k => f.filter(x => x === k).length);
  return { faces: f, combo: SH_ORDER.map((k, i) => n[i] ? `${n[i]} ${n[i] > 1 ? SH_FACES[k].plural : SH_FACES[k].name}` : '').filter(Boolean).join(' + '), aug: SH_AUG[n.join('')] }; };
// Trois modèles d'osselets, sombres pour que le logo lumineux ressorte ; Henbilee choisit à chaque tirage.
const SH_MODELS = {
  ivoire: { label: 'Os vieilli', hi: '#8f7f66', mid: '#5f5241', lo: '#2f271e', line: '#1d1813' },
  ocre:   { label: 'Teinté à l’ocre', hi: '#9a4f35', mid: '#61291b', lo: '#30130c', line: '#1e0b06' },
  feu:    { label: 'Patiné au feu', hi: '#5e4e3d', mid: '#352b21', lo: '#17120d', line: '#0c0907' },
};
const SH_BONE = 'M14 34c-4-12 5-22 18-21 8 0 12 5 20 5s14-7 26-6c14 1 26 9 26 22 0 6-3 10-3 15s4 9 4 15c0 14-13 21-28 20-10-1-14-6-22-6s-13 7-25 6C14 82 5 73 7 61c1-6 5-9 5-14s-1-8 2-13z';
const shBoneSvg = (i, face, model) => { const m = SH_MODELS[model] || SH_MODELS.ivoire;
  return `<svg viewBox="0 0 120 100" role="img" aria-label="${face ? SH_FACES[face].name : 'Osselet'}">
    <defs><radialGradient id="shg${i}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${m.hi}"/><stop offset=".55" stop-color="${m.mid}"/><stop offset="1" stop-color="${m.lo}"/></radialGradient>
      <clipPath id="shc${i}"><path d="${SH_BONE}"/></clipPath></defs>
    <path d="${SH_BONE}" fill="url(#shg${i})" stroke="${m.line}" stroke-width="1.6"/>
    <path d="M24 30c6-5 14-4 18 0M80 22c8-2 16 1 20 6M22 74c5 4 12 4 17 1M86 80c6 1 12-2 15-6" fill="none" stroke="${m.line}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
    ${face ? `<image href="shagai-${face}.webp" x="26" y="16" width="68" height="68" clip-path="url(#shc${i})" preserveAspectRatio="xMidYMid meet"/>` : ''}
  </svg>`; };
const shPad = n => String(n).padStart(3, '0');
const shWho = d => isChar(d.by) ? nameOf(d.by) : '?';
// ---- Actions ----
const askShagai = (by, q) => {
  if (!isChar(by) || by === SHAMAN) return;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at = Date.now();
  const d = { by, p: me, q: q || '', at, status: 'asked', day: isoDay(rpDay) };
  SHAGAI[id] = d; window.RP_SYNC?.saveShagai?.(id, d);
  const sp = playerOf(SHAMAN);
  if (sp && sp !== me) NEWS.unshift({ to: sp, text: `${nameOf(by)} demande un tirage du shagaï à Henbilee${q ? ` : « ${q} »` : '.'}`, charId: null, key: `shagai:${id}:ask`, read: false, at });
  return id;
};
const shTell = (id, text, tail) => { const d = SHAGAI[id]; if (d && d.p !== me) NEWS.unshift({ to: d.p, text, charId: null, key: `shagai:${id}:${tail}`, read: false, at: Date.now() }); };
const acceptShagai = id => { const d = SHAGAI[id]; if (!d || d.status !== 'asked' || !isShaman()) return;
  Object.assign(d, { status: 'accepted', acceptedAt: Date.now(), day: isoDay(rpDay) });
  window.RP_SYNC?.updateShagai?.(id, { status: 'accepted', acceptedAt: d.acceptedAt, day: d.day });
  // L'activité du jour sur la fiche d'Henbilee, avec le personnage qui a demandé (sans nouvelle).
  const s = state[SHAMAN], c = C.find(x => x.id === SHAMAN);
  if (s && c) { if (!allActs(c).includes(SHAGAI_ACT) && !s.specials.includes(SHAGAI_ACT)) s.specials.push(SHAGAI_ACT);
    s.checked.add(SHAGAI_ACT); if (isChar(d.by)) setWith(SHAMAN, SHAGAI_ACT, d.by, true, true);
    isMirror(SHAMAN) ? saveComplement(SHAMAN) : window.RP_SYNC?.save?.(); }
  shTell(id, `Henbilee accepte de lire les osselets pour ${shWho(d)}. Reste sur la page du shagaï pour suivre le tirage.`, 'ok');
  shView.focus = id;
};
const refuseShagai = id => { const d = SHAGAI[id]; if (!d || d.status !== 'asked' || !isShaman()) return;
  d.status = 'refused'; window.RP_SYNC?.updateShagai?.(id, { status: 'refused' });
  shTell(id, `Henbilee ne lira pas les osselets pour ${shWho(d)} aujourd’hui.`, 'no'); };
const cancelShagai = id => { const d = SHAGAI[id]; if (!d || d.p !== me || d.status !== 'asked') return;
  delete SHAGAI[id]; window.RP_SYNC?.deleteShagai?.(id); dropNews([`shagai:${id}:ask`]); };
const throwShagai = id => { const d = SHAGAI[id]; if (!d || d.status !== 'accepted' || !isShaman()) return;
  const vals = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 1000));   // un nombre de 000 à 999 par osselet
  Object.assign(d, { status: 'done', vals, model: shView.model, doneAt: Date.now(), seen: d.p === me });
  window.RP_SYNC?.updateShagai?.(id, { status: 'done', vals, model: d.model, doneAt: d.doneAt, ...(d.p === me ? { seen: true } : {}) });
  shTell(id, `Henbilee a lancé les osselets pour ${shWho(d)}. Viens découvrir l’augure.`, 'done');
  shView.focus = id; shView.playing = id;
};
// Le demandeur voit le tirage une fois (en direct ou rejoué), puis le résultat reste affiché.
const shMustPlay = (id, d) => d.status === 'done' && d.p === me && !d.seen && !shPlayed.has(id);
const shSeen = id => { const d = SHAGAI[id]; if (d && d.p === me && !d.seen) { d.seen = true; window.RP_SYNC?.updateShagai?.(id, { seen: true }); } };
// ---- Page ----
const shStatus = d => ({ asked: 'En attente de la réponse d’Henbilee', accepted: 'Accepté : Henbilee va lancer les osselets', refused: 'Refusé par Henbilee', done: 'Augure rendu' })[d.status] || '';
const shList = () => Object.entries(SHAGAI).filter(([, d]) => d).sort((a, b) => (b[1].doneAt || b[1].at) - (a[1].doneAt || a[1].at));
const shAugHtml = d => { const { combo, aug } = shAugure(d); if (!aug) return '';
  return `<div class="sh-aug"><p class="sh-combo">${esc(combo)}</p><h3>${esc(aug[0])}</h3><span class="sh-pill ${aug[1]}">${SH_TYPE[aug[1]]}</span>
    <blockquote>« ${esc(aug[2])} »<small>Henbilee, pour ${esc(shWho(d))}${d.q ? ` — « ${esc(d.q)} »` : ''}</small></blockquote></div>`; };
const shStageHtml = id => { const d = SHAGAI[id]; if (!d) return '';
  const done = d.status === 'done', hide = done && (shView.playing === id || shMustPlay(id, d));   // animé juste après l'affichage
  const faces = done ? shFaces(d) : [null, null, null, null], model = done ? d.model : shView.model;
  return `<section class="sh-stage" id="sh-stage" data-sh="${id}">
    <h2>${icon('dice')}Tirage pour ${esc(shWho(d))}</h2>
    ${d.q ? `<p class="sh-q">« ${esc(d.q)} »</p>` : ''}
    ${!done && isShaman() && d.status === 'accepted' ? `<div class="sh-models" role="group" aria-label="Modèle d'osselets"><span>Osselets :</span>${Object.entries(SH_MODELS).map(([k, m]) =>
      `<button type="button" data-sh-model="${k}" aria-pressed="${shView.model === k}">${esc(m.label)}</button>`).join('')}</div>` : ''}
    <div class="sh-mat"><div class="sh-bones">${faces.map((f, i) => `<div class="sh-slot${done && !hide ? ' landed' : ''}"><div class="sh-bone${done ? '' : ' idle'}" id="sh-bone${i}">${shBoneSvg(i, f, model)}</div>
      <p class="sh-roll" id="sh-roll${i}">${done && !hide ? `<b>${SH_FACES[f].name}</b>${shPad(d.vals[i])}` : '&nbsp;'}</p></div>`).join('')}</div>
      ${!done && isShaman() && d.status === 'accepted' ? `<button type="button" class="btn sh-throw" data-sh-throw="${id}">Lancer les osselets</button>`
        : !done ? `<p class="reserved sh-wait">${d.status === 'accepted' ? 'Henbilee n’a pas encore lancé les osselets. Reste sur cette page pour suivre le tirage en direct.' : esc(shStatus(d))}</p>` : ''}</div>
    <div id="sh-aug"${hide ? ' hidden' : ''}>${done ? shAugHtml(d) : ''}</div>
  </section>`; };
const shItemHtml = ([id, d]) => { const mine = d.p === me, a = d.status === 'done' ? shAugure(d).aug : null, secret = d.status === 'done' && shMustPlay(id, d);
  return `<div class="sh-item${shView.focus === id ? ' on' : ''}">
    <div><b>${esc(shWho(d))}</b>${d.q ? ` <span class="sh-iq">« ${esc(d.q)} »</span>` : ''}<small>${fmtIso(d.day || isoDay(new Date(d.at)))} · ${a && !secret ? `<span class="sh-pill ${a[1]}">${esc(a[0])}</span>` : esc(shStatus(d))}</small></div>
    <div class="sh-acts">${isShaman() && d.status === 'asked' ? `<button type="button" class="btn small" data-sh-ok="${id}">Accepter</button><button type="button" class="link small" data-sh-no="${id}">Refuser</button>`
      : mine && d.status === 'asked' ? `<button type="button" class="link small" data-sh-cancel="${id}">Annuler la demande</button>`
      : d.status === 'accepted' || d.status === 'done' ? `<button type="button" class="link small" data-sh-focus="${id}">${secret ? 'Voir le tirage' : d.status === 'done' ? 'Revoir l’augure' : isShaman() ? 'Préparer le tirage' : 'Suivre le tirage'}</button>` : ''}</div></div>`; };
function renderShagai() {
  if (shAnimating) { shDirty = true; return; }
  root.className = 't-khurdan';
  const L = shList(), mine = C.filter(c => c.player === me && c.id !== SHAMAN);
  // Le demandeur qui arrive sur la page voit son tirage (une seule fois).
  const pend = L.find(([id, d]) => shMustPlay(id, d)); if (pend) { shView.focus = pend[0]; shView.playing = pend[0]; }
  if (shView.focus && !SHAGAI[shView.focus]) shView.focus = null;
  if (!shView.focus) { const next = L.find(([, d]) => d.status === 'accepted'); if (next) shView.focus = next[0]; }
  if (mine.length && !mine.some(c => c.id === shView.by)) shView.by = mine[0].id;
  const open = new Set(L.filter(([, d]) => d.status === 'asked' || d.status === 'accepted').map(([, d]) => d.by));
  const canAsk = mine.filter(c => !open.has(c.id));
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="${SHAMAN}">‹ Fiche d’Henbilee</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Le shagaï d’Henbilee</h1></header>
    <section>
      <p class="reserved">Les augures des quatre osselets. Seuls le joueur d’Henbilee et celui qui demande voient le tirage.</p>
      ${shView.focus ? shStageHtml(shView.focus) : ''}
      ${mine.length ? `<details class="ev-new sh-new"${!L.some(([, d]) => d.p === me) ? ' open' : ''}><summary>${icon('plus')}Demander un tirage à Henbilee</summary>
        <div class="ev-form">${canAsk.length ? `
          ${canAsk.length > 1 ? `<div class="ev-join"><span>Pour :</span><div class="place-list subs" role="group" aria-label="Personnage qui demande">${canAsk.map(c => `<button type="button" data-sh-by="${c.id}" aria-pressed="${shView.by === c.id}">${esc(c.name)}</button>`).join('')}</div></div>` : ''}
          <input type="text" id="sh-q" maxlength="140" placeholder="Ta question (facultatif)" value="${esc(shView.draft)}" enterkeyhint="send">
          <button type="button" class="btn" id="sh-ask">Demander${canAsk.length === 1 ? ` pour ${esc(canAsk[0].name)}` : ''}</button>
          <p class="reserved">Henbilee reçoit une nouvelle. S’il accepte, il lance les osselets : tu peux suivre le tirage en direct ou le voir en arrivant ici.</p>`
          : '<p class="reserved">Une demande est déjà en cours pour chacun de tes personnages.</p>'}</div></details>` : ''}
      ${L.length ? `<h2 class="sh-h">${isShaman() ? 'Demandes et augures' : 'Mes demandes'}</h2>${L.map(shItemHtml).join('')}` : `<p class="reserved">Aucune demande pour l’instant.</p>`}
    </section>`;
  if (shView.playing) { const pid = shView.playing; requestAnimationFrame(() => shPlay(pid)); }
}
// Chute des osselets : chacun tombe avec la face qu'il donne, roule et se pose ; l'augure apparaît ensuite.
const shPlay = id => { const d = SHAGAI[id]; if (!d || d.status !== 'done') return;
  if (current !== 'shagai' || shAnimating || document.getElementById('sh-stage')?.dataset.sh !== id) return;
  shPlayed.add(id); shAnimating = true; shSeen(id);
  const faces = shFaces(d), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a);
  faces.forEach((f, i) => { const b = document.getElementById('sh-bone' + i); if (b) { b.innerHTML = shBoneSvg(i, f, d.model); b.classList.remove('idle'); } });
  Promise.all(faces.map((f, i) => new Promise(res => {
    const el = document.getElementById('sh-bone' + i); if (!el) return res();
    const dx = rnd(-50, 50), turns = rnd(2, 3.4) * (Math.random() < .5 ? -1 : 1) * 360, tilt = rnd(-16, 16);
    const a = el.animate([
      { transform: `translate(${dx}px, -170px) rotate(${turns}deg) scale(.7)`, opacity: 0 },
      { transform: `translate(${dx * .6}px, -90px) rotate(${turns * .6}deg) scale(.85, .95)`, opacity: 1, offset: .25 },
      { transform: `translate(${dx * .25}px, 0) rotate(${turns * .25}deg) scaleX(-.9)`, offset: .5 },
      { transform: `translate(${-dx * .15}px, -28px) rotate(${turns * .08}deg) scale(.95)`, offset: .68 },
      { transform: `translate(0, 0) rotate(${tilt * .4}deg) scale(1.06, .92)`, offset: .84 },
      { transform: `translate(0, -6px) rotate(${tilt * .2}deg) scale(.98, 1.03)`, offset: .92 },
      { transform: `translate(0, 0) rotate(${tilt * .15}deg) scale(1)` },
    ], { duration: reduce ? 1 : rnd(1300, 1800) + i * 160, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    a.onfinish = () => { const r = document.getElementById('sh-roll' + i); if (r) r.innerHTML = `<b>${SH_FACES[f].name}</b>${shPad(d.vals[i])}`;
      el.parentElement?.classList.add('landed'); res(); };
  }))).then(() => { const a = document.getElementById('sh-aug'); if (a) { a.hidden = false; a.classList.add('show'); }
    shView.playing = null; setTimeout(() => { shAnimating = false; if (shDirty) { shDirty = false; shRefresh(); } }, 700); });
};
const shRefresh = () => { if (current !== 'shagai') return; const q = document.getElementById('sh-q'); if (q) shView.draft = q.value;
  const y = window.scrollY, h = fullH(); renderShagai(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('input', e => { if (e.target.id === 'sh-q') shView.draft = e.target.value; });
document.addEventListener('keydown', e => { if (e.target.id === 'sh-q' && e.key === 'Enter') { e.preventDefault(); document.getElementById('sh-ask')?.click(); } });
document.addEventListener('click', e => {
  const t = e.target;
  const op = t.closest('[data-shagai-open]'); if (op) { shView.focus = op.dataset.shagaiOpen || null; return go('shagai'); }
  if (current !== 'shagai' || shAnimating) return;
  const by = t.closest('[data-sh-by]'); if (by) { shView.by = by.dataset.shBy; document.querySelectorAll('[data-sh-by]').forEach(b => b.setAttribute('aria-pressed', b === by)); return; }
  const md = t.closest('[data-sh-model]'); if (md) { shView.model = md.dataset.shModel; return shRefresh(); }
  if (t.closest('#sh-ask')) { const q = (document.getElementById('sh-q')?.value || '').trim().replace(/\s+/g, ' ');
    askShagai(shView.by, q); shView.draft = ''; document.getElementById('sh-q').value = ''; return shRefresh(); }
  const ok = t.closest('[data-sh-ok]'); if (ok) { acceptShagai(ok.dataset.shOk); return shRefresh(); }
  const no = t.closest('[data-sh-no]'); if (no) { refuseShagai(no.dataset.shNo); return shRefresh(); }
  const cc = t.closest('[data-sh-cancel]'); if (cc) { cancelShagai(cc.dataset.shCancel); return shRefresh(); }
  const fo = t.closest('[data-sh-focus]'); if (fo) { shView.focus = fo.dataset.shFocus; renderShagai(); return document.getElementById('sh-stage')?.scrollIntoView({ block: 'start' }); }
  const th = t.closest('[data-sh-throw]'); if (th) { throwShagai(th.dataset.shThrow); shRefresh(); }
});

// Sur les fiches d'Henbilee et du personnage qui a demandé (le jour du tirage), visibles seulement de ces deux joueurs.
const shagaiFicheHtml = id => {
  const day = isoDay(rpDay), L = shList().filter(([, d]) => (id === SHAMAN || d.by === id) && d.status !== 'refused' && (d.day === day || (d.doneAt && isoDay(new Date(d.doneAt)) === day)));
  if (!L.length) return '';
  return `<div class="sh-fiche"><p class="shared-h">${icon('dice')}Shagaï d’Henbilee</p>${L.map(([sid, d]) => { const a = d.status === 'done' ? shAugure(d).aug : null, secret = shMustPlay(sid, d);
    return `<div class="sh-fiche-item"><span>${id === SHAMAN ? `Pour ${esc(shWho(d))}` : 'Demande à Henbilee'}${d.q ? ` · « ${esc(d.q)} »` : ''}</span>
      ${a && !secret ? `<span><span class="sh-pill ${a[1]}">${esc(a[0])}</span> <i>« ${esc(a[2])} »</i></span>` : `<small>${secret ? 'Les osselets sont lancés.' : esc(shStatus(d))}</small>`}
      <button type="button" class="link small" data-shagai-open="${sid}">${secret ? 'Voir le tirage' : 'Ouvrir le shagaï'}</button></div>`; }).join('')}</div>`; };
// ---------- « J'y participe aussi » : se joindre à l'activité d'une fiche validée d'un autre joueur ----------
// joins/{id} = { host (fiche d'origine), act, chars: [personnages qui se joignent], p (joueur qui demande), day (AAAA-MM-JJ), at,
//   status: 'asked' | 'ok' | 'no', applied (ajouté sur les fiches des personnages qui se joignent) }.
// Le joueur de la fiche d'origine accepte d'un appui : la fiche reste validée et est republiée sur Discord.
// Aucun tirage n'est refait : la chasse garde ses chasseurs d'origine (huntCrew) et ceux qui se joignent ne tirent rien (joinedOf).
const JOINS = {};
const joinView = { host: null, act: null, sel: new Set() };
const joinApplied = new Set(), joinRepostIds = new Set();
const joinsOf = host => Object.entries(JOINS).filter(([, j]) => j && j.host === host && j.day === isoDay(rpDay));
const joinPending = (host, act) => joinsOf(host).filter(([, j]) => j.act === act && j.status === 'asked');
const joinSave = id => isMirror(id) ? saveComplement(id) : window.RP_SYNC?.save?.();
const askJoin = (host, act, chars) => {
  if (!chars.length) return;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at = Date.now();
  const j = { host, act, chars, p: me, day: isoDay(rpDay), at, status: 'asked' };
  JOINS[id] = j; window.RP_SYNC?.saveJoin?.(id, j);
  const hp = playerOf(host);
  if (hp && hp !== me) NEWS.unshift({ to: hp, text: `${andList(chars.map(nameOf))} ${chars.length > 1 ? 'ont' : 'a'} aussi participé à « ${act} » avec ${nameOf(host)}. À accepter sur sa fiche.`,
    charId: host, key: `join:${id}`, read: false, at });
};
const cancelJoin = id => { const j = JOINS[id]; if (!j || j.p !== me || j.status !== 'asked') return;
  delete JOINS[id]; window.RP_SYNC?.deleteJoin?.(id); dropNews([`join:${id}`]); };
const answerJoin = (id, ok) => {
  const j = JOINS[id], s = state[j?.host]; if (!j || j.status !== 'asked' || playerOf(j.host) !== me || !s) return;
  ok = ok && s.checked.has(j.act);
  if (ok) {   // la fiche d'abord, la réponse ensuite (une écriture peut recharger la fiche)
    // La chasse est déjà tirée : on fige ses chasseurs d'origine avant d'ajouter les nouveaux (un chasseur expert ajouté ne change rien).
    if (HUNTS[j.host]?.acts?.[j.act]) { s.huntCrew ||= {}; if (!(j.act in s.huntCrew)) s.huntCrew[j.act] = withOf(s.withActs, j.act); }
    j.chars.filter(isChar).forEach(c => setWith(j.host, j.act, c, true, true));
    joinSave(j.host);
    if (!isMirror(j.host) && s.done) joinRepost(j.host);   // fiche de l'Iloh : republiée ; fiche recopiée : mise à jour par le suivi des recopies
  }
  j.status = ok ? 'ok' : 'no'; window.RP_SYNC?.updateJoin?.(id, { status: j.status });
  dropNews([`join:${id}`]);
  if (j.p !== me) NEWS.unshift({ to: j.p, text: ok ? `${nameOf(j.host)} accepte : ${andList(j.chars.map(nameOf))} ${j.chars.length > 1 ? 'sont ajoutés' : 'est ajouté·e'} à « ${j.act} ».`
      : `${nameOf(j.host)} n'a pas retenu la participation de ${andList(j.chars.map(nameOf))} à « ${j.act} ».`, charId: j.chars[0] || null, key: `join:${id}:${ok ? 'ok' : 'no'}`, read: false, at: Date.now() });
};
// Fiche (de l'Iloh) déjà validée et modifiée : republiée sur Discord, une fois affichée (l'image est prise à l'écran).
const joinRepost = id => { if (current === id) { setTimeout(() => window.RP_DISCORD?.send?.(id), 400); joinRepostIds.delete(id); } else joinRepostIds.add(id); };
// Côté joueur qui s'est joint : une fois acceptée, l'activité s'ajoute sur la fiche de ses personnages (le même jour), sans tirage.
const applyJoins = () => {
  Object.entries(JOINS).forEach(([id, j]) => {
    // Demande faite depuis Journée RP : l'activité s'ajoute là-bas, sur la fiche d'origine du personnage (pas dans les compléments Iloh).
    if (!j || j.via === 'jrp' || j.p !== me || j.status !== 'ok' || j.applied || joinApplied.has(id) || j.day !== isoDay(rpDay)) return;
    joinApplied.add(id);
    j.chars.filter(c => isChar(c) && playerOf(c) === me && state[c]).forEach(c => {
      const s = state[c], cc = C.find(x => x.id === c);
      if (!allActs(cc).includes(j.act) && !s.specials.includes(j.act)) s.specials.push(j.act);
      s.checked.add(j.act);
      if (!s.slots[j.act]?.length && state[j.host]?.slots?.[j.act]?.length) s.slots[j.act] = [...state[j.host].slots[j.act]];
      (s.withFrom ||= {})[j.act] = j.host; (s.joinedOf ||= {})[j.act] = j.host;
      [j.host, ...j.chars.filter(o => o !== c)].forEach(o => setWith(c, j.act, o, true, true));
      joinSave(c);
      if (!isMirror(c) && s.done) joinRepost(c);
    });
    window.RP_SYNC?.updateJoin?.(id, { applied: true });
  });
};
// Sur la fiche validée d'un autre joueur : « J'y participe aussi » ; sur sa propre fiche : les demandes à accepter.
const joinsFicheHtml = id => {
  const s = state[id]; if (!s?.done || !isChar(id)) return '';
  const own = playerOf(id) === me, L = joinsOf(id);
  if (own) { const ask = L.filter(([, j]) => j.status === 'asked'); if (!ask.length) return '';
    return `<div class="joins"><p class="shared-h">${icon('users')}Ils y ont participé aussi</p>${ask.map(([jid, j]) => `<div class="shared-item"><span>${esc(PLAYER_NAME[j.p] || '?')} : ${esc(andList(j.chars.map(nameOf)))} ${j.chars.length > 1 ? 'ont' : 'a'} aussi participé à « ${esc(j.act)} ».</span>
      <span class="join-ans"><button type="button" class="btn small" data-join-ok="${jid}">Accepter</button><button type="button" class="link small" data-join-no="${jid}">Refuser</button></span></div>`).join('')}
      <p class="reserved">Accepter ajoute ${L.length > 1 ? 'ces personnages' : 'ce personnage'} sur la fiche, sans la rouvrir, et la republie sur Discord. Les tirages restent les mêmes.</p></div>`; }
  const mine = C.filter(c => c.player === me && c.id !== id); if (!mine.length) return '';
  const acts = [...s.checked].filter(canShareAct); if (!acts.length) return '';
  const myAsk = L.filter(([, j]) => j.p === me && j.status === 'asked');
  const open = joinView.host === id;
  return `<details class="joins join-me"${open || myAsk.length ? ' open' : ''}><summary>${icon('plus')}J'y participe aussi</summary>
    <p class="reserved">Ton personnage était là ? Choisis l'activité : ${esc(PLAYER_NAME[playerOf(id)] || 'son joueur')} n'a plus qu'à accepter.</p>
    ${acts.map(l => { const w = withOf(s.withActs, l), pend = joinPending(id, l).flatMap(([, j]) => j.chars), free = mine.filter(c => !w.includes(c.id) && !pend.includes(c.id));
      const sel = open && joinView.act === l;
      return `<div class="join-act${sel ? ' on' : ''}"><div class="join-act-h"><span>${esc(l)}${w.length ? ` <small>avec ${esc(andList(w.map(nameOf)))}</small>` : ''}</span>
        ${free.length && !sel ? `<button type="button" class="link small" data-join-pick="${esc(l)}">J'y étais aussi</button>` : ''}</div>
        ${myAsk.filter(([, j]) => j.act === l).map(([jid, j]) => `<p class="join-wait"><small>En attente : ${esc(andList(j.chars.map(nameOf)))}</small> <button type="button" class="link small" data-join-cancel="${jid}">Annuler</button></p>`).join('')}
        ${sel ? `<div class="join-who"><small>Qui y était ?</small><div class="place-list subs" role="group" aria-label="Qui y était ?">${free.map(c => `<button type="button" data-join-who="${c.id}" aria-pressed="${joinView.sel.has(c.id)}">${esc(c.name)}</button>`).join('')}</div></div>
          <div class="mail-actions"><button type="button" class="btn small" data-join-send="${esc(l)}"${joinView.sel.size ? '' : ' disabled'}>Envoyer à ${esc(PLAYER_NAME[playerOf(id)] || 'son joueur')}</button><button type="button" class="link small" data-join-close>Annuler</button></div>` : ''}</div>`; }).join('')}
  </details>`;
};
const joinRefresh = () => { const y = window.scrollY, h = fullH(); renderChar(current); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('click', e => { const t = e.target; if (!isChar(current)) return;
  const pk = t.closest('[data-join-pick]'); if (pk) { const free = C.filter(c => c.player === me && c.id !== current);
    Object.assign(joinView, { host: current, act: pk.dataset.joinPick, sel: new Set() });
    const w = withOf(state[current].withActs, joinView.act), pend = joinPending(current, joinView.act).flatMap(([, j]) => j.chars), avail = free.filter(c => !w.includes(c.id) && !pend.includes(c.id));
    if (avail.length === 1) joinView.sel.add(avail[0].id); return joinRefresh(); }
  const wh = t.closest('[data-join-who]'); if (wh) { const c = wh.dataset.joinWho; joinView.sel.has(c) ? joinView.sel.delete(c) : joinView.sel.add(c); return joinRefresh(); }
  if (t.closest('[data-join-close]')) { Object.assign(joinView, { host: null, act: null, sel: new Set() }); return joinRefresh(); }
  const sd = t.closest('[data-join-send]'); if (sd && joinView.sel.size) { askJoin(current, sd.dataset.joinSend, [...joinView.sel]); Object.assign(joinView, { host: current, act: null, sel: new Set() }); return joinRefresh(); }
  const cc = t.closest('[data-join-cancel]'); if (cc) { cancelJoin(cc.dataset.joinCancel); return joinRefresh(); }
  const ok = t.closest('[data-join-ok]'); if (ok) { answerJoin(ok.dataset.joinOk, true); return joinRefresh(); }
  const no = t.closest('[data-join-no]'); if (no) { answerJoin(no.dataset.joinNo, false); return joinRefresh(); }
});
// ---------- Projets de l'Iloh : objectifs communs, des étapes qui avancent avec les activités liées ----------
// shared/projects : { id: { title, desc, by (joueur), at, v: 2, mode ('suite' : chaque étape se débloque quand la précédente est terminée,
//   'ensemble' : toutes les étapes avancent en même temps), steps: [{ name, goal, acts (actions liées à l'étape) }],
//   acts: [actions qui font avancer tout le projet], goal (total des étapes), done (date) ou null,
//   contrib: { 'personnage:AAAA-MM-JJ': { c, l (activité), p (joueur), s (étape avancée) } } } }
// Sans étape : un seul objectif (goal) et les actions du projet. Anciens projets (étapes = simples noms répartis sur l'objectif) : lus à la suite.
// Une participation par personnage, par jour et par projet. Une action pour tout le projet fait avancer l'étape en cours (à la suite)
// ou l'étape la moins avancée (ensemble). Les actions d'une étape verrouillée ou terminée ne se cochent pas.
// Chacun lance un projet ou y participe ; seuls son auteur et l'admin le modifient, seul l'admin le supprime.
const PROJECTS = {};
const projView = { open: false, edit: null, del: null, acts: [], steps: [], mode: 'suite', showDone: false };
const projSteps = p => {
  const one = [{ name: null, goal: Math.max(1, +p.goal || 1), acts: [], who: [] }];
  if (p.v === 2) return p.steps?.length ? p.steps.map(x => ({ name: x.name || '', goal: Math.max(1, +x.goal || 1), acts: x.acts || [], who: (x.who || []).filter(isChar) })) : one;
  const L = (p.steps || []).filter(x => typeof x === 'string' && x); if (!L.length) return one;
  let prev = 0; return L.map((name, i) => { const at = Math.max(prev + 1, Math.round(p.goal * (i + 1) / L.length)), goal = at - prev; prev = at; return { name, goal, acts: [], who: [] }; });
};
const projNamed = p => projSteps(p)[0].name !== null;
const projMode = p => p.v === 2 && p.mode === 'ensemble' ? 'ensemble' : 'suite';
const projTotal = p => projSteps(p).reduce((a, x) => a + x.goal, 0);
// Participations par étape : chacune compte pour l'étape notée ; les anciennes (sans étape) remplissent les étapes dans l'ordre.
const projCounts = p => { const S = projSteps(p), n = S.map(() => 0), loose = [];
  Object.entries(p.contrib || {}).sort((a, b) => a[0].split(':').pop().localeCompare(b[0].split(':').pop()))
    .forEach(([, x]) => Number.isInteger(x?.s) && x.s >= 0 && x.s < S.length ? n[x.s]++ : loose.push(x));
  loose.forEach(() => { const i = S.findIndex((x, j) => n[j] < x.goal); n[i < 0 ? S.length - 1 : i]++; });
  return n; };
const projOpenSteps = (p, n = projCounts(p)) => { const S = projSteps(p), first = S.findIndex((x, i) => n[i] < x.goal);
  return S.map((x, i) => n[i] < x.goal && (projMode(p) === 'ensemble' || i === first)); };
const projAllDone = (p, n = projCounts(p)) => projSteps(p).every((x, i) => n[i] >= x.goal);
const projCount = p => { const S = projSteps(p), n = projCounts(p); return S.reduce((a, x, i) => a + Math.min(n[i], x.goal), 0); };
const projPct = p => Math.min(100, Math.round(projCount(p) / Math.max(1, projTotal(p)) * 100));
const projActsAll = p => [...new Set([...projSteps(p).flatMap(x => x.acts), ...(p.acts || [])])];
// Étape qu'une activité ferait avancer maintenant (-1 : étape verrouillée ou terminée).
// cid : personnage qui participerait (une étape réservée à certains personnages n'avance qu'avec eux) ; sans cid : pour n'importe qui.
const projAllowed = (st, cid) => !cid || !st.who?.length || st.who.includes(cid);
const projTarget = (p, l, n = projCounts(p), cid) => { const S = projSteps(p), open = projOpenSteps(p, n), ok = j => open[j] && projAllowed(S[j], cid);
  const i = S.findIndex((x, j) => ok(j) && x.acts.includes(l)); if (i >= 0) return i;
  if (!(p.acts || []).includes(l)) return -1;
  const cand = S.map((x, j) => j).filter(ok); if (!cand.length) return -1;
  return cand.sort((a, b) => n[a] / S[a].goal - n[b] / S[b].goal || a - b)[0]; };
const projList = done => Object.entries(PROJECTS).filter(([, p]) => p && !!p.done === done)
  .sort((a, b) => done ? b[1].done - a[1].done : a[1].at - b[1].at);
const canEditProj = p => p.by === me || isAdminMe();
const projWho = p => [...new Set(Object.values(p.contrib || {}).map(x => x.c))].filter(isChar).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'fr'));
const contribKey = cid => cid + ':' + isoDay(rpDay);
const projId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Nouvelle à tous les autres joueurs, une seule fois par clé (même si deux appareils terminent l'étape en même temps).
const projNews = (pid, kind, text) => PLAYERS.filter(p => p.id !== me).forEach(p => {
  const key = 'proj:' + pid + ':' + kind + ':' + p.id, n = { to: p.id, text, charId: null };
  if (window.RP_SYNC?.newsOnce) RP_SYNC.newsOnce(key, n); else if (!NEWS.some(x => x.key === key)) NEWS.unshift({ ...n, key, read: false, at: Date.now() });
});
const projBarHtml = p => { const S = projSteps(p), tot = projTotal(p); let acc = 0;
  return `<div class="proj-bar" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="${tot}" aria-valuenow="${projCount(p)}"><i style="width:${projPct(p)}%"></i>${projNamed(p) ? S.slice(0, -1).map(x => `<em style="left:${(acc += x.goal) / tot * 100}%"></em>`).join('') : ''}</div>`; };
const saveProj = (pid, fields) => { Object.assign(PROJECTS[pid], fields); window.RP_SYNC?.saveProjectFields?.(pid, fields); };
// Participation d'un personnage aujourd'hui (l = activité, null pour annuler) ; étapes terminées et fin du projet annoncées à tous.
const setContrib = (pid, cid, l) => {
  const p = PROJECTS[pid]; if (!p || (p.done && l)) return;
  const k = contribKey(cid), S = projSteps(p), before = projCounts(p);
  const s = l ? projTarget(p, l, before, cid) : -1; if (l && s < 0) return;
  p.contrib ||= {};
  if (l) p.contrib[k] = { c: cid, l, p: me, s }; else delete p.contrib[k];
  window.RP_SYNC?.setContrib?.(pid, k, l ? p.contrib[k] : null);
  if (!l) { if (p.done && !projAllDone(p)) saveProj(pid, { done: null }); return; }
  const n = projCounts(p);
  if (projAllDone(p, n)) { saveProj(pid, { done: Date.now() });
    return projNews(pid, 'fin', `Projet « ${p.title} » terminé grâce à ${andList(projWho(p).map(nameOf))} !`); }
  if (!projNamed(p)) return;
  const open = projOpenSteps(p, n);
  S.forEach((x, i) => { if (before[i] < x.goal && n[i] >= x.goal) { const next = projMode(p) === 'suite' ? S.findIndex((y, j) => open[j]) : -1;
    projNews(pid, 'etape' + i, `Projet « ${p.title} » : étape « ${x.name} » terminée${next >= 0 ? `, l'étape « ${S[next].name} » est débloquée` : ''} (${projCount(p)}/${projTotal(p)}).`); } });
};
// Depuis la fiche : l'activité liée est cochée (ajoutée en activité spéciale si besoin), puis la participation est comptée.
const doProjAct = (id, pid, l) => {
  const p = PROJECTS[pid]; if (!p || p.done || projTarget(p, l, undefined, id) < 0 || p.contrib?.[contribKey(id)]) return;
  const s = state[id], c = C.find(x => x.id === id);
  if (!allActs(c).includes(l) && !s.specials.includes(l)) s.specials.push(l);
  s.checked.add(l); saveComplement(id); setContrib(pid, id, l);
};
// Activité décochée sur la fiche : la participation du jour qu'elle avait donnée est retirée.
const projUncheck = (id, l) => projList(false).forEach(([pid, p]) => { if (p.contrib?.[contribKey(id)]?.l === l) setContrib(pid, id, null); });
// Sur la fiche : une catégorie par projet en cours, qui disparaît quand il est terminé.
const projFicheHtml = id => {
  const L = projList(false).filter(([, p]) => projActsAll(p).length); if (!L.length) return '';
  return `<div class="proj-cats">${L.map(([pid, p]) => { const S = projSteps(p), n = projCounts(p), open = projOpenSteps(p, n), named = projNamed(p), mine = p.contrib?.[contribKey(id)];
    const rows = projActsAll(p).map(l => { const t = projTarget(p, l, n, id), tAll = projTarget(p, l, n), si = S.findIndex(x => x.acts.includes(l));
      // Ouverte pour d'autres mais pas pour ce personnage : étape réservée.
      const tag = t < 0 && tAll >= 0 ? `Réservée à ${andList(S[tAll].who.map(nameOf))}` : !named ? '' : t >= 0 ? (si >= 0 && S[si].acts.includes(l) && t === si ? `Étape ${si + 1}` : 'Tout le projet') : n[si] >= S[si].goal ? `Étape ${si + 1} terminée` : `Étape ${si + 1} verrouillée`;
      return { l, t, tag }; }).sort((a, b) => (a.t < 0) - (b.t < 0));
    const cur = S.map((x, i) => i).filter(i => open[i]);
    return `<details class="cat fold proj-cat" data-fold="proj-${pid}" ${isFolded(id, 'proj-' + pid) ? '' : 'open'}>
      <summary><h3>Projet · ${esc(p.title)}<small> · ${projCount(p)}/${projTotal(p)}</small></h3></summary>
      <div class="proj-cat-in">${projBarHtml(p)}
      ${named && cur.length ? `<p class="proj-cat-now">${icon('target')}<span>${cur.length > 1 ? 'Étapes en cours' : 'Étape en cours'} : ${cur.map(i => `« ${esc(S[i].name)} » (${n[i]}/${S[i].goal})`).join(', ')}</span></p>` : ''}
      ${rows.map(r => `<div class="act-wrap"><label class="act proj-act${r.t < 0 ? ' locked' : ''}"><input type="checkbox" data-proj-do="${pid}" data-proj-act="${esc(r.l)}" ${mine?.l === r.l ? 'checked' : ''} ${r.t < 0 && mine?.l !== r.l || (mine && mine.l !== r.l) ? 'disabled' : ''}><span>${r.t < 0 ? icon('lock') : ''}${esc(r.l)}${r.tag ? `<small>${r.tag}</small>` : ''}</span></label></div>`).join('')}
      <p class="reserved">${mine ? `✓ ${esc(nameOf(id))} a fait avancer le projet aujourd'hui (${esc(mine.l)}). Décoche pour annuler.` : 'Une participation par jour ; l\'activité cochée s\'ajoute à la fiche.'}</p></div></details>`; }).join('')}</div>`;
};
const projCardHtml = ([pid, p]) => { const S = projSteps(p), n = projCounts(p), open = projOpenSteps(p, n), who = projWho(p), named = projNamed(p), tot = projTotal(p), prog = projCount(p);
  return `<div class="proj-card${p.done ? ' done' : ''}" id="proj-${pid}"><div class="proj-top"><b>${esc(p.title)}</b>
      ${canEditProj(p) ? `<button type="button" class="link small ico-btn" data-proj-edit="${pid}" title="Modifier le projet" aria-label="Modifier le projet">${icon('pencil')}</button>` : ''}
      ${isAdminMe() ? `<button type="button" class="link small ico-btn" data-proj-del="${pid}" title="Supprimer le projet" aria-label="Supprimer le projet">${icon('trash')}</button>` : ''}</div>
    ${p.desc ? `<p class="proj-desc">${esc(p.desc)}</p>` : ''}
    ${projBarHtml(p)}
    <p class="proj-num">${prog} / ${tot} participation${tot > 1 ? 's' : ''} · ${projPct(p)} %${p.done ? ' · terminé' : ''}${named && S.length > 1 ? ` · ${projMode(p) === 'suite' ? 'étapes l\'une après l\'autre' : 'étapes menées ensemble'}` : ''}</p>
    ${named ? `<ol class="proj-steps">${S.map((x, i) => { const st = n[i] >= x.goal ? 'ok' : open[i] ? 'on' : 'lock';
      return `<li class="${st}"><span>${st === 'ok' ? '✓ ' : st === 'lock' ? icon('lock') : ''}${esc(x.name)} <small>${Math.min(n[i], x.goal)}/${x.goal}${st === 'on' ? ' · en cours' : st === 'lock' ? ' · verrouillée' : ''}</small></span>${x.acts.length ? `<small class="proj-step-acts">${x.acts.map(esc).join(', ')}</small>` : ''}${x.who.length ? `<small class="proj-step-acts proj-step-who">${icon('users')}Réservée à ${esc(andList(x.who.map(nameOf)))}</small>` : ''}</li>`; }).join('')}</ol>` : ''}
    ${p.acts?.length ? `<p class="proj-acts">${icon('target')}${named ? 'Pour tout le projet' : 'Activités liées'} : ${p.acts.map(esc).join(', ')}</p>` : ''}
    ${who.length ? `<p class="ev-who">${icon('users')}<span>${who.map(cid => `<i class="yc-dot" style="background:${PLAYERS.find(x => x.id === playerOf(cid))?.color}"></i>${esc(nameOf(cid))}`).join(', ')}</span></p>` : ''}
    <small>Lancé par ${esc(PLAYER_NAME[p.by] || '?')} le ${fmtDay(new Date(p.at))}${p.done ? ` · terminé le ${fmtDay(new Date(p.done))}` : ''}</small>
    ${projView.del === pid ? `<div class="proj-confirm"><span>Supprimer ce projet et ses participations ?</span><button type="button" class="link small danger" data-proj-del-ok="${pid}">Supprimer</button><button type="button" class="link small" data-proj-del-no>Annuler</button></div>` : ''}</div>`; };
const projActChoices = () => [...new Set(C.flatMap(c => allActs(c)))].filter(l => !(typeof isPrivateAct === 'function' && isPrivateAct(l))).sort((a, b) => a.localeCompare(b, 'fr'));
const projChipsHtml = (list, del) => `<div class="proj-chosen">${list.map((l, j) => `<span>${esc(l)}<button type="button" class="link small" data-proj-act-del="${del}${j}" aria-label="Retirer ${esc(l)}">×</button></span>`).join('')}</div>`;
const projFormHtml = () => { const p = projView.edit ? PROJECTS[projView.edit] : null, V = projView, tot = V.steps.reduce((a, x) => a + (+x.goal || 1), 0);
  return `<details class="ev-new proj-new"${V.open || p ? ' open' : ''}><summary>${icon(p ? 'pencil' : 'plus')}${p ? 'Modifier le projet' : 'Lancer un projet pour l\'Iloh'}</summary>
    <div class="ev-form proj-form">
      <input type="text" id="proj-title" maxlength="80" placeholder="Ex. : Construire la nouvelle yourte" value="${esc(p?.title || '')}" aria-label="Nom du projet">
      <textarea id="proj-desc" maxlength="400" placeholder="Description (facultatif)" aria-label="Description">${esc(p?.desc || '')}</textarea>
      <datalist id="proj-act-list">${projActChoices().map(l => `<option value="${esc(l)}">`).join('')}</datalist>
      <h4 class="proj-h">Étapes <small>(facultatif)</small></h4>
      ${V.steps.length > 1 ? `<div class="place-list proj-mode" role="group" aria-label="Déroulé des étapes">
        <button type="button" data-proj-mode="suite" aria-pressed="${V.mode !== 'ensemble'}">L'une après l'autre</button>
        <button type="button" data-proj-mode="ensemble" aria-pressed="${V.mode === 'ensemble'}">Toutes ensemble</button></div>
        <p class="reserved">${V.mode === 'ensemble' ? 'Toutes les étapes avancent en même temps.' : 'Chaque étape se débloque quand la précédente est terminée ; avant, ses actions ne se cochent pas.'}</p>` : ''}
      ${V.steps.map((x, i) => `<div class="proj-step-edit">
        <div class="proj-step-top"><b>${i + 1}.</b><input type="text" data-proj-step-name="${i}" maxlength="60" value="${esc(x.name)}" placeholder="Nom de l'étape (ex. : Rassembler les matériaux)" aria-label="Nom de l'étape ${i + 1}">
          <button type="button" class="link small ico-btn" data-proj-step-del="${i}" title="Retirer l'étape" aria-label="Retirer l'étape ${i + 1}">${icon('trash')}</button></div>
        <label class="proj-goal"><span>Objectif :</span><input type="number" data-proj-step-goal="${i}" min="1" max="200" step="1" value="${x.goal}"><span>participations</span></label>
        <div class="special-row"><input type="text" class="proj-step-act" data-pstep="${i}" data-list="proj-act-list" maxlength="60" placeholder="Action de cette étape" enterkeyhint="done" aria-label="Action de l'étape ${i + 1}"><button type="button" class="btn" data-proj-step-act-add="${i}">Ajouter</button></div>
        ${projChipsHtml(x.acts, i + ':')}
        <div class="special-row proj-who-row"><span class="proj-who-lbl">Personnages</span><select data-proj-who-add="${i}" aria-label="Réserver l'étape ${i + 1} à un personnage"><option value="">${x.who.length ? 'Ajouter un personnage…' : 'Ouverte à tous · la réserver à…'}</option>${C.filter(c => !x.who.includes(c.id)).sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
        ${x.who.length ? `<div class="proj-chosen proj-who">${x.who.map((cid, j) => `<span>${icon('users')}${esc(nameOf(cid))}<button type="button" class="link small" data-proj-who-del="${i}:${j}" aria-label="Retirer ${esc(nameOf(cid))}">×</button></span>`).join('')}</div>
          <p class="reserved">Seuls ces personnages peuvent faire avancer cette étape.</p>` : ''}</div>`).join('')}
      ${V.steps.length < 10 ? `<button type="button" class="link small proj-step-add" id="proj-step-add">${icon('plus')}Ajouter une étape</button>` : ''}
      <h4 class="proj-h">${V.steps.length ? 'Actions pour tout le projet <small>(font avancer l\'étape en cours)</small>' : 'Activités liées <small>(au moins une)</small>'}</h4>
      <div class="special-row"><input type="text" id="proj-act" data-list="proj-act-list" maxlength="60" placeholder="Ex. : Couper du bois" enterkeyhint="done" aria-label="Action pour tout le projet"><button type="button" class="btn" id="proj-act-add">Ajouter</button></div>
      ${projChipsHtml(V.acts, '')}
      ${V.steps.length ? `<p class="proj-goal">Objectif total : ${tot} participation${tot > 1 ? 's' : ''}</p>`
        : `<label class="proj-goal"><span>Objectif :</span><input type="number" id="proj-goal" min="1" max="500" step="1" value="${p?.goal || 20}"><span>participations</span></label>`}
      <p class="proj-err reserved" id="proj-err" hidden></p>
      <div class="proj-confirm"><button type="button" class="btn" id="proj-save">${p ? 'Enregistrer' : 'Lancer le projet'}</button>${p ? '<button type="button" class="link small" id="proj-cancel">Annuler</button>' : ''}</div>
      ${p ? '' : '<p class="reserved">Tous les autres joueurs recevront une nouvelle et une notification.</p>'}
    </div></details>`; };
// Encart de l'accueil : les projets en cours, chacun avec sa barre.
const homeProjectsHtml = () => { const L = projList(false);
  return `<section class="group-events home-proj"><h2>${icon('target')}Projets de l'Iloh<button type="button" class="link ico-btn ev-cal-btn" data-go="projets" title="Tous les projets" aria-label="Tous les projets">${icon('search')}</button></h2>
    ${L.length ? L.map(([pid, p]) => `<button type="button" class="proj-mini" data-proj-open="${pid}"><span>${esc(p.title)}</span><small>${projCount(p)}/${projTotal(p)}</small>${projBarHtml(p)}</button>`).join('')
      : `<p class="reserved">Aucun projet en cours. <button type="button" class="link" data-go="projets">Lancer un projet</button></p>`}</section>`; };
function renderProjects() {
  root.className = 't-khurdan';
  const on = projList(false), off = projList(true);
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Projets de l'Iloh</h1></header>
    <section>
      <p class="reserved">Des objectifs pour tout l'Iloh : chaque personnage les fait avancer depuis sa fiche, dans la catégorie du projet (une participation par jour).</p>
      ${on.length ? on.map(projCardHtml).join('') : '<p class="reserved">Aucun projet en cours.</p>'}
      ${projFormHtml()}
      ${off.length ? `<details class="ev-new"${projView.showDone ? ' open' : ''} id="proj-done-fold"><summary>${icon('check')}Projets terminés (${off.length})</summary><div class="ev-form">${off.map(projCardHtml).join('')}</div></details>` : ''}
    </section>`;
}
const projRefresh = () => { const y = window.scrollY, h = fullH();
  current === 'projets' ? renderProjects() : current === 'home' ? renderHome() : isChar(current) ? renderChar(current) : null;
  holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('toggle', e => { if (e.target.classList?.contains('proj-new')) projView.open = e.target.open;
  if (e.target.id === 'proj-done-fold') projView.showDone = e.target.open; }, true);
// Les champs du formulaire survivent au réaffichage (ajout ou retrait d'une étape, d'une activité).
const projDraft = {};
const keepProjForm = () => { ['proj-title', 'proj-desc', 'proj-goal'].forEach(k => { const el = document.getElementById(k); if (el) projDraft[k] = el.value; });
  document.querySelectorAll('[data-proj-step-name]').forEach(el => { const x = projView.steps[+el.dataset.projStepName]; if (x) x.name = el.value; });
  document.querySelectorAll('[data-proj-step-goal]').forEach(el => { const x = projView.steps[+el.dataset.projStepGoal]; if (x) x.goal = Math.max(1, Math.min(200, Math.round(+el.value) || 1)); }); };
const restoreProjForm = () => Object.entries(projDraft).forEach(([k, v]) => { const el = document.getElementById(k); if (el) el.value = v; });
const projRedraw = fn => { keepProjForm(); fn?.(); projRefresh(); restoreProjForm(); };
const projClean = v => (v || '').trim().replace(/\s+/g, ' ');
const projPush = (list, v) => { if (v && !list.includes(v) && list.length < 12) list.push(v); };
const projAddAct = () => { const f = document.getElementById('proj-act'), v = projClean(f?.value); if (!v) return f?.focus();
  projRedraw(() => projPush(projView.acts, v)); document.getElementById('proj-act')?.focus(); };
const projAddStepAct = i => { const f = document.querySelector(`.proj-step-act[data-pstep="${i}"]`), v = projClean(f?.value); if (!v) return f?.focus();
  projRedraw(() => projPush(projView.steps[i].acts, v)); document.querySelector(`.proj-step-act[data-pstep="${i}"]`)?.focus(); };
const projReset = () => { Object.assign(projView, { open: false, edit: null, acts: [], steps: [], mode: 'suite' }); Object.keys(projDraft).forEach(k => delete projDraft[k]); };
document.addEventListener('click', e => {
  const t = e.target;
  const open = t.closest('[data-proj-open]'); if (open) { projView.del = null; go('projets'); return document.getElementById('proj-' + open.dataset.projOpen)?.scrollIntoView({ block: 'center' }); }
  const pdo = t.closest('[data-proj-do]'); if (pdo && isChar(current)) { const pid = pdo.dataset.projDo, l = pdo.dataset.projAct, y = window.scrollY, h = fullH();
    if (PROJECTS[pid]?.contrib?.[contribKey(current)]?.l === l) setContrib(pid, current, null); else doProjAct(current, pid, l);
    renderChar(current); holdHeight(h); window.scrollTo({ top: y }); return holdPlace(null, y); }
  if (t.closest('#proj-act-add')) return projAddAct();
  const sa = t.closest('[data-proj-step-act-add]'); if (sa) return projAddStepAct(+sa.dataset.projStepActAdd);
  const ad = t.closest('[data-proj-act-del]'); if (ad) { const [a, b] = ad.dataset.projActDel.split(':');
    return projRedraw(() => b === undefined ? projView.acts.splice(+a, 1) : projView.steps[+a]?.acts.splice(+b, 1)); }
  if (t.closest('#proj-step-add')) { projRedraw(() => projView.steps.length < 10 && projView.steps.push({ name: '', goal: 5, acts: [], who: [] }));
    return document.querySelector(`[data-proj-step-name="${projView.steps.length - 1}"]`)?.focus(); }
  const wd = t.closest('[data-proj-who-del]'); if (wd) { const [a, b] = wd.dataset.projWhoDel.split(':'); return projRedraw(() => projView.steps[+a]?.who.splice(+b, 1)); }
  const sd = t.closest('[data-proj-step-del]'); if (sd) return projRedraw(() => projView.steps.splice(+sd.dataset.projStepDel, 1));
  const md = t.closest('[data-proj-mode]'); if (md) return projRedraw(() => { projView.mode = md.dataset.projMode; });
  const ed = t.closest('[data-proj-edit]'); if (ed) { const pid = ed.dataset.projEdit, p = PROJECTS[pid]; projReset();
    Object.assign(projView, { edit: pid, acts: [...(p.acts || [])], mode: projMode(p), steps: projNamed(p) ? projSteps(p).map(x => ({ ...x, acts: [...x.acts], who: [...x.who] })) : [] });
    renderProjects(); return document.querySelector('.proj-new')?.scrollIntoView({ block: 'start' }); }
  if (t.closest('#proj-cancel')) { projReset(); return projRefresh(); }
  const del = t.closest('[data-proj-del]'); if (del) { projView.del = del.dataset.projDel; return projRefresh(); }
  if (t.closest('[data-proj-del-no]')) { projView.del = null; return projRefresh(); }
  const ok = t.closest('[data-proj-del-ok]'); if (ok && isAdminMe()) { const pid = ok.dataset.projDelOk; delete PROJECTS[pid]; window.RP_SYNC?.saveProject?.(pid, null);
    dropNews(PLAYERS.flatMap(p => ['new', 'fin'].map(k => 'proj:' + pid + ':' + k + ':' + p.id))); projView.del = null; return projRefresh(); }
  if (t.closest('#proj-save')) {
    keepProjForm(); const V = projView;
    const title = projClean(document.getElementById('proj-title').value), desc = document.getElementById('proj-desc').value.trim();
    projPush(V.acts, projClean(document.getElementById('proj-act').value));
    document.querySelectorAll('.proj-step-act').forEach(el => projPush(V.steps[+el.dataset.pstep].acts, projClean(el.value)));
    const steps = V.steps.map(x => ({ name: projClean(x.name), goal: Math.max(1, Math.min(200, +x.goal || 1)), acts: [...x.acts], who: [...(x.who || [])] }));
    const err = document.getElementById('proj-err'), fail = m => { err.hidden = false; err.textContent = m; };
    if (!title) return fail('Donne un nom au projet.');
    const unnamed = steps.findIndex(x => !x.name); if (unnamed >= 0) return fail(`Donne un nom à l'étape ${unnamed + 1}.`);
    if (!V.acts.length && !steps.some(x => x.acts.length)) return fail('Ajoute au moins une activité liée.');
    const empty = V.acts.length ? null : steps.find(x => !x.acts.length);
    if (empty) return fail(`L'étape « ${empty.name} » n'a aucune action : ajoute-lui une action, ou une action pour tout le projet.`);
    const goal = steps.length ? steps.reduce((a, x) => a + x.goal, 0) : Math.max(1, Math.min(500, Math.round(+document.getElementById('proj-goal').value) || 20));
    const fields = { v: 2, title, desc, mode: steps.length > 1 && V.mode === 'ensemble' ? 'ensemble' : 'suite', acts: [...V.acts], steps, goal };
    if (V.edit) { const pid = V.edit, p = PROJECTS[pid];
      if (p && canEditProj(p)) { fields.done = projAllDone({ ...p, ...fields }) ? (p.done || Date.now()) : null; saveProj(pid, fields); } }
    else { const pid = projId(), p = { ...fields, by: me, at: Date.now(), done: null, contrib: {} };
      PROJECTS[pid] = p; window.RP_SYNC?.saveProject?.(pid, p);
      projNews(pid, 'new', `${PLAYER_NAME[me] || 'Un joueur'} lance un projet pour l'Iloh : « ${title} ».`); }
    projReset(); projRefresh();
  }
});
document.addEventListener('change', e => { const w = e.target.closest?.('[data-proj-who-add]'); if (!w || !w.value) return; const x = projView.steps[+w.dataset.projWhoAdd], v = w.value;
  projRedraw(() => { x.who ||= []; if (!x.who.includes(v)) x.who.push(v); }); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return;
  if (e.target.id === 'proj-act') { e.preventDefault(); projAddAct(); }
  if (e.target.classList?.contains('proj-step-act')) { e.preventDefault(); projAddStepAct(+e.target.dataset.pstep); } });

// ---------- Boîte aux lettres et tableau de l'iloh, tenus par Javkhaanhun ----------
// mailbox/{id} = { from (joueur), kind: 'public' | 'horn', text, name, anon, mode: 'ecrit' | 'oral', to (personnage, corne), at,
//   status: 'new' | 'posted' | 'forwarded' | 'archived' } — privé : lu par le joueur de Javkhaanhun et par son auteur.
// shared/board = { notes: { id: { text, sign, at } }, discordMsg } — le tableau public, rempli par le joueur de Javkhaanhun.
const POSTMASTER = 'javkhaanhun';
const MAIL = {}, BOARD = { notes: {} };   // remplis par sync.js
const mailView = { open: false, kind: 'public', mode: 'ecrit', anon: false, to: '', edit: null, noteEdit: null, newNote: false, del: null, tab: 'tableau', noteDel: null, clear: null, hornArch: false };
const isPostmaster = () => playerOf(POSTMASTER) === me;
const mailId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const boardNotes = () => Object.entries(BOARD.notes || {}).filter(([, n]) => n?.text && !n.archivedAt).sort((a, b) => b[1].at - a[1].at);
// Archives de Javkhaanhun : annonces retirées du tableau (gardées, sans être affichées ni sur Discord) et messages déjà traités.
const archivedNotes = () => Object.entries(BOARD.notes || {}).filter(([, n]) => n?.text && n.archivedAt).sort((a, b) => b[1].archivedAt - a[1].archivedAt);
const doneMails = () => mailList().filter(([, m]) => m.status !== 'new');
const mailList = () => Object.entries(MAIL).sort((a, b) => b[1].at - a[1].at);
const mailNew = () => mailList().filter(([, m]) => m.status === 'new').length;
const MAIL_STATUS = { new: 'En attente', posted: 'Affiché sur le tableau', forwarded: 'Transmis à la corne', archived: 'Classé' };
const noteTilt = id => 't' + (1 + [...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3);
const mailAt = t => fmtDay(new Date(t));
const noteHtml = ([id, n]) => `<article class="note ${noteTilt(id)}" id="note-${id}"><p class="note-text">${esc(n.text)}</p>
    <p class="note-sign">— ${esc(n.sign || 'Anonyme')}, ${mailAt(n.at)}</p>
    ${isPostmaster() ? `<div class="note-tools">${noteDelHtml(id) || `<button type="button" class="link" data-note-edit="${id}">Modifier</button><button type="button" class="link" data-note-arch="${id}">Archiver</button><button type="button" class="link" data-note-del="${id}">Supprimer</button>`}</div>` : ''}</article>`;
const noteDelHtml = id => mailView.noteDel === id ? `<button type="button" class="link danger" data-note-del-ok="${id}">Supprimer pour de bon</button><button type="button" class="link" data-note-del-no>Non</button>` : '';
const archNoteHtml = ([id, n]) => `<div class="mail-item arch-note" id="arch-${id}"><p class="mail-text">${esc(n.text)}</p>
    <p class="mail-meta">— ${esc(n.sign || 'Anonyme')} · affichée le ${mailAt(n.at)} · archivée le ${mailAt(n.archivedAt)}</p>
    <div class="mail-actions">${noteDelHtml(id) || `<button type="button" class="link small" data-note-back="${id}">${icon('pin')}Remettre au tableau</button><button type="button" class="link small" data-note-del="${id}">Supprimer</button>`}</div></div>`;
const clearHtml = (kind, label, n) => n ? `<p class="arch-clear">${mailView.clear === kind
    ? `<span>Supprimer pour de bon ${n > 1 ? `ces ${n} éléments` : 'cet élément'} ?</span> <button type="button" class="link small danger" data-arch-clear-ok="${kind}">Oui, tout supprimer</button> <button type="button" class="link small" data-arch-clear-no>Non</button>`
    : `<button type="button" class="link small" data-arch-clear="${kind}">${label}</button>`}</p>` : '';
const archivesHtml = () => { const A = archivedNotes(), M = doneMails();
  return `<h2>${icon('pin')}Annonces archivées${A.length ? ` (${A.length})` : ''}</h2>
    <p class="reserved">Retirées du tableau (et de Discord), elles restent ici. « Remettre au tableau » la réaffiche à sa date d'origine.</p>
    ${A.length ? `<div class="mail-list">${A.map(archNoteHtml).join('')}</div>${clearHtml('notes', 'Vider les annonces archivées', A.length)}` : '<p class="reserved">Aucune annonce archivée.</p>'}
    <h2>${icon('mailbox')}Messages traités${M.length ? ` (${M.length})` : ''}</h2>
    <p class="reserved">Les messages de la boîte déjà affichés, transmis à la corne ou classés.</p>
    ${M.length ? `<div class="mail-list">${M.map(mailItemHtml).join('')}</div>${clearHtml('mails', 'Vider les messages traités', M.length)}` : '<p class="reserved">Aucun message traité.</p>'}`; };
const noteEditorHtml = (key, text, sign, label) => `<div class="mail-edit" data-note-form="${key}">
    <textarea data-note-text maxlength="1500" aria-label="Texte de la note">${esc(text)}</textarea>
    <input type="text" data-note-sign maxlength="60" placeholder="Signature (ou « Anonyme »)" value="${esc(sign)}" aria-label="Signature">
    <div class="mail-actions"><button type="button" class="btn" data-note-save="${key}">${label}</button><button type="button" class="link small" data-note-cancel>Annuler</button></div></div>`;
const homeMailHtml = () => { const n = boardNotes().length, nw = isPostmaster() ? mailNew() : 0;
  return `<button type="button" class="home-mail" data-go="tableau"><span class="mail-ico">${icon('mailbox')}</span>
    <span><b>Boîte aux lettres de Javkhaanhun</b><small>Déposer un message · Tableau de l'iloh${n ? ` (${n} note${n > 1 ? 's' : ''})` : ''}</small></span>
    ${nw ? `<span class="mail-badge" aria-label="${nw} nouveau(x) message(s)">${nw}</span>` : ''}</button>`; };
const mailFormHtml = () => { const v = mailView, mine = C.filter(c => c.player === me);
  return `<details class="ev-new mail-new"${v.open ? ' open' : ''}><summary>${icon('mailbox')}Déposer un message dans la boîte aux lettres</summary>
    <div class="ev-form mail-form">
      <fieldset><legend>Pour qui ?</legend>
        <label><input type="radio" name="mail-kind" value="public" ${v.kind === 'public' ? 'checked' : ''}> Le panneau d'affichage (public)</label>
        <label><input type="radio" name="mail-kind" value="horn" ${v.kind === 'horn' ? 'checked' : ''}> La corne de quelqu'un (privé)</label></fieldset>
      ${v.kind === 'horn' ? `<select id="mail-to" aria-label="Destinataire"><option value="">À la corne de…</option>${[...C].sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(c => `<option value="${c.id}"${mailView.to === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : ''}
      <textarea id="mail-text" maxlength="1500" placeholder="${v.kind === 'horn' ? 'Le message à transmettre' : 'L\'annonce à afficher'}"></textarea>
      <input type="text" id="mail-name" maxlength="60" data-list="mail-names" placeholder="Ton nom">
      <datalist id="mail-names">${mine.map(c => `<option value="${esc(c.name)}">`).join('')}</datalist>
      ${v.kind === 'public' ? `<label class="check-inline"><input type="checkbox" id="mail-anon"${v.anon ? ' checked' : ''}> Volonté d'anonymat sur l'annonce</label>` : ''}
      <fieldset><legend>Comment Javkhaanhun l'a-t-elle reçu ?</legend>
        <label><input type="radio" name="mail-mode" value="ecrit" ${v.mode === 'ecrit' ? 'checked' : ''}> À l'écrit (un mot dans la boîte)</label>
        <label><input type="radio" name="mail-mode" value="oral" ${v.mode === 'oral' ? 'checked' : ''}> À l'oral (de vive voix)</label></fieldset>
      <p class="proj-err reserved" id="mail-err" hidden></p>
      <div class="mail-actions"><button type="button" class="btn" id="mail-send">Déposer</button></div>
      <p class="reserved">Javkhaanhun lit chaque message${v.kind === 'public' ? ' et sait toujours qui l\'a déposé, même anonyme' : ' et le transmet elle-même à la corne'}.</p>
    </div></details>`; };
const mailTags = m => `<div class="mail-tags"><span class="on">${m.kind === 'horn' ? `${icon('horn')}Corne de ${esc(isChar(m.to) ? nameOf(m.to) : '?')}` : `${icon('pin')}Panneau`}</span>
    <span>${m.mode === 'oral' ? 'À l\'oral' : 'À l\'écrit'}</span>${m.anon ? '<span>Anonymat demandé</span>' : ''}<span>${MAIL_STATUS[m.status] || ''}</span></div>`;
const mailItemHtml = ([id, m]) => { const pm = isPostmaster(), ed = mailView.edit === id;
  return `<div class="mail-item${m.status === 'new' ? ' new' : ''}" id="mail-${id}">${mailTags(m)}
    <p class="mail-text">${esc(m.text)}</p>
    <p class="mail-meta">${esc(m.name || '?')}${pm ? ` · ${esc(PLAYER_NAME[m.from] || '?')}` : ''} · ${mailAt(m.at)}</p>
    ${pm && ed ? (m.kind === 'horn' ? `<div class="mail-edit" data-horn-form="${id}"><textarea data-horn-text maxlength="1500" aria-label="Message transmis">${esc(m.text)}</textarea>
        <div class="mail-actions"><button type="button" class="btn" data-horn-send="${id}">${icon('horn')}Envoyer à la corne de ${esc(nameOf(m.to))}</button><button type="button" class="link small" data-note-cancel>Annuler</button></div></div>`
      : noteEditorHtml('mail:' + id, m.text, m.anon ? 'Anonyme' : (m.name || ''), 'Épingler au tableau')) : ''}
    ${pm && !ed ? `<div class="mail-actions">${m.status !== 'posted' && m.status !== 'forwarded' ? `<button type="button" class="btn" data-mail-edit="${id}">${m.kind === 'horn' ? 'Transmettre à la corne' : 'Préparer la note'}</button>` : ''}
      ${m.status !== 'archived' ? `<button type="button" class="link small" data-mail-arch="${id}">Classer</button>` : ''}
      ${mailView.del === id ? `<button type="button" class="link small danger" data-mail-del-ok="${id}">Supprimer pour de bon</button><button type="button" class="link small" data-mail-del-no>Non</button>` : `<button type="button" class="link small" data-mail-del="${id}">Supprimer</button>`}</div>` : ''}
    ${!pm && m.status === 'new' ? `<div class="mail-actions"><button type="button" class="link small" data-mail-del-ok="${id}">Reprendre ce message</button></div>` : ''}</div>`; };
// Listes du tableau à plier ou déplier : le choix est gardé sur cet appareil (FOLDED).
const mailFoldHtml = (k, ic, title, n, body) => `<details class="mail-fold" data-mail-fold="${k}"${isFolded('tableau', k) ? '' : ' open'}><summary><h2>${icon(ic)}${title}${n ? ` (${n})` : ''}</h2></summary>${body}</details>`;
// Messages reçus à la corne : des nouvelles (« horn: »), dont seul « lu » peut changer. Les archives sont donc notées à part,
// sans aucun texte (tout le monde peut lire shared) : shared/cornes = { joueur: { clé de la nouvelle: date d'archivage } }.
const CORNES = {};
const hornArchAt = n => CORNES[me]?.[n.key] || 0;
const setHornArch = (key, at) => { const L = CORNES[me] ||= {}; if (at) L[key] = at; else delete L[key]; window.RP_SYNC?.setHornArchived?.(key, at); };
const hornItemHtml = n => { const at = hornArchAt(n), k = esc(n.key);
  return `<div class="mail-item"><p class="mail-text">${esc(n.text)}</p><p class="mail-meta">${[n.at ? mailAt(n.at) : '', at ? `archivé le ${mailAt(at)}` : ''].filter(Boolean).join(' · ')}</p>
    <div class="mail-actions">${mailView.del === n.key ? `<button type="button" class="link small danger" data-horn-del-ok="${k}">Effacer ce message</button><button type="button" class="link small" data-mail-del-no>Non</button>`
      : `<button type="button" class="link small" ${at ? `data-horn-back="${k}">Remettre dans les messages reçus` : `data-horn-arch="${k}">Archiver`}</button><button type="button" class="link small" data-mail-del="${k}">Effacer</button>`}</div></div>`; };
const hornsHtml = () => { const all = NEWS.filter(n => n.key?.startsWith('horn:')); if (!all.length) return '';
  const L = all.filter(n => !hornArchAt(n)), A = all.filter(hornArchAt).sort((a, b) => hornArchAt(b) - hornArchAt(a));
  return mailFoldHtml('corne', 'horn', 'Messages reçus à la corne', L.length,
    `${L.length ? `<div class="mail-list horn-list">${L.map(hornItemHtml).join('')}</div>` : '<p class="reserved">Aucun message à la corne, à part ceux que tu as archivés.</p>'}
    ${A.length ? `<details class="horn-arch"${mailView.hornArch ? ' open' : ''}><summary>Messages archivés (${A.length})</summary><div class="mail-list">${A.map(hornItemHtml).join('')}</div></details>` : ''}`); };
function renderBoard() {
  root.className = 't-khurdan';
  const pm = isPostmaster(), notes = boardNotes(), mails = mailList();
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button></p>
    <header><p class="kicker">${APP_NAME} · tenu par Javkhaanhun</p><h1>Le tableau de l'iloh</h1></header>
    ${pm ? `<div class="tabs" role="tablist"><button type="button" role="tab" data-board-tab="tableau" aria-selected="${mailView.tab !== 'archives'}">Tableau et boîte</button>
      <button type="button" role="tab" data-board-tab="archives" aria-selected="${mailView.tab === 'archives'}">Archives${archivedNotes().length + doneMails().length ? ` <span class="badge">${archivedNotes().length + doneMails().length}</span>` : ''}</button></div>` : ''}
    ${pm && mailView.tab === 'archives' ? `<section>${archivesHtml()}</section>` : `<section>
      <div class="board"><p class="board-h">Annonces de l'iloh</p>
        ${notes.length ? `<div class="board-notes">${notes.map(([id, n]) => mailView.noteEdit === id ? `<article class="note t3">${noteEditorHtml('note:' + id, n.text, n.sign, 'Enregistrer')}</article>` : noteHtml([id, n])).join('')}</div>` : '<p class="board-empty">Aucune annonce pour le moment.</p>'}
      </div>
      ${pm ? (mailView.newNote ? noteEditorHtml('new', '', 'Javkhaanhun', 'Épingler au tableau') : `<p><button type="button" class="link" id="note-new">${icon('pin')}Écrire une note sur le tableau</button></p>`) : ''}
      ${mailFormHtml()}
      ${hornsHtml()}
      ${pm ? `<h2>${icon('mailbox')}Boîte aux lettres${mailNew() ? ` (${mailNew()} nouveau${mailNew() > 1 ? 'x' : ''})` : ''}</h2>
        ${mailNew() ? `<div class="mail-list">${mails.filter(([, m]) => m.status === 'new').map(mailItemHtml).join('')}</div>` : '<p class="reserved">Aucun nouveau message.</p>'}
        ${doneMails().length ? `<p><button type="button" class="link" data-board-tab="archives">Messages traités et annonces archivées : voir les archives</button></p>` : ''}`
      : mails.length ? mailFoldHtml('deposes', 'mailbox', 'Tes messages déposés', mails.length, `<div class="mail-list">${mails.map(mailItemHtml).join('')}</div>`) : ''}
    </section>`}`;
}
const boardRefresh = () => { if (current !== 'tableau' && current !== 'home') return; const y = window.scrollY, h = fullH();
  if (current === 'tableau') renderBoard(); else renderHome(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
// Le tableau sur Discord : un seul message, mis à jour à chaque changement (par le joueur de Javkhaanhun).
let boardTimer = 0;
const boardToDiscord = () => { if (!isPostmaster()) return; clearTimeout(boardTimer); boardTimer = setTimeout(() => window.RP_DISCORD?.postBoard?.(boardNotes()), 1500); };
const saveNote = (id, n) => { if (n) BOARD.notes[id] = n; else delete BOARD.notes[id]; window.RP_SYNC?.saveBoardNote?.(id, n); boardToDiscord(); };
const noteNews = (id, text) => PLAYERS.filter(p => p.id !== me).forEach(p => window.RP_SYNC?.newsOnce?.('board:' + id + ':' + p.id,
  { to: p.id, text: `Nouvelle annonce sur le tableau de l'iloh : « ${text.replace(/\s+/g, ' ').slice(0, 80)}${text.length > 80 ? '…' : ''} »`, charId: null }));
document.addEventListener('toggle', e => { const d = e.target; if (d.classList?.contains('mail-new')) mailView.open = d.open;
  if (d.classList?.contains('horn-arch')) mailView.hornArch = d.open;
  if (d.dataset?.mailFold) setFolded('tableau', d.dataset.mailFold, !d.open); }, true);
document.addEventListener('change', e => { const t = e.target;
  if (t.id === 'mail-anon') mailView.anon = t.checked;
  if (t.id === 'mail-to') mailView.to = t.value;
  if (t.name === 'mail-kind' || t.name === 'mail-mode') { const keep = ['mail-text', 'mail-name'].map(k => document.getElementById(k)?.value || '');
    mailView[t.name === 'mail-kind' ? 'kind' : 'mode'] = t.value; boardRefresh();
    ['mail-text', 'mail-name'].forEach((k, i) => { const el = document.getElementById(k); if (el) el.value = keep.at(i); }); } });
document.addEventListener('click', e => { const t = e.target;
  if (t.closest('#mail-send')) {
    const v = mailView, text = document.getElementById('mail-text').value.trim(), name = document.getElementById('mail-name').value.trim(), to = document.getElementById('mail-to')?.value || null;
    const err = document.getElementById('mail-err');
    const pb = !text ? 'Écris ton message.' : !name ? 'Indique ton nom.' : v.kind === 'horn' && !isChar(to) ? 'Choisis à la corne de qui.' : '';
    if (pb) { err.hidden = false; err.textContent = pb; return; }
    const id = mailId(), m = { from: me, kind: v.kind, text, name, anon: v.kind === 'public' && !!document.getElementById('mail-anon')?.checked, mode: v.mode, to: v.kind === 'horn' ? to : null, at: Date.now(), status: 'new' };
    MAIL[id] = m; window.RP_SYNC?.saveMail?.(id, m);
    const pmP = playerOf(POSTMASTER); if (pmP && pmP !== me) window.RP_SYNC?.newsOnce?.('mail:' + id, { to: pmP, text: `Nouveau message dans la boîte aux lettres (${v.kind === 'horn' ? 'corne de ' + nameOf(to) : 'panneau'}).`, charId: null });
    Object.assign(mailView, { open: false, anon: false, to: '' }); return boardRefresh();
  }
  if (t.closest('#note-new')) { mailView.newNote = true; return boardRefresh(); }
  const ed = t.closest('[data-mail-edit]'); if (ed) { mailView.edit = ed.dataset.mailEdit; boardRefresh(); return document.querySelector(`#mail-${ed.dataset.mailEdit} textarea`)?.focus(); }
  const ne = t.closest('[data-note-edit]'); if (ne) { mailView.noteEdit = ne.dataset.noteEdit; return boardRefresh(); }
  if (t.closest('[data-note-cancel]')) { Object.assign(mailView, { edit: null, noteEdit: null, newNote: false }); return boardRefresh(); }
  const sv = t.closest('[data-note-save]'); if (sv && isPostmaster()) {
    const f = sv.closest('[data-note-form]'), text = f.querySelector('[data-note-text]').value.replace(/\s+$/, ''), sign = f.querySelector('[data-note-sign]').value.trim() || 'Anonyme';
    if (!text.trim()) return f.querySelector('[data-note-text]').focus();
    const key = sv.dataset.noteSave;
    if (key.startsWith('note:')) { const id = key.slice(5); saveNote(id, { ...BOARD.notes[id], text, sign }); }
    else { const id = mailId(); saveNote(id, { text, sign, at: Date.now() }); noteNews(id, text);
      if (key.startsWith('mail:')) { const mid = key.slice(5); MAIL[mid].status = 'posted'; window.RP_SYNC?.updateMail?.(mid, { status: 'posted' }); } }
    Object.assign(mailView, { edit: null, noteEdit: null, newNote: false }); return boardRefresh();
  }
  const bt = t.closest('[data-board-tab]'); if (bt) { Object.assign(mailView, { tab: bt.dataset.boardTab, noteDel: null, clear: null, del: null, edit: null }); boardRefresh(); return window.scrollTo({ top: 0 }); }
  const nd = t.closest('[data-note-del]'); if (nd && isPostmaster()) { mailView.noteDel = nd.dataset.noteDel; return boardRefresh(); }
  if (t.closest('[data-note-del-no]')) { mailView.noteDel = null; return boardRefresh(); }
  const nk = t.closest('[data-note-del-ok]'); if (nk && isPostmaster()) { saveNote(nk.dataset.noteDelOk, null); mailView.noteDel = null; return boardRefresh(); }
  const na = t.closest('[data-note-arch]'); if (na && isPostmaster()) { const id = na.dataset.noteArch; BOARD.notes[id].archivedAt = Date.now();
    window.RP_SYNC?.setNoteArchived?.(id, BOARD.notes[id].archivedAt); boardToDiscord(); return boardRefresh(); }
  const nb = t.closest('[data-note-back]'); if (nb && isPostmaster()) { const id = nb.dataset.noteBack; delete BOARD.notes[id].archivedAt;
    window.RP_SYNC?.setNoteArchived?.(id, null); boardToDiscord(); return boardRefresh(); }
  const cl = t.closest('[data-arch-clear]'); if (cl) { mailView.clear = cl.dataset.archClear; return boardRefresh(); }
  if (t.closest('[data-arch-clear-no]')) { mailView.clear = null; return boardRefresh(); }
  const ck = t.closest('[data-arch-clear-ok]'); if (ck && isPostmaster()) {
    if (ck.dataset.archClearOk === 'notes') archivedNotes().forEach(([id]) => saveNote(id, null));
    else doneMails().forEach(([id]) => { delete MAIL[id]; window.RP_SYNC?.deleteMail?.(id); });
    mailView.clear = null; return boardRefresh(); }
  const hd = t.closest('[data-horn-del-ok]'); if (hd) { const k = hd.dataset.hornDelOk; dropNews([k]); if (CORNES[me]?.[k]) setHornArch(k, null); mailView.del = null; return boardRefresh(); }
  const ha = t.closest('[data-horn-arch]'); if (ha) { setHornArch(ha.dataset.hornArch, Date.now()); return boardRefresh(); }
  const hb = t.closest('[data-horn-back]'); if (hb) { setHornArch(hb.dataset.hornBack, null); return boardRefresh(); }
  const hs = t.closest('[data-horn-send]'); if (hs && isPostmaster()) {
    const id = hs.dataset.hornSend, m = MAIL[id], text = hs.closest('[data-horn-form]').querySelector('[data-horn-text]').value.replace(/\s+$/, '');
    if (!text.trim()) return; const tp = playerOf(m.to);
    if (tp && tp !== me) window.RP_SYNC?.newsOnce?.('horn:' + id, { to: tp, text: `Message à la corne de ${nameOf(m.to)} : « ${text} »`, charId: m.to });
    m.status = 'forwarded'; window.RP_SYNC?.updateMail?.(id, { status: 'forwarded' }); mailView.edit = null; return boardRefresh();
  }
  const ar = t.closest('[data-mail-arch]'); if (ar && isPostmaster()) { MAIL[ar.dataset.mailArch].status = 'archived'; window.RP_SYNC?.updateMail?.(ar.dataset.mailArch, { status: 'archived' }); return boardRefresh(); }
  const dl = t.closest('[data-mail-del]'); if (dl) { mailView.del = dl.dataset.mailDel; return boardRefresh(); }
  if (t.closest('[data-mail-del-no]')) { mailView.del = null; return boardRefresh(); }
  const dk = t.closest('[data-mail-del-ok]'); if (dk) { const id = dk.dataset.mailDelOk; delete MAIL[id]; window.RP_SYNC?.deleteMail?.(id); dropNews(['mail:' + id]); mailView.del = null; return boardRefresh(); }
});

const MS_NEWS = {
  'Rencontre':   (a, b) => `${a} et ${b} se sont rencontrés !`,
  'Fiançailles': (a, b) => `${a} et ${b} sont fiancés !`,
  'Mariage':     (a, b) => `${a} et ${b} se sont mariés !`,
  'Grossesse':   (a, b) => `${a} et ${b} attendent un enfant !`,
  'Naissance':   (a, b) => `Une naissance chez ${a} et ${b} !`,
  'Séparation':  (a, b) => `${a} et ${b} se sont séparés…`,
};
// Toutes les nouvelles ne partent qu'une fois validée la fiche qui les a déclenchées.
const newsReady = n => !n.src || !!state[n.src]?.done;
// Rappel de la veille d'un événement supprimé depuis : plus affiché (seul son destinataire pourrait l'effacer de la base).
const staleRappel = n => { const m = /^event:(.+):rappel:/.exec(n.key || ''); return !!m && !GROUP_EVENTS[m[1]]; };
const myNews = () => NEWS.filter(n => n.to === me && newsReady(n) && !staleRappel(n));
// Nouvelles reçues pendant la journée RP en cours (elle commence à 5 h), lues ou non : historique du jour.
const newsOfToday = () => myNews().filter(n => n.at && sameDay(new Date(n.at - 5 * 3600e3), rpDay)).sort((a, b) => b.at - a.at);
const newsHour = n => new Date(n.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const isMirror = id => !!C.find(c => c.id === id)?.mirror;
const canEdit = id => C.find(c => c.id === id)?.player === me && !isMirror(id);
const shown = c => (filter === 'all' || c.player === filter) && (groupFilter === 'all' || c.groups.includes(groupFilter));
const root = document.documentElement;
// ---------- Boutons flèches : remonter tout en haut, descendre tout en bas (au-dessus du menu sur téléphone) ----------
const initScrollBtns = () => {
  if (document.querySelector('.scroll-btns')) return;
  const box = document.createElement('div'); box.className = 'scroll-btns';
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  box.innerHTML = `<button type="button" id="scroll-top" title="Tout en haut" aria-label="Remonter tout en haut">${arrow('M12 19V5M5 12l7-7 7 7')}</button>
    <button type="button" id="scroll-bottom" title="Tout en bas" aria-label="Descendre tout en bas">${arrow('M12 5v14M5 12l7 7 7-7')}</button>`;
  document.body.appendChild(box);
  const up = box.querySelector('#scroll-top'), down = box.querySelector('#scroll-bottom');
  const fast = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: fast }));
  down.addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: fast }));
  let t = 0;
  const update = () => { cancelAnimationFrame(t); t = requestAnimationFrame(() => {
    const nav = document.querySelector('.nav'), r = nav?.getBoundingClientRect();
    const atBottom = r && r.height && r.bottom >= innerHeight - 2 && r.width >= innerWidth * .9;   // menu en bas (téléphone)
    box.style.setProperty('--fab-bottom', `${(atBottom ? r.height : 0) + 12}px`);
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    up.hidden = y < 300; down.hidden = max - y < 300;
  }); };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update);
  new MutationObserver(update).observe(document.body, { childList: true, subtree: true });
  update();
};
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', initScrollBtns) : initScrollBtns();
const esc = s => s.replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const vars = t => `--c-bg:${t.bg};--c-gold:${t.gold};--c-text:${t.text};--c-dim:${t.dim};--c-rule:${t.rule};--c-display:${t.display}`;
// La journée RP bascule à 5 h : avant 5 h, on est encore « hier ».
const rpDay = new Date(Date.now() - 5 * 3600e3);
const today = rpDay.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' });
const dayKey = `${rpDay.getFullYear()}-${rpDay.getMonth() + 1}-${rpDay.getDate()}`;

// Calendrier éorzéen : une lune par mois réel, en alternance astrale / ombrale.
const moonIndex = rpDay.getMonth() + 1;                 // 1 à 12
const moonNum = Math.ceil(moonIndex / 2);
const moonKind = moonIndex % 2 ? 'astrale' : 'ombrale';
const ord = (n, fem) => n === 1 ? (fem ? '1re' : '1er') : n + 'e';
const eorzeaDate = `${ord(rpDay.getDate())} soleil de la ${ord(moonNum, true)} lune ${moonKind}`;
// Lunes khurdanes, une par mois réel.
// Silhouettes pleines dans l'esprit des icônes des fiches (couleur d'accent, détails évidés).
const MOON_ICONS = {
 "brebis": "<circle cx=\"8.6\" cy=\"12.2\" r=\"3.4\"/><circle cx=\"12\" cy=\"10.4\" r=\"3.6\"/><circle cx=\"15\" cy=\"12.6\" r=\"3.2\"/><circle cx=\"11.2\" cy=\"14.2\" r=\"3.2\"/><ellipse cx=\"18.6\" cy=\"10.6\" rx=\"2.4\" ry=\"2.9\" transform=\"rotate(25 18.6 10.6)\"/><path d=\"M16.9 9.2l-1.7-1.4 2.2-.3z\"/><path d=\"M8 15.5h1.6v5H8zM14 15.5h1.6v5H14z\"/><circle cx=\"19.2\" cy=\"10\" r=\".55\" style=\"fill:var(--bg)\"/>",
 "louve": "<path d=\"M4.5 21 6.3 13.4 5.2 5l3.6 3.6L10.6 3.6l1.8 5.6 6.4 2.6 2.7 1.4-1.2 1.8-5.8.8-1.6 2.2.4 3z\"/><circle cx=\"13.3\" cy=\"10.6\" r=\".7\" style=\"fill:var(--bg)\"/><path d=\"M7.6 14.2c1 .9 2 1.3 3.2 1.4M7.3 17c1.1.8 2.2 1.1 3.4 1.1\" fill=\"none\" style=\"stroke:var(--bg)\" stroke-width=\".8\" stroke-linecap=\"round\"/>",
 "irbis": "<ellipse cx=\"11\" cy=\"12.6\" rx=\"6.2\" ry=\"3.2\"/><circle cx=\"18.2\" cy=\"10.4\" r=\"2.7\"/><path d=\"M16.6 8.3l.4-1.9 1.4 1.2zM19 8l1.2-1.4.3 1.9z\"/><path d=\"M6.6 14h1.8v5.6H6.6zM13.6 14h1.8v5.6h-1.8z\"/><path d=\"M5.2 12.6C2 13.5 1.4 17 3.4 19.2c1.6 1.7 4 1.4 4.6.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"19.2\" cy=\"10\" r=\".55\" style=\"fill:var(--bg)\"/><g style=\"fill:var(--bg)\"><circle cx=\"9\" cy=\"11.6\" r=\".75\"/><circle cx=\"11.6\" cy=\"13.2\" r=\".75\"/><circle cx=\"13.6\" cy=\"11.4\" r=\".75\"/><circle cx=\"7.4\" cy=\"13.4\" r=\".6\"/></g>",
 "aigle": "<circle cx=\"12\" cy=\"5.4\" r=\"2\"/><path d=\"M13.7 5l1.7.7-1.5.9z\"/><path d=\"M10.2 7.4h3.6l.6 7.2L12 16.4l-2.4-1.8z\"/><path d=\"M10.4 8.4C7.6 6.6 4.4 6.2 1.2 7.4l1.4 1.2-1 1 1.8.6-.8 1.2 2.2.2-.4 1.2c2.2-.6 4.2-1.2 6 -1zM13.6 8.4c2.8-1.8 6-2.2 9.2-1l-1.4 1.2 1 1-1.8.6.8 1.2-2.2.2.4 1.2c-2.2-.6-4.2-1.2-6-1z\"/><path d=\"M10 15l-1.2 4.4 3.2-1 3.2 1L14 15z\"/><circle cx=\"12.6\" cy=\"5\" r=\".5\" style=\"fill:var(--bg)\"/>",
 "jument": "<path d=\"M8.2 21.6c-.2-3.6.6-6.4 2-8.6l-4.4.5C4.3 13.6 3.2 12.8 3.3 11.5c0-.8.5-1.4 1.1-1.8l5.9-4.6.5-2.6 2.1 1.9c3.9.3 6.9 3.6 6.9 8.4 0 3.4-.9 6.3-1.6 8.8Z\"/><circle cx=\"10.4\" cy=\"8.6\" r=\".9\" style=\"fill:var(--bg)\"/><path d=\"M13.6 4.6c2 .6 3.6 2.4 4.2 4.8M15 4.2c2.4.9 3.9 3.1 4.2 5.6\" fill=\"none\" style=\"stroke:var(--bg)\" stroke-width=\".8\" stroke-linecap=\"round\"/>",
 "luciole": "<circle cx=\"12\" cy=\"5.4\" r=\"1.7\"/><path d=\"M11.2 4 9.4 1.6M12.8 4l1.8-2.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" stroke-linecap=\"round\"/><ellipse cx=\"12\" cy=\"10.4\" rx=\"2.4\" ry=\"3.4\"/><ellipse cx=\"7.6\" cy=\"10.4\" rx=\"3.6\" ry=\"1.7\" transform=\"rotate(-25 7.6 10.4)\"/><ellipse cx=\"16.4\" cy=\"10.4\" rx=\"3.6\" ry=\"1.7\" transform=\"rotate(25 16.4 10.4)\"/><circle cx=\"12\" cy=\"16.6\" r=\"2.7\"/><path d=\"M12 20.6v1.8M8.4 19.4l-1.2 1.2M15.6 19.4l1.2 1.2M7.6 16.6H6M16.4 16.6H18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M12 7.6v5.6\" fill=\"none\" style=\"stroke:var(--bg)\" stroke-width=\".7\"/>",
 "abeille": "<ellipse cx=\"9.4\" cy=\"7.4\" rx=\"3\" ry=\"4\" transform=\"rotate(-20 9.4 7.4)\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\"/><ellipse cx=\"13.6\" cy=\"7\" rx=\"2.6\" ry=\"3.6\" transform=\"rotate(20 13.6 7)\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\"/><ellipse cx=\"11.6\" cy=\"14.4\" rx=\"6.4\" ry=\"4\"/><circle cx=\"18.6\" cy=\"13.8\" r=\"2.4\"/><path d=\"M4.6 14.4 2.4 15l2.4.8z\"/><g fill=\"none\" style=\"stroke:var(--bg)\" stroke-width=\"1.3\"><path d=\"M9 10.6v7.6M12.4 10.4v8M15.4 11v6.8\"/></g><circle cx=\"19.4\" cy=\"13.2\" r=\".55\" style=\"fill:var(--bg)\"/>",
 "loutre": "<circle cx=\"18\" cy=\"9.4\" r=\"2.8\"/><circle cx=\"16.4\" cy=\"7\" r=\".9\"/><path d=\"M17.2 11C14 12.6 8.4 13.4 4.2 14.6L1.8 16.4c4.2.7 8.4.6 12.4-.4 2.6-.6 4.4-2.2 5.4-4.4z\"/><circle cx=\"19.2\" cy=\"8.8\" r=\".55\" style=\"fill:var(--bg)\"/><path d=\"M20.4 10.2l2-.4M20.4 10.8l2 .4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M2.5 19.4c1.5-.9 3-.9 4.5 0s3 .9 4.5 0 3-.9 4.5 0 3 .9 4.5 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.1\" stroke-linecap=\"round\"/>",
 "ours": "<path d=\"M3 18.6V13c0-2.5 2-4 5-4 2-.8 5-1 7-.4l2.2-1.4c.8-.6 2.2-.4 2.8.4l1.6 2c.4.6 0 1.2-.6 1.2l-1.4.2c-.2 1.4-.8 2.6-1.6 3.4v4.2h-2.2v-3.2c-2.2.4-4.8.4-6.8 0v3.2H6.8v-3.6c-.8.2-1.4.6-1.6 1.2v2.4z\"/><circle cx=\"17.4\" cy=\"6.8\" r=\"1.2\"/><circle cx=\"19\" cy=\"8.7\" r=\".55\" style=\"fill:var(--bg)\"/>",
 "ecureuil": "<path d=\"M9.6 20.4C3.6 19.6 1.6 13.8 3.4 9.4 5.2 5 10.2 4.4 11.8 7.6 9.2 7.2 7.2 9.2 7.8 12.2c.6 2.6 2.8 3.8 2.4 7z\"/><path d=\"M10.4 20.4c-.4-4 1-7.2 3.4-8.2-.6-1.6 0-3.6 2-4.2l.4-1.8 1.2 1.6c1.8.6 2.8 2 2.4 3.2l-1.6.4c.6 1.6.2 3.6-1 5 .8 1 1.6 2.2 1.4 4z\"/><circle cx=\"17.4\" cy=\"9.6\" r=\".55\" style=\"fill:var(--bg)\"/><path d=\"M6 9.6c.6-1.4 2-2.4 3.4-2.4M5 13c-.2-1 0-2 .4-2.8\" fill=\"none\" style=\"stroke:var(--bg)\" stroke-width=\".7\" stroke-linecap=\"round\"/>",
 "mesange": "<circle cx=\"11\" cy=\"12.4\" r=\"5.2\"/><circle cx=\"15.4\" cy=\"8.6\" r=\"3.2\"/><path d=\"M18.3 8.2l2.4.5-2.4.9z\"/><path d=\"M6.8 14.2 2 17.6l1 1.1 5.2-2.4z\"/><ellipse cx=\"15.6\" cy=\"9.6\" rx=\"1.6\" ry=\"1.1\" style=\"fill:var(--bg)\"/><circle cx=\"16.4\" cy=\"7.8\" r=\".5\" style=\"fill:var(--bg)\"/><path d=\"M3 20.4h18M10 17.4l-.6 3M12.6 17.4l.4 3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" stroke-linecap=\"round\"/>",
 "chouette": "<path d=\"M6 7 7.8 3.4l2.2 2.6c1.3-.3 2.7-.3 4 0l2.2-2.6L18 7c1.5 2 1.6 5 1 7-.6 4-3.5 7-7 7s-6.4-3-7-7c-.6-2-.5-5 1-7z\"/><circle cx=\"9.4\" cy=\"10.4\" r=\"2.3\" style=\"fill:var(--bg)\"/><circle cx=\"14.6\" cy=\"10.4\" r=\"2.3\" style=\"fill:var(--bg)\"/><circle cx=\"9.4\" cy=\"10.4\" r=\"1\"/><circle cx=\"14.6\" cy=\"10.4\" r=\"1\"/><path d=\"M11.2 12.2h1.6L12 14z\" style=\"fill:var(--bg)\"/><path d=\"M9.6 16.4l1 .8 1-.8M12.4 16.4l1 .8 1-.8M11 18.6l1 .8 1-.8\" fill=\"none\" style=\"stroke:var(--bg)\" stroke-width=\".7\" stroke-linecap=\"round\"/>"
};
const KHURDAN_MOONS = {
  1:["brebis", "Lune de la brebis"],
  2:["louve", "Lune de la louve"],
  3:["irbis", "Lune de l'irbis"],
  4:["aigle", "Lune de l'aigle"],
  5:["jument", "Lune de la jument"],
  6:["luciole", "Lune de la luciole"],
  7:["abeille", "Lune de l'abeille"],
  8:["loutre", "Lune de la loutre"],
  9:["ours", "Lune de l'ours"],
  10:["ecureuil", "Lune de l'écureuil"],
  11:["mesange", "Lune de la mésange"],
  12:["chouette", "Lune de la chouette"],
};
const khurdanMoon = KHURDAN_MOONS[moonIndex];

// Météo du jour : tirage pondéré, identique pour tous les personnages d'un même foyer
// et pour vous deux (graine = date RP + foyer, pas de hasard propre à l'appareil).
const W = {
  clear:  { label:'Temps clair', icon:'midi' },
  fair:   { label:'Beau temps', icon:'aprem' },
  clouds: { label:'Nuageux', icon:'clouds' },
  fog:    { label:'Brouillard', icon:'fog' },
  wind:   { label:'Venteux', icon:'wind' },
  gales:  { label:'Bourrasques', icon:'wind' },
  rain:   { label:'Pluie', icon:'rain' },
  thunder:{ label:'Orages', icon:'thunder' },
  snow:   { label:'Neige', icon:'snow' },
  blizzard:{ label:'Blizzard', icon:'snow' },
};
// Météo « classique » de FFXIV, pour les foyers sans zone précise.
const CLASSIC = { clear:15, fair:35, clouds:20, fog:10, rain:10, wind:5, thunder:5 };
const HOMES = {
  khurdans: { label:"Steppe d'Azim", table:{ clear:25, fair:40, clouds:10, fog:8, rain:7, wind:5, gales:5 } },
};
const weatherOn = {};

// Température du jour, calée sur une ville réelle de référence.
// Dans l'aperçu : normales mensuelles + variation du jour (pas d'accès réseau ici).
// Dans l'appli : relevé réel du jour via Open-Meteo, mis en cache une fois par jour.
const CLIMATE = { // [maxima mensuels], [minima mensuels], °C
  compiegne:   [[6,8,12,15,19,22,24,24,20,15,10,7],        [1,1,3,5,9,12,14,14,11,8,4,2]],
  marrakech:   [[18,20,23,25,29,33,37,37,33,28,23,19],     [6,8,10,12,15,18,21,21,19,15,10,7]],
  varna:       [[6,7,11,16,21,26,29,29,25,19,13,8],         [-1,0,3,8,13,17,20,20,16,11,6,1]],
  erzurum:     [[-4,-2,4,13,18,24,29,29,24,16,7,-1],        [-16,-14,-8,1,5,9,13,13,8,3,-4,-12]],
  arizona:     [[19,21,24,29,34,39,38,37,35,30,23,18],     [5,6,9,12,17,22,25,24,21,15,8,4]],   // Shaaloani (type Tucson)
  cancun:      [[28,28,30,31,32,33,33,33,32,31,29,28],      [20,20,21,23,24,25,25,25,24,23,22,21]],
  jungle:      [[28,30,32,35,35,33,32,32,32,31,29,28],      [18,18,20,22,23,23,22,22,22,21,20,18]],
  kyoto:       [[9,10,14,20,25,28,32,33,29,23,17,12],        [1,1,4,9,14,19,23,24,20,13,7,3]],
  tehran:      [[8,11,16,22,28,34,37,35,31,24,16,10],       [1,3,7,12,17,22,25,24,20,14,7,3]],
  kerala:      [[32,33,34,34,33,29,28,28,29,30,31,31],     [22,23,24,25,25,23,23,23,23,23,23,22]], // forêt tropicale indienne
  pondy:       [[29,30,32,34,37,37,36,35,34,32,30,29],     [21,22,24,26,28,28,27,26,26,25,23,22]], // Pondichéry
  alps:        [[-1,0,4,8,13,17,20,19,15,10,4,0],           [-10,-10,-6,-2,2,6,8,8,4,0,-5,-9]],   // Alpes (Ishgard)
  tahiti:      [[31,31,31,31,30,29,28,28,29,29,30,31],     [23,23,23,23,22,21,20,20,21,22,22,23]],
  vietnam:     [[25,26,29,31,33,34,34,34,32,29,27,25],     [19,20,22,24,25,26,26,25,24,23,22,20]], // centre du Vietnam
  moscow:      [[-4,-3,3,12,19,22,24,22,16,8,1,-3],        [-10,-10,-5,2,8,12,14,12,7,2,-3,-8]],
  liujia:      [[-2,0,4,7,11,15,15,14,12,6,1,-1],           [-18,-16,-11,-6,-1,3,5,4,1,-6,-13,-17]],
  rubis:       [[1,4,10,17,23,27,29,29,25,18,9,3],         [-9,-6,0,7,13,18,22,22,16,9,0,-6]],  // côte proche de Pékin
  ulaanbaatar: [[-16,-11,-2,8,16,21,23,21,15,6,-5,-14], [-27,-24,-15,-6,1,7,11,9,2,-6,-16,-24]],
  beijing:     [[2,5,12,21,27,30,31,30,26,19,10,3],      [-9,-6,0,7,13,18,22,21,15,8,0,-7]],
  lisbon:      [[15,16,19,20,23,27,29,29,27,23,18,15],   [8,9,11,12,14,17,18,19,18,15,11,9]],
  paris:       [[7,9,13,16,20,23,25,25,21,16,11,8],        [3,3,5,7,11,14,16,16,13,10,6,4]],
  mumbai:      [[31,32,33,33,34,32,30,30,31,33,34,33],   [17,18,21,24,27,26,25,25,25,24,22,19]],
};
// Grandes régions, chacune avec son climat par défaut et ses lieux. On choisit une région par jour,
// puis un ou plusieurs lieux à l'intérieur (on y voyage facilement dans la journée).
const REGIONS = {
  eorzea:   { label:'Eorzea', city:'compiegne', zones:{
    noscea:        { label:'Noscea', city:'lisbon', places:['Limsa Lominsa', 'Brumée', 'Grand Bazar'] },
    sombrelinceul: { label:'Sombrelinceul', city:'compiegne', places:['Gridania', 'Lavandière'] },
    thanalan:      { label:'Thanalan', city:'marrakech', places:["Ul'dah", 'La Coupe', 'Chez Davaajav & Ushuaia'] },
    coerthas:      { label:'Coerthas', city:'alps', places:['Ishgard'] },                 // Alpes, neiges éternelles
    gyr:           { label:'Gyr Abania', city:'erzurum', places:['Ala Mhigo'] },          // Turquie montagneuse
  } },
  ilsabard: { label:'Ilsabard', city:'moscow', zones:{
    garlemald:     { label:'Garlemald', city:'moscow', places:[] },                       // Moscou
    werlyt:        { label:'Werlyt', city:'varna', places:['Rocasternes'] },              // mer Noire bulgare
    corvos:        { label:'Corvos', city:'tehran', places:[] },                          // Téhéran
  } },
  othard:   { label:'Othard', city:'beijing', zones:{
    steppe:        { label:"Steppe d'Azim", city:'ulaanbaatar', places:['Khurdan Iloh', 'Yourte commune', 'Yourte des savoirs', 'Yourte mammouth', "Yourte d'Ankhbayar", "Yourte d'Inkaraa & Khokkutsai", 'Yourte de Javkhaanhun', 'Yourte de Taiga & Tamachag', "Yourte d'Ogloo", 'Le Ralliement'] },
    yanxia:        { label:'Yanxia', city:'liujia', places:['Liujia', 'Doma', 'Porte des Cieux : Temple des Héritiers des Dosojins'] },
    rubis:         { label:'Mer de Rubis', city:'rubis', places:[] },
    hingashi:      { label:'Hingashi', city:'beijing', places:['Shirogane'] },
    nagxia:        { label:'Nagxia', city:'vietnam', places:[] },                         // centre du Vietnam
  } },
  thavnair: { label:'Thavnair', city:'mumbai', zones:{
    ile:           { label:'Île de Thavnair', city:'mumbai', places:['Radz-at-Han', 'Yedlihmad', 'Jungle des Sangha'] },
    mersdusud:     { label:'Îles des Mers du Sud', city:'tahiti', places:[] },            // Tahiti
  } },
  tural:    { label:'Tural', city:'cancun', places:['S9', "Elek'Trique", 'Les Faubourgs', 'Tuliyollal', "Yak'Tel", 'Shaaloani'] },
  autres:   { label:'Autres', city:null, places:[] },   // lieux libres : climat du foyer
};
// Ordre d'affichage, identique sur toutes les fiches.
const REGION_ORDER = ['eorzea', 'ilsabard', 'othard', 'thavnair', 'tural', 'autres'];
const KHURDAN_HIDDEN = ['eorzea', 'ilsabard', 'thavnair', 'tural'];
const isKhurdanGroup = c => c.groups.includes('Khurdans');
const HIDDEN_REGIONS = Object.fromEntries(C.filter(isKhurdanGroup).map(c => [c.id, KHURDAN_HIDDEN]));
// Zones masquées sur les fiches khurdanes (Hingashi, Nagxia et les Mers du Sud).
const KHURDAN_HIDDEN_ZONES = ['hingashi', 'nagxia', 'mersdusud'];
const HIDDEN_ZONES = Object.fromEntries(C.filter(isKhurdanGroup).map(c => [c.id, KHURDAN_HIDDEN_ZONES]));
// Lieux visibles seulement par certains personnages.
const PRIVATE_PLACES = {
  'Chez Davaajav & Ushuaia':['davaajav'],
  "Yourte d'Ankhbayar":['ankhbayar', 'khubunjin', 'taiga'],
  "Yourte d'Inkaraa & Khokkutsai":['inkaraa', 'khokkutsai'],
  'Yourte de Javkhaanhun':['javkhaanhun'],
  'Yourte de Taiga & Tamachag':['taiga', 'tamachag'],
  "Yourte d'Ogloo":['taiga', 'ogloo'],
};
const canSee = (id, pl) => !PRIVATE_PLACES[pl] || PRIVATE_PLACES[pl].includes(id);
const PLACE_REGION = {}, ZONE_OF = {};
Object.entries(REGIONS).forEach(([r, x]) => {
  if (x.zones) x.places = Object.entries(x.zones).flatMap(([z, zone]) => zone.places.map(pl => (ZONE_OF[pl] = z, pl)));
  x.places.forEach(pl => PLACE_REGION[pl] = r);
});
const REGION_NAME = {};
// Climat propre de certains lieux (ville réelle de référence).
const PLACE_CLIMATE = {
  'Grand Bazar':'lisbon', 'Limsa Lominsa':'lisbon', 'Brumée':'lisbon',     // Noscea : Portugal
  'Gridania':'compiegne', 'Lavandière':'compiegne',                  // Gridania : forêt de Compiègne
  "Ul'dah":'marrakech',                                             // Ul'dah : Maroc
  'Rocasternes':'varna', 'Ala Mhigo':'erzurum',                     // Gyr Abania : mer Noire / Turquie montagneuse
  'Shaaloani':'arizona',                                             // Shaaloani : plaines arides type Arizona
  'Tuliyollal':'cancun', "Yak'Tel":'jungle',                        // Tural : côte caraïbe / jungle mexicaine
  'Liujia':'liujia', 'Shirogane':'beijing', 'Doma':'kyoto',   // Doma : plaines tempérées et humides (type Kyoto)
  'Jungle des Sangha':'kerala', 'Yedlihmad':'pondy', 'Radz-at-Han':'mumbai',
  'Ishgard':'alps',
  'La Coupe':'marrakech', 'Chez Davaajav & Ushuaia':'marrakech',                                           // Thanalan, comme Ul'dah
  'Khurdan Iloh':'ulaanbaatar', 'Le Ralliement':'ulaanbaatar',
  'Yourte commune':'ulaanbaatar', 'Yourte des savoirs':'ulaanbaatar', 'Yourte mammouth':'ulaanbaatar',
  "Yourte d'Ankhbayar":'ulaanbaatar', "Yourte d'Inkaraa & Khokkutsai":'ulaanbaatar', 'Yourte de Javkhaanhun':'ulaanbaatar',
  'Yourte de Taiga & Tamachag':'ulaanbaatar', "Yourte d'Ogloo":'ulaanbaatar',
};
const HOME_REGION = { khurdans:'othard' };
const DEFAULT_CITY = { khurdans:'ulaanbaatar' };
// Exception : Davaajav vit à La Coupe (Thanalan) ; la steppe prime quand il s'y rend.
const DEFAULT_CITY_OF = { davaajav:'marrakech' }, HOME_REGION_OF = { davaajav:'eorzea' }, HOME_LABEL_OF = { davaajav:'La Coupe' };
const defaultCity = id => DEFAULT_CITY_OF[id] || DEFAULT_CITY[HOME_OF[id]] || null;
const homeRegion = id => HOME_REGION_OF[id] || HOME_REGION[HOME_OF[id]] || null;
const regionOf = id => state[id].region || homeRegion(id);
const climatesFor = id => {
  const t = state[id].trip;
  if (!t) return climatesAt(id, regionOf(id), state[id].places, state[id].zone);
  // Mode voyage : météo du départ, puis de l'arrivée.
  const leg = (l, tag) => !l.region ? [] : climatesAt(id, l.region, l.places, l.zone)
    .map(x => ({ ...x, where: `${tag} · ${x.where || REGIONS[l.region].label}` }));
  return [...leg(t.from, 'Départ'), ...leg(t.to, 'Arrivée')];
};
const TRAVEL_MODES = ['Éthérite', 'Monture', 'Bateau'];   // chez les Khurdans : pas d'aéronef
// Durée d'un voyage (en minutes) : « 2 h 30 », « 45 min », « 3 j 4 h ».
const fmtDur = m => { m = Math.round(m || 0); const j = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mn = m % 60;
  return j ? `${j} j${h ? ' ' + h + ' h' : ''}` : h ? `${h} h${mn ? ' ' + String(mn).padStart(2, '0') : ''}` : `${mn} min`; };
const tripBits = t => [t.minutes ? fmtDur(t.minutes) : '', [...(t.modes || [])].join(', '), t.reason ? 'motif : ' + t.reason : ''].filter(Boolean).join(' · ');
const zoneOf = T => T.zone && REGIONS[T.region]?.zones?.[T.zone];
// Régions où l'on peut cocher des lieux de plusieurs zones le même jour (ex. Sombrelinceul et La Noscea).
const MULTI_ZONE = ['eorzea'];
const legLabel = l => !l || !l.region ? '…' : l.places.size ? [...l.places].join(', ') : zoneOf(l)?.label || REGIONS[l.region].label;
const climatesAt = (id, R, places, zone) => {
  const reg = REGIONS[R];
  if (!reg) return defaultCity(id) ? [{ city: defaultCity(id), where: HOME_LABEL_OF[id] || null }] : [];
  const byCity = {};
  [...places].filter(pl => PLACE_CLIMATE[pl]).forEach(pl => (byCity[PLACE_CLIMATE[pl]] ||= []).push(pl));
  const list = Object.entries(byCity).map(([city, pls]) => ({ city, where: pls.join(', ') }));
  if (list.length) return list;
  const z = zone && reg.zones?.[zone];
  if (z) return [{ city: z.city, where: z.label }];
  if (R === homeRegion(id) || !reg.city) return defaultCity(id) ? [{ city: defaultCity(id), where: reg.city ? (HOME_LABEL_OF[id] || null) : reg.label }] : [];
  return [{ city: reg.city, where: reg.label }];
};
const TEMP_CITY = id => climatesFor(id)[0]?.city || null;
const keyOf = day => `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
const tempAt = (city, day) => {
  const m = day.getMonth(), d = Math.round((seeded(keyOf(day) + ':t:' + city) - .5) * 6);
  return { max: CLIMATE[city][0][m] + d, min: CLIMATE[city][1][m] + d };
};
const deg = n => (n < 0 ? '−' + (-n) : n) + '°';
const HOME_OF = Object.fromEntries(C.map(c => [c.id, 'khurdans']));   // tous rattachés à la steppe khurdane
const seeded = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };
// Météo cohérente avec la température : pour les personnages rattachés à une ville réelle,
// on part du climat du mois (fréquence des jours de pluie, vent, brouillard) et de l'écart
// du jour à la normale (plus chaud → plus dégagé, plus froid → plus couvert ou neigeux).
const WET = { // probabilité d'un jour de précipitations, par mois
  compiegne:   [.4,.35,.36,.34,.35,.3,.27,.26,.3,.36,.4,.42],
  marrakech:   [.1,.1,.1,.1,.06,.02,.01,.02,.04,.08,.1,.1],
  varna:       [.35,.3,.3,.3,.3,.25,.15,.12,.15,.25,.3,.35],
  erzurum:     [.3,.3,.35,.4,.45,.25,.1,.08,.1,.25,.25,.3],
  arizona:     [.08,.08,.06,.03,.02,.05,.3,.3,.15,.07,.05,.1],   // mousson d'été
  cancun:      [.2,.12,.1,.08,.15,.35,.3,.35,.5,.45,.3,.25],
  jungle:      [.4,.3,.25,.2,.35,.7,.75,.75,.8,.7,.55,.45],
  kyoto:       [.25,.28,.35,.35,.35,.5,.45,.3,.4,.3,.25,.22],
  tehran:      [.2,.2,.25,.2,.12,.03,.02,.02,.02,.1,.15,.2],
  kerala:      [.05,.05,.1,.25,.45,.85,.85,.8,.6,.6,.4,.1],
  pondy:       [.1,.05,.03,.05,.1,.15,.2,.25,.3,.5,.55,.3],
  alps:        [.4,.38,.42,.45,.5,.5,.48,.48,.42,.4,.42,.42],
  tahiti:      [.6,.55,.55,.45,.35,.25,.2,.2,.25,.35,.45,.55],
  vietnam:     [.3,.2,.15,.15,.25,.25,.25,.3,.5,.65,.6,.45],
  moscow:      [.45,.4,.35,.35,.35,.4,.4,.4,.4,.45,.5,.5],
  liujia:      [.2,.25,.3,.35,.3,.45,.6,.6,.4,.25,.2,.2],
  rubis:       [.06,.07,.1,.15,.2,.35,.5,.45,.25,.15,.1,.06],
  ulaanbaatar: [.08,.07,.08,.12,.2,.35,.45,.42,.25,.1,.08,.08],
  beijing:     [.05,.06,.1,.15,.2,.32,.48,.4,.22,.14,.08,.05],
  lisbon:      [.4,.36,.3,.34,.25,.1,.04,.05,.15,.32,.4,.42],
  paris:       [.38,.33,.34,.32,.34,.28,.25,.24,.27,.33,.37,.4],
  mumbai:      [.01,.01,.01,.01,.05,.6,.85,.8,.55,.12,.04,.01],
};
// Neige sur les terres khurdanes. Pour chaque lieu : mois de neige renforcée et fréquence,
// fenêtre de tirage de l'enneigement [mois, jour, durée], fenêtre du dégel, date limite du dégel,
// seuil de maximale sous lequel les précipitations tombent en neige, et seuil de redoux pour le dégel.
const SNOW = {
  // Steppe (Oulan-Bator) : sol enneigé de fin novembre / début décembre à mars.
  ulaanbaatar: { season:[10,11,0,1,2], boost:.28, start:[10,20,21], thaw:[2,1,31], latest:[3,15], line:1, melt:0 },
  // Liujia (haut plateau tibétain) : hivers très neigeux, neige au sol de fin octobre à avril.
  // Ala Mhigo (Turquie montagneuse) : sol enneigé de fin novembre / mi-décembre à mars.
  erzurum:     { season:[11,0,1,2], boost:.35, start:[10,25,21], thaw:[2,5,25], latest:[3,15], line:1, melt:2 },
  // Ishgard : neiges éternelles, la neige ne quitte jamais le sol.
  alps:        { eternal:true, season:[0,1,2,3,4,9,10,11], boost:.45, line:3 },
  // Garlemald (Moscou) : sol enneigé de mi-novembre à fin mars / avril.
  moscow:      { season:[10,11,0,1,2], boost:.45, start:[10,10,25], thaw:[2,15,25], latest:[3,20], line:1, melt:1 },
  liujia:      { season:[9,10,11,0,1,2,3], boost:.5, start:[9,15,21], thaw:[3,1,30], latest:[4,20], line:4, melt:4 },
};
// Premier jour de fonte de l'hiver qui se termine l'année y.
const thawDay = (city, y) => {
  const cfg = SNOW[city];
  const thawFrom = new Date(y, cfg.thaw[0], cfg.thaw[1] + Math.floor(seeded(city + ':thaw:' + (y - 1)) * cfg.thaw[2]));
  const latest = new Date(y, cfg.latest[0], cfg.latest[1]);
  for (let d = new Date(thawFrom); d < latest; d.setDate(d.getDate() + 1)) if (tempAt(city, d).max > cfg.melt) return new Date(d);
  return latest;
};
const snowCoverOn = (city, day) => {
  const cfg = SNOW[city]; if (!cfg) return false;
  if (cfg.eternal) return true;
  const y = day.getMonth() >= 6 ? day.getFullYear() : day.getFullYear() - 1;   // année de début de l'hiver
  const end = thawDay(city, y + 1);
  const start = new Date(y, cfg.start[0], cfg.start[1] + Math.floor(seeded(city + ':cover:' + y) * cfg.start[2]));
  if (day < start || day >= end) return false;
  for (let d = new Date(start); d <= day; d.setDate(d.getDate() + 1)) {
    const w = cityWeather(city, tempAt(city, d), d);
    if (w === W.snow || w === W.blizzard) return true;
  }
  return false;
};
const WINDY = { tehran:[2,3,4],  alps:[0,1,2,11], tahiti:[5,6,7],  varna:[0,1,11],  cancun:[8,9],  marrakech:[2,3,4], ulaanbaatar:[2,3,4,5], liujia:[0,1,2,3,11], rubis:[2,3,4,10], beijing:[3,4] };        // mois venteux (index 0 à 11)
const FOGGY = { kyoto:[5,10],  kerala:[11,0,1],  moscow:[9,10], vietnam:[0,1], alps:[9,10],  varna:[10,11,0,1],  jungle:[0,1,10,11],  compiegne:[9,10,11,0,1], rubis:[3,4,5,6,11,0], beijing:[0,1,10,11], lisbon:[9,10,11,0], paris:[9,10,11,0,1] };
const STORMY = { kyoto:[6,7,8],  tehran:[3,4],  kerala:[3,4,9,10], pondy:[9,10,11],  tahiti:[11,0,1,2], vietnam:[8,9,10], alps:[5,6,7], moscow:[5,6,7],  varna:[5,6], erzurum:[4,5],  cancun:[5,6,7,8,9], jungle:[4,5,6,7,8,9],  compiegne:[5,6,7], marrakech:[7,8], rubis:[5,6,7], mumbai:[5,9], beijing:[5,6,7], paris:[5,6,7], ulaanbaatar:[6,7] }; // pluies orageuses
// Blizzards de la steppe : seulement en décembre et janvier, par épisodes de 1 à 3 jours,
// environ 5 à 6 jours par mois (10 à 12 par an) ; une année sur dix environ est exceptionnelle (8 à 10 par mois).
const BLIZZARD = { ulaanbaatar: { months: [11, 0], perMonth: [5, 6], wild: [8, 10], wildOdds: .1 } };
const blizzCache = {};
const blizzardDays = (city, y, m) => blizzCache[city + y + '-' + m] ||= (() => {
  const B = BLIZZARD[city], days = new Set(); if (!B?.months.includes(m)) return days;
  const wild = seeded(city + ':blizz-year:' + y) < B.wildOdds, [lo, hi] = wild ? B.wild : B.perMonth;
  const n = lo + Math.floor(seeded(city + ':blizz-n:' + y + '-' + m) * (hi - lo + 1)), len = daysIn(y, m);
  for (let i = 0; days.size < n && i < 60; i++) {
    const start = 1 + Math.floor(seeded(city + ':blizz:' + y + '-' + m + ':' + i) * len), run = 1 + Math.floor(seeded(city + ':blizz-run:' + y + '-' + m + ':' + i) * 3);
    for (let d = start; d < start + run && d <= len && days.size < n; d++) days.add(d);
  }
  return days; })();
const cityWeather = (city, tp, day = rpDay) => {
  const m = day.getMonth(), dk = keyOf(day), dev = tp.max - CLIMATE[city][0][m];        // −3 à +3
  if (BLIZZARD[city] && blizzardDays(city, day.getFullYear(), m).has(day.getDate())) return W.blizzard;
  let base = WET[city][m];
  // Steppe en hiver : on force un peu la neige pour l'ambiance (environ un jour sur trois ou quatre).
  if (SNOW[city]?.season.includes(m)) base = Math.max(base, SNOW[city].boost);
  const wet = Math.min(.95, Math.max(0, base * (1 - dev / 5)));
  const r = seeded(dk + ':w:' + city), r2 = seeded(dk + ':w2:' + city);
  if (r < wet) {
    if (tp.max <= (SNOW[city]?.line ?? 1)) return !BLIZZARD[city] && tp.min <= -15 && r2 < .35 ? W.blizzard : W.snow;
    return (STORMY[city] || []).includes(m) && r2 < .45 ? W.thunder : W.rain;
  }
  if ((FOGGY[city] || []).includes(m) && r2 < .25) return W.fog;
  if ((WINDY[city] || []).includes(m) && r2 > .7) return r2 > .88 ? W.gales : W.wind;
  if (r < wet + .2) return W.clouds;
  return dev > 0 ? W.clear : W.fair;
};
// Conditions du jour : une entrée par climat (plusieurs seulement si l'on voyage en Eorzea).
const conditionsFor = id => {
  const home = HOMES[HOME_OF[id]]; if (!home) return [];
  const cl = climatesFor(id);   // un lieu à climat propre (ex. Tuliyollal) s'affiche même sans la case
  if (!cl.length && home.optIn && !weatherOn[HOME_OF[id]]) return [];
  if (cl.length) return cl.map(({ city, where }) => { const tp = tempAt(city, rpDay); return { ...cityWeather(city, tp), tp, where: where || home.label }; });
  if (home.fixed) {   // ciel immuable (Solution Nine) : seule la température varie d'un jour à l'autre
    const [lo, hi] = home.temp, min = lo + Math.round(seeded(dayKey + ':' + HOME_OF[id] + ':min') * 4), max = Math.min(hi, min + 5 + Math.round(seeded(dayKey + ':' + HOME_OF[id] + ':max') * 5));
    return [{ ...W[home.fixed], tp: { max, min }, where: home.label }];
  }
  let r = seeded(dayKey + ':' + HOME_OF[id]) * 100;
  for (const [k, w] of Object.entries(home.table)) { if ((r -= w) < 0) return [{ ...W[k], tp:null, where: home.label }]; }
  return [{ ...W.fair, tp:null, where: home.label }];
};
const weatherFor = id => conditionsFor(id)[0] || null;

// Couples : paires femme / homme.
const PAIRS = [
  ['tamachag', 'taiga'],
  ['khokkutsai', 'inkaraa'],
  ['ankhbayar', 'khubunjin'],
];
const pairOf = id => PAIRS.find(p => p.includes(id));
// État de la nuit par personnage : { hot, with }. « with » vaut l'id d'un personnage
// ou un nom libre (PNJ). Quand le partenaire de la nuit est un personnage, sa fiche est cochée aussi.
const nightsBy = {};
// Nuit calme : partagée entre les deux joueurs comme la nuit chaude (cochée chez l'un, elle l'est chez l'autre).
const calmBy = {};   // id → { with } (personnage, PNJ ou null)
const CALM_LINES = [
  (a, b) => `${a} et ${b} ont passé une nuit calme ensemble.`,
  (a, b) => `Nuit paisible pour ${a} et ${b}.`,
  (a, b) => `Pas de folies cette nuit : ${a} et ${b} ont dormi comme des loirs.`,
  (a, b) => `${a} a passé une nuit douce et tranquille auprès de ${b}.`,
  (a, b) => `Une nuit sans histoire, blottis l'un contre l'autre : ${a} et ${b}.`,
  (a, b) => `${a} et ${b} se sont endormis tôt, tout simplement.`,
  (a, b) => `Nuit calme et câline pour ${a} et ${b}.`,
];
const calmKey = (a, b) => 'calm:' + keyOf(rpDay) + ':' + [a, b].sort().join('+');
const syncCalmState = id => { const s = state[id]; if (!s) return; s.nightStates ||= new Set(); calmBy[id] ? s.nightStates.add('Nuit calme') : s.nightStates.delete('Nuit calme'); };
const setCalm = (id, on, w) => {
  const unlink = x => { const o = calmBy[x]?.with; if (o && isChar(o) && calmBy[o]?.with === x) { delete calmBy[o]; syncCalmState(o); dropNews([calmKey(x, o)]); } delete calmBy[x]; syncCalmState(x); };
  unlink(id);
  if (!on) return;
  const p = w === undefined ? (blockedWith(id, partnerOf(id)) ? null : partnerOf(id)) : (w || null);
  if (p && isChar(p)) unlink(p);
  calmBy[id] = { with: p }; syncCalmState(id);
  if (nightOf(id).hot) setNight(id, false);
  if (p && isChar(p)) {
    calmBy[p] = { with: id }; syncCalmState(p);
    if (nightOf(p).hot && nightOf(p).with === id) setNight(p, false);
    const k = calmKey(id, p); notify(id, p, pickLine(CALM_LINES, k)(nameOf(p), nameOf(id)), k);   // la nouvelle parle d'abord du personnage du destinataire
  }
};
const calmWithOf = id => calmBy[id]?.with || null;
// Libellé « Nuit calme avec … » dans les résumés.
const calmLabel = (id, w) => 'Nuit calme' + (w ? ' avec ' + whoLabel(w) : '');
// Amants : ajoutables à tout moment depuis la fiche ; ils s'ajoutent aux choix de partenaire de la nuit.
const LOVERS = {};   // se remplit depuis les fiches
const loversOf = id => (LOVERS[id] ||= []);
const isChar = x => C.some(c => c.id === x);
// Nuit chaude, protection, risque de grossesse : seulement pour les personnages qui ont l'option (couples).
const hasHot = id => !!C.find(c => c.id === id)?.hotNights;
// Vue publique (images envoyées sur le salon Discord commun) : aucune nuit chaude, même pour les joueurs du couple,
// et ni « Nuit précédente » ni « Nuit à venir » dans le récap.
let publicView = false;
// Lignes de nuit (nuit précédente, nuit à venir, historique) : visibles seulement du joueur du personnage
// et des joueurs de son couple ; jamais dans la vue publique (images Discord).
const seesNights = id => !publicView && (playerOf(id) === me || !!pairOf(id)?.some(x => playerOf(x) === me));
const partnerOf = id => pairOf(id)?.find(x => x !== id) || null;
const charByName = v => C.find(c => c.name.toLowerCase() === v.toLowerCase())?.id || null;
const whoLabel = x => isChar(x) ? nameOf(x) : x;
const nightOf = id => {
  const p = partnerOf(id), r = nightsBy[id] || {}, pr = p ? nightsBy[p] : null;
  const hot = !!r.hot && !publicView, phot = !!pr?.hot && !publicView;
  return { partner: p, solo: !p, isMan: !isFem(id), hot, with: hot ? (r.with ?? p ?? '') : null,
    partnerAway: p && phot && pr.with && pr.with !== id ? pr.with : null };
};
// « Monsieur se protège » : le dernier choix de chaque homme est repris d'une nuit à l'autre,
// y compris quand c'est sa partenaire qui coche la nuit.
const lastProtect = {};
const applyProtect = man => { if (isChar(man) && !isFem(man) && state[man]) state[man].protect = !!lastProtect[man]; };
// Pour un PNJ (non lié à un personnage), le choix se fait et se retient sur la fiche du personnage.
const pnjProtect = (id, name) => !!lastProtect['pnj:' + id + ':' + name];
const setProtect = (man, v) => { state[man].protect = v; lastProtect[man] = v; const w = nightOf(man).with; if (v && w) dropNews(pairKeys(man, w).slice(1)); checkRisk(man); };
const setNight = (id, hot, w) => {
  const old = nightsBy[id]?.with;
  if (old && isChar(old) && nightsBy[old]?.with === id) nightsBy[old] = { hot:false, with:null };
  const dflt = blockedWith(id, partnerOf(id)) ? '' : partnerOf(id);
  if (blockedWith(id, w)) return;
  nightsBy[id] = { hot, with: hot ? (w ?? dflt) : null };
  const nw = nightsBy[id].with;
  if (old && old !== nw) {
    dropNews(pairKeys(id, old));
  }
  if (hot && nw && isChar(nw)) {
    const prev = nightsBy[nw]?.with;
    if (prev && prev !== id && isChar(prev) && nightsBy[prev]?.with === nw) { nightsBy[prev] = { hot:false, with:null }; dropNews(pairKeys(prev, nw)); }
    nightsBy[nw] = { hot:true, with:id };
    { const k = 'night:' + keyOf(rpDay) + ':' + [id, nw].sort().join('+'); notify(id, nw, pickLine(nightLinesFor(nw, id), k)(nameOf(nw), nameOf(id)), k); }   // la nouvelle parle du personnage du destinataire (ou du couple)
    applyProtect(nw);
  }
  if (hot) applyProtect(id);
  if (state[id] && (!hot || nightsBy[id].with !== old)) state[id].shell = false;
  if (old && isChar(old) && state[old] && nightOf(old).with !== id) state[old].shell = false;
  checkRisk(id);
};
const nameOf = id => C.find(x => x.id === id).name;
// Journée jouée en RP : cochée par binôme (les deux fiches comptent comme remplies, même sans activités).
const rpPlayed = {};   // id → id du partenaire de jeu, ou 'pnj' (seul·e ou avec des PNJ)
const setRp = (id, on, w) => {
  const unlink = x => { const o = rpPlayed[x]; if (o && isChar(o) && rpPlayed[o] === x) delete rpPlayed[o]; delete rpPlayed[x]; };
  unlink(id);
  if (!on) return;
  const p = w || 'pnj';
  if (isChar(p)) unlink(p);
  rpPlayed[id] = p; if (isChar(p)) rpPlayed[p] = id;
};
const rpLabel = id => { const w = rpPlayed[id]; return w ? 'Journée jouée en RP' + (isChar(w) ? ' avec ' + nameOf(w) : '') : ''; };
// Activités qui n'apparaissent que sous condition (aucune pour l'instant) : { id: { activité: () => booléen } }.
const CONDITIONAL_ACTS = {};
const actAvailable = (id, label) => !CONDITIONAL_ACTS[id]?.[label] || CONDITIONAL_ACTS[id][label]();
// Activités avec une précision libre (affichée dans le résumé).
// « Contrat de chasse » : durée en jours, rang D → SSS, monstre traqué et lieu de la chasse.
// Le contrat court sur plusieurs jours : il se recoche tout seul chaque jour jusqu'à son terme (jour 2/3…).
const CONTRACT_ACT = 'Contrat de chasse';
const RANKS = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
const CONTRACTS = {};   // id → { start:'AAAA-MM-JJ', days, rank, monster, place }
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayIndex = k => Math.round((new Date(isoDay(rpDay) + 'T12:00') - new Date(k.start + 'T12:00')) / 864e5) + 1;
const activeContract = id => { const k = CONTRACTS[id]; if (!k) return null; const n = dayIndex(k);
  return n >= 1 && (!k.days || n <= k.days) ? { ...k, n } : null; };
const contractDay = k => !k.days ? `jour ${k.n}` : k.days === 1 ? '1 jour' : k.n === k.days ? `dernier jour (${k.n}/${k.days})` : `jour ${k.n}/${k.days}`;
const contractText = k => { if (!k) return ''; const bits = [!k.days ? `jour ${k.n}` : k.days === 1 ? '1 jour' : `jour ${k.n}/${k.days}`];
  if (k.rank) bits.unshift('rang ' + k.rank);
  const what = [k.monster, k.place].filter(Boolean).join(' · ');
  return ` (${bits.join(', ')})` + (what ? ' : ' + what : ''); };
// Activités dont la précision est tirée au sort quand on les coche (le tirage est gardé pour la journée).
const JUNK_ACT = 'Commande de malbouffe';
const RANDOM_ACTS = { [JUNK_ACT]: ['Maxi kebab « Fighter Bouffeur »', 'Pizza « Tartaglia »', 'Mégapizza 6 fromages', 'Tacos tulliyolois', 'Ramen', 'Sushis',
  'Pizza kebab', 'Poulet croustillant « Chik&Dip »', 'Burger smashé « Night Vision »', 'Panini « La mama del Arcadioni »', 'Triple burger frites',
  '« Le bouche artère », burger quatre étages', 'Crêpes sucrées', 'Crêpes salées « Thunder Fury »'] };
const drawFor = (label, not) => { const l = RANDOM_ACTS[label].filter(x => x !== not); return l[Math.floor(Math.random() * l.length)]; };
// Plat le plus commandé de l'année (wrap des personnages qui ont l'activité « Commande de malbouffe »).
const junkOfYear = (c, y) => tally(Array.from({ length: 366 }, (_, i) => new Date(y, 0, 1 + i)).filter(d => d.getFullYear() === y && d <= rpDay).map(d => {
  if (sameDay(d, rpDay)) return state[c.id].checked.has(JUNK_ACT) ? state[c.id].details?.[JUNK_ACT] : null;
  const e = typeof HISTORY === 'undefined' ? null : HISTORY[c.id]?.[keyOf(d)];
  return e && (e.checked?.has?.(JUNK_ACT) || e.checked?.includes?.(JUNK_ACT)) ? e.details?.[JUNK_ACT] : null;
}).filter(Boolean));
const DETAIL_ACTS = { 'Visite touristique':'Lieu visité (ex. : Phare de Limsa)', 'Tourisme et Découverte':'Lieu découvert (ex. : Château de Doma)' };
// Image du récap pour l'embed Discord : la fiche validée est convertie en PNG (sans le pied de page).
// Dans l'appli, ce PNG part en pièce jointe du webhook ; ici, on l'affiche pour vérifier le rendu.
const loadH2I = () => window.htmlToImage ? Promise.resolve(window.htmlToImage) : new Promise((ok, ko) => {
  const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
  sc.onload = () => ok(window.htmlToImage); sc.onerror = ko; document.head.appendChild(sc); });
const recapPng = async id => {
  const out = document.getElementById('png-out-' + id), card = document.querySelector('#view .recap');
  out.innerHTML = '<p class="reserved">Création de l\'image…</p>';
  try {
    const h2i = await loadH2I(); await document.fonts.ready;
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#111';
    card.classList.add('capturing');
    const url = await h2i.toPng(card, { pixelRatio: 2, backgroundColor: bg, cacheBust: true }).finally(() => card.classList.remove('capturing'));
    const name = `${id}-${isoDay(rpDay)}.png`;
    out.innerHTML = `<figure class="png-fig"><img src="${url}" alt="Image du récap envoyée sur Discord">
      <figcaption><a href="${url}" download="${name}">Télécharger l'image</a></figcaption></figure>`;
  } catch (e) { out.innerHTML = '<p class="reserved">Impossible de créer l\'image.</p>'; }
};
// Coquillage offert après une nuit chaude : affiché chez le ou la partenaire (« a reçu un coquillage au réveil »).
const gotShell = id => { const n = nightOf(id); return n.hot && isChar(n.with) && isKhurdan(n.with) && !!state[n.with]?.shell && nightOf(n.with).with === id; };
// ---------- Chronologie : états de la nuit (précédente et à venir) ----------
// « Nuit chaude » garde toutes ses options ; les autres états se cumulent, sauf Nuit chaude / Nuit calme et Agité / Calme.
const NIGHT_STATES = ['Nuit calme', 'Cauchemar', 'Insomnie', 'A été agité', 'A été pot de colle', 'A été calme', "N'a pas été au lit en même temps"];
const NIGHT_EXCL = [['A été agité', 'A été calme']];
const NIGHT_ICON = { 'Nuit calme':'nuit', 'Cauchemar':'ghost', 'Insomnie':'wakeful', 'A été agité':'zigzag', 'A été pot de colle':'cuddle', 'A été calme':'feather', "N'a pas été au lit en même temps":'clock' };
const nightStatesText = (id, list, notes, calmW) => [...(list || [])].map(x => (x === 'Nuit calme' ? calmLabel(id, calmW) : physLabel(id, x)) + (notes?.[x] ? ` (${notes[x]})` : '')).join(', ');
// Khurdans : « Détails et précisions » sous chaque choix de nuit coché (scope : 'next' ou 'prev').
const nightNoteInput = () => '';   // pas de précisions sous les choix de nuit (celles déjà saisies restent affichées)
// Nuit précédente = la « nuit à venir » d'hier (même nuit), relue dans l'historique et modifiable ici.
const prevDay = () => { const d = new Date(rpDay); d.setDate(d.getDate() - 1); return d; };
const PREV_LOCAL = {};   // aperçu : pas d'historique réel
const prevEntry = id => (typeof HISTORY !== 'undefined' ? HISTORY[id]?.[keyOf(prevDay())] : PREV_LOCAL[id]) || null;
const setPrev = (id, patch) => {
  const d = prevDay(), cur = typeof HISTORY !== 'undefined' ? ((HISTORY[id] ||= {})[keyOf(d)] ||= {}) : (PREV_LOCAL[id] ||= {});
  Object.assign(cur, patch);
  const { night, ...rest } = patch;
  if (night !== undefined) window.RP_SYNC?.patchPastNight?.(id, d, night);
  if (Object.keys(rest).length) window.RP_SYNC?.patchPast?.(id, d, rest);
};
const prevNight = id => {
  const e = prevEntry(id), c = C.find(x => x.id === id);
  const own = e?.night?.hot && !publicView ? { with: e.night.with || null, own: true } : null;
  const viaPartner = !own && !publicView && typeof nightOn === 'function' && typeof HISTORY !== 'undefined' ? nightOn(c, prevDay()) : null;
  return { hot: own || viaPartner, states: [...(e?.nightStates || [])], note: e?.nightNote || '', notes: { ...(e?.nightNotes || {}) }, calmWith: e?.calmWith || null };
};
const prevNightLine = id => { const n = prevNight(id); if (!n.hot && !n.states.length && !n.note) return '';
  const bits = [n.hot ? 'Nuit chaude' + (n.hot.with ? ' avec ' + whoLabel(n.hot.with) : '') + (n.notes['Nuit chaude'] ? ` (${n.notes['Nuit chaude']})` : '') : '', nightStatesText(id, n.states, n.notes, n.calmWith), n.note].filter(Boolean);
  return `<p class="where">${icon('lips')}<span>Nuit précédente : ${esc(bits.join(' · '))}</span></p>`; };
const nightLine = id => {
  const n = nightOf(id), note = isKhurdan(id) ? (state[id].nightNote || '').trim() : '';
  const nn = state[id].nightNotes || {};
  const st = [state[id].nightStates?.size ? nightStatesText(id, state[id].nightStates, nn, calmWithOf(id)) : '', note].filter(Boolean).join(' · ');
  if (!n.hot) return st ? `<p class="where night-line">${icon('lips')}<span>Nuit à venir : ${esc(st)}</span></p>` : '';
  const bits = ['Nuit chaude'];
  if (n.with) bits.push('avec ' + esc(whoLabel(n.with)));
  if (nn['Nuit chaude']) bits[bits.length - 1] += ` (${esc(nn['Nuit chaude'])})`;
  if (isKhurdan(id) && state[id].shell) bits.push('a offert un coquillage');
  if (gotShell(id)) bits.push('a reçu un coquillage au réveil');
  if (n.isMan ? state[id].protect : n.with && (isChar(n.with) ? !isFem(n.with) && state[n.with].protect : pnjProtect(id, n.with))) bits.push('protégé');
  if (st) bits.push(esc(st));
  return `<p class="where night-line">${icon('lips')}<span>Nuit à venir : ${bits.join(' · ')}</span></p>`;
};

// Situation spéciale (maladie, hospitalisation…) : reste affichée en haut de la fiche jusqu'à ce qu'on la retire.
const alerts = { ankhbayar:'En exil temporaire', khubunjin:'En exil temporaire' };   // id → texte
// Événements de groupe, reconductibles chaque jour jusqu'à leur fin.
const EVENTS = [ { id:'couvre-feu', label:'Couvre-feu à Khurdan Iloh', group:'Khurdans', except:['ankhbayar', 'khubunjin'], active:true, today:true } ];
const eventsFor = c => EVENTS.filter(e => e.active && c.groups.includes(e.group) && !(e.except || []).includes(c.id));
const alertBlock = (id, editable) => {
  const a = alerts[id];
  if (a) return `<div class="alert" role="note">${icon('warn')}<p><strong>Attention</strong>${esc(a)}</p>${editable ? `<button type="button" class="link ico-btn" id="alert-off-${id}" title="Retirer" aria-label="Retirer">${icon('minus')}</button>` : ''}</div>`;
  if (!editable) return '';
  return state[id].alertEdit
    ? `<div class="alert edit">${icon('warn')}<input type="text" id="alert-text-${id}" placeholder="Ex. : hospitalisé après la chasse"><button type="button" class="btn" id="alert-save-${id}">Afficher</button></div>`
    : `<button type="button" class="link alert-add ico-btn" id="alert-add-${id}" title="Signaler une situation spéciale" aria-label="Signaler une situation spéciale">${icon('plus')}${icon('warn')}</button>`;
};
const eventsBlock = (c, editable) => eventsFor(c).map(e => editable
  ? `<div class="event">${icon('flag')}<label class="check-inline"><input type="checkbox" data-event="${e.id}" ${e.today ? 'checked' : ''}> ${esc(e.label)} — en vigueur aujourd'hui</label><button type="button" class="link ico-btn" data-event-end="${e.id}" title="Fin de l&#39;événement" aria-label="Fin de l&#39;événement">${icon('check')}</button></div>`
  : (e.today ? `<p class="where">${icon('flag')}<span>${esc(e.label)}</span></p>` : '')).join('');

// ---------- Fêtes saisonnières de FFXIV ----------
// Dates habituelles ; les dates exactes sont annoncées chaque année et pourront être ajustées.
const FESTIVALS = [
  { name:'Fête de la Transition', from:[11,31], to:[0,14] },
  { name:'La Valention', from:[1,1], to:[1,14] },
  { name:'Fête des Demoiselles', from:[2,1], to:[2,14] },
  { name:'Fête des Proeufs', from:[3,1], to:[3,14] },
  { name:'Festival du Gold Saucer', from:[4,15], to:[4,31] },
  { name:'Feux de la Mort', from:[7,1], to:[7,15] },
  { name:'Fête de la Commémoration', from:[7,20], to:[8,5] },
  { name:'Veillée des Saints', from:[9,18], to:[9,31] },
  { name:'La fête des étoiles', from:[11,15], to:[11,30] },
];
const md = (m, d) => m * 100 + d;
const festivalOn = day => {
  const x = md(day.getMonth(), day.getDate());
  return FESTIVALS.find(f => { const a = md(...f.from), b = md(...f.to); return a <= b ? x >= a && x <= b : x >= a || x <= b; }) || null;
};

// Les fêtes ne concernent que les personnages présents en Eorzea ce jour-là.
const inEorzeaToday = id => {
  const s = state[id];
  if (s.trip) return [s.trip.from, s.trip.to].some(l => l.region === 'eorzea');
  return (s.region || homeRegion(id)) === 'eorzea';
};
const inEorzeaRec = (c, rec) => rec?.real ? inEorzeaToday(c.id) : rec?.place ? PLACE_REGION[rec.place] === 'eorzea' : homeRegion(c.id) === 'eorzea';
const festivalFor = (c, d, rec) => inEorzeaRec(c, rec) ? festivalOn(d) : null;

// Jours khurdans : le Mois Blanc (premier jour de fonte des neiges sur la steppe, fête du Nouvel An
// sur une journée) et le Naadam (11 au 13 juillet, comme en Mongolie).
const khurdanDays = (c, d) => {
  if (!c.groups.includes('Khurdans')) return [];
  const out = [];
  if (sameDay(d, thawDay('ulaanbaatar', d.getFullYear()))) out.push('Mois Blanc');
  if (d.getMonth() === 6 && d.getDate() >= 11 && d.getDate() <= 13) out.push('Naadam');
  // Transhumance : changement d'iloh à chaque saison.
  const move = { 11: "Départ vers l'iloh d'hiver", 2: "Départ vers l'iloh de printemps", 5: "Départ vers l'iloh d'été", 8: "Départ vers l'iloh d'automne" };
  if (d.getDate() === 21 && move[d.getMonth()]) out.push(move[d.getMonth()]);
  return out;
};
// Anniversaires (dates éorzéennes des fiches converties : une lune par mois, astrale puis ombrale).
const BIRTHDAYS = {
  tamachag:[10,16], khokkutsai:[1,27], ankhbayar:[7,22], tengis:[5,4],
  taiga:[3,1], inkaraa:[3,26], ogloo:[6,27], javkhaanhun:[11,1], davaajav:[1,8], shiruun:[7,16], uranchimeg:[4,16],
  boroo:[2,6], cheyenne:[2,6], taivan:[3,17], reaksa:[4,15], altan:[5,1], buyan:[6,20], djokhodthai:[8,6], henbilee:[9,31],
};
const FRIENDS = [['khokkutsai', 'ankhbayar'], ['tamachag', 'davaajav'], ['taiga', 'davaajav']];
// Anniversaires vus dans un seul sens (qui voit → de qui).
const SEES_BIRTHDAY = {
  taiga:['ankhbayar', 'ogloo'],
  tamachag:['javkhaanhun'], davaajav:['javkhaanhun'], khokkutsai:['javkhaanhun'],
  ogloo:['taiga'],
  javkhaanhun:['tamachag', 'davaajav', 'khokkutsai'],
  tengis:['ankhbayar'], ankhbayar:['tengis'],
};
const linkedTo = id => [...new Set([...[...PAIRS, ...FRIENDS].filter(p => p.includes(id)).map(p => p.find(x => x !== id)), ...(SEES_BIRTHDAY[id] || [])])];
// Anniversaires de PNJ proches (enfants…), affichés sur les fiches indiquées.
const PNJ_BIRTHDAYS = [
  { name:'Shirkhegtei', date:[7, 30], for:['tamachag', 'taiga'] },   // fille de Tamachag et Taiga, née le 30 août
  { name:'Ushuaia', date:[6, 22], for:['davaajav'] },               // 22 juillet
];
// Né un 29 février : fêté le 28 février les années non bissextiles.
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const bdayOn = ([m, day], d) => d.getMonth() === m && (d.getDate() === day || (m === 1 && day === 29 && !isLeap(d.getFullYear()) && d.getDate() === 28));
const birthdaysOn = (id, d) => [...[id, ...linkedTo(id)].filter(x => BIRTHDAYS[x] && bdayOn(BIRTHDAYS[x], d)).map(x => [nameOf(x), BIRTHDAYS[x]]),
    ...PNJ_BIRTHDAYS.filter(b => b.for.includes(id) && bdayOn(b.date, d)).map(b => [b.name, b.date])]
  .map(([n, [m, day]]) => 'Anniversaire ' + (/^[aeiouéè]/i.test(n) ? "d'" : 'de ') + n + (day !== d.getDate() ? ` (${day} en réalité)` : ''));
const specialDays = (c, d, rec) => [...khurdanDays(c, d), ...birthdaysOn(c.id, d), ...(f => f ? [f.name] : [])(festivalFor(c, d, rec))];

// ---------- États du jour : physique et mental ----------
// « En forme » exclut les autres états physiques ; Bon moral / Petit moral et Flemme / Productif s'excluent.
const PHYS = ['En forme', 'Fatigue', 'Douleur', 'Maladie', 'État second', 'En manque'];
const MENTAL = ['Bon moral', 'Petit moral', 'Nervosité', 'Inspiré', 'Flemme', 'Productif', 'Esprit travaillé'];
const MORAL = ['Bon moral', 'Petit moral'];
const MENTAL_EXCL = [MORAL, ['Flemme', 'Productif']];
// Chaque état coché a un champ de précision ; ces exemples s'affichent dans le champ.
const STATE_HINT = { 'Douleur':'blessure, articulation, nuit rigoureuse…', 'État second':"consommation d'alcool, de stupéfiant…",
  'En manque':'faim, sommeil, sexe, alcool, drogue…', 'Nervosité':'anxiété, stress, tension…', 'Esprit travaillé':'par le travail, la situation, une dispute…' };
// Libellés accordés selon le genre du personnage (config : gender).
const isFem = id => C.find(c => c.id === id)?.gender === 'f';
const FEM_LABEL = { 'Éprouvé de la nuit':'Éprouvée de la nuit', 'Inspiré':'Inspirée', 'Productif':'Productive', 'A été agité':'A été agitée' };
const physLabel = (id, p) => isFem(id) && FEM_LABEL[p] || p;
const stateText = (id, p, notes) => physLabel(id, p) + (notes?.[p] ? ` (${notes[p]})` : '');
const statesLine = (id, list, notes, ico) => list?.length ? `<p class="where">${icon(ico)}<span>${esc(list.map(p => stateText(id, p, notes)).join(', '))}</span></p>` : '';

// ---------- Arcs narratifs (durent au-delà d'une journée) ----------
let arcSeq = 1;
const ARCS = {};   // id → arcs ; vide au départ
const arcsOf = id => (ARCS[id] ||= []);

// ---------- Historique (exemple généré pour l'aperçu) ----------
const MOODS = ['Serein', 'Fatigué mais satisfait', 'Tendu', 'Joyeux', 'Pensif', 'Irritable', 'Nostalgique', 'Déterminé',
  'Tendre', 'Inquiet', 'Plein d\'entrain', 'Mélancolique', 'Agacé par la météo', 'Apaisé'];
// Humeurs d'exemple accordées au genre du personnage.
const MOOD_FEM = { 'Serein':'Sereine', 'Fatigué mais satisfait':'Fatiguée mais satisfaite', 'Tendu':'Tendue', 'Joyeux':'Joyeuse',
  'Pensif':'Pensive', 'Déterminé':'Déterminée', 'Inquiet':'Inquiète', "Plein d'entrain":"Pleine d'entrain",
  'Agacé par la météo':'Agacée par la météo', 'Apaisé':'Apaisée' };
const MOOD_MASC = Object.fromEntries(Object.entries(MOOD_FEM).map(([m, f]) => [f, m]));
const moodFor = (id, m) => isFem(id) ? MOOD_FEM[m] || m : m;
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const allActs = c => Object.values(c.acts).flat();
const dayRecord = (c, d) => {
  const s = state[c.id], city = defaultCity(c.id);
  const cond = city ? (() => { const tp = tempAt(city, d); return { ...cityWeather(city, tp, d), tp }; })() : null;
  if (sameDay(d, rpDay)) {
    const filled = s.done || s.mood || s.checked.size || rpPlayed[c.id] || s.trip;
    return filled ? { rp: rpPlayed[c.id] || null, mood: s.mood, acts: [...s.checked], slots: s.slots, place: s.places.size ? [...s.places][0] : '', region: s.region || homeRegion(c.id),
      cond, hot: nightOf(c.id).hot, with: nightOf(c.id).with || null, trip: !!s.trip, tripInfo: s.trip ? { from: s.trip.from.region, to: s.trip.to.region, modes: [...(s.trip.modes || [])], minutes: s.trip.minutes || 0, reason: s.trip.reason || '' } : null,
      phys: [...(s.phys || [])], mental: [...(s.mental || [])], nightStates: [...(s.nightStates || [])], nightNote: s.nightNote || '', nightNotes: { ...(s.nightNotes || {}) }, calmWith: calmWithOf(c.id), faits: s.faits || '', notes: { ...(s.stateNotes || {}) }, withActs: { ...(s.withActs || {}) }, real: true } : null;
  }
  if (d > rpDay) return null;
  const e0 = HISTORY[c.id]?.[keyOf(d)];
  // Jouée en RP : notée sur sa fiche, ou sur celle de son partenaire de jeu (la sienne a pu ne pas être enregistrée)
  const rp = e0?.rp || C.find(x => x.id !== c.id && HISTORY[x.id]?.[keyOf(d)]?.rp === c.id)?.id || null;
  if (!rp && (!e0 || !(e0.done || e0.mood || e0.checked?.size || e0.checked?.length || e0.trip))) return null;
  const e = e0 || {};
  return { rp, mood: e.mood || '', acts: [...(e.checked || [])].filter(a => a !== 'Voyage'), slots: e.slots || {}, place: [...(e.places || [])][0] || '', region: e.region || homeRegion(c.id),
    cond, hot: !publicView && !!e.night?.hot, with: e.night?.with || null, trip: !!e.trip,
    tripInfo: e.trip ? { from: e.trip.from?.region, to: e.trip.to?.region, modes: [...(e.trip.modes || [])], minutes: e.trip.minutes || 0, reason: e.trip.reason || '' } : null,
    phys: [...(e.phys || [])].filter(p => !MORAL.includes(p)), mental: [...(e.mental || []), ...[...(e.phys || [])].filter(p => MORAL.includes(p))],
    notes: e.stateNotes || {}, nightStates: [...(e.nightStates || [])], nightNote: e.nightNote || '', nightNotes: e.nightNotes || {}, calmWith: e.calmWith || null, withActs: e.withActs || {}, intime: e.intime || '', nefaste: e.nefaste || '', faits: e.faits || '', intimeWith: [...(e.intimeWith || [])], real: true };
};
// Journées enregistrées, par personnage puis par date (clé keyOf) — remplies par sync.js.
const HISTORY = {};
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const tally = arr => Object.entries(arr.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]);
// Nuit chaude d'un personnage un jour donné : celle de sa fiche, ou celle cochée par son ou sa partenaire
// (la fiche du partenaire suffit, même si la sienne n'a pas été remplie ce jour-là).
const nightOn = (c, d) => {
  if (publicView) return null;
  const r = dayRecord(c, d); if (r?.hot) return { with: r.with };
  if (d > rpDay || sameDay(d, rpDay) || typeof HISTORY === 'undefined') return null;
  const k = keyOf(d), n = id => HISTORY[id]?.[k]?.night;
  const p = C.find(x => x.id !== c.id && n(x.id)?.hot && n(x.id).with === c.id);
  return p ? { with: p.id } : null;
};
const statsFor = (c, days) => {
  const recs = days.map(d => [d, dayRecord(c, d)]).filter(([, r]) => r);
  const temps = recs.filter(([, r]) => r.cond).map(([d, r]) => ({ d, max: r.cond.tp.max, min: r.cond.tp.min }));
  return {
    filled: recs.length, total: days.filter(d => d <= rpDay).length,
    acts: tally(recs.flatMap(([, r]) => r.acts)).slice(0, 3),
    places: tally(recs.map(([, r]) => r.place).filter(Boolean)).slice(0, 3),
    moods: tally(recs.map(([, r]) => r.mood).filter(Boolean)).slice(0, 2),
    weather: tally(recs.filter(([, r]) => r.cond).map(([, r]) => r.cond.label)).slice(0, 2),
    hottest: temps.reduce((a, b) => !a || b.max > a.max ? b : a, null),
    coldest: temps.reduce((a, b) => !a || b.min < a.min ? b : a, null),
    nights: days.filter(d => nightOn(c, d)).length, trips: recs.filter(([, r]) => r.trip).length,
    phys: tally(recs.flatMap(([, r]) => r.phys.map(p => physLabel(c.id, p)))).slice(0, 2),
    mental: tally(recs.flatMap(([, r]) => (r.mental || []).map(p => physLabel(c.id, p)))).slice(0, 2),
  };
};
// Wrap annuel : proposé (notification + envoi Discord) à partir du 28 décembre.
let simulateWrapDay = false;   // aperçu secret de l'admin : simuler le 28 décembre
// Surprise : avant le 28 décembre, rien ne laisse deviner le wrap. Seul l'aperçu secret
// (lien terminé par #apercu-wrap) permet à Nono de le tester.
const wrapVisible = () => wrapReady() || (isAdminMe() && (() => { try { return location.hash === '#apercu-wrap'; } catch { return false; } })());
// Le wrap est disponible du 28 décembre au 9 janvier ; en janvier, il porte sur l'année écoulée.
// Ouverture avancée au 27 décembre à 14 h (heure de Paris), fermeture le 10 janvier à 5 h. Calculé à chaque appel,
// pour qu'une page restée ouverte voie le wrap apparaître sans être rechargée.
const wrapOpenNow = () => { const n = Date.now(), d = new Date(n - 5 * 3600e3);
  return (d.getMonth() === 11 && (d.getDate() >= 28 || n >= Date.parse(`${d.getFullYear()}-12-27T14:00:00+01:00`))) || (d.getMonth() === 0 && d.getDate() <= 9); };
const wrapReady = () => simulateWrapDay || wrapOpenNow();
const wrapYear = () => rpDay.getMonth() === 0 ? rpDay.getFullYear() - 1 : rpDay.getFullYear();
const wrapBanner = (onClick) => wrapReady() ? `<div class="wrap-banner">${icon('star')}<div><b>Et si on revivait cette année ?</b>
  <span>Les wraps ${wrapYear()} sont prêts et ont été envoyés sur Discord.</span></div>${onClick}</div>` : '';
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const fmtDay = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
const listOf = pairs => pairs.length ? pairs.map(([k, n]) => `${esc(k)} <small>×${n}</small>`).join(', ') : '—';

// ---------- Wrap : statistiques amusantes ----------
const DIST = { // distances « éorzéennes » entre régions, en km (estimation fantaisiste)
  'eorzea-ilsabard':1500, 'eorzea-othard':6000, 'eorzea-thavnair':4000, 'eorzea-tural':8000,
  'ilsabard-othard':5000, 'ilsabard-thavnair':3500, 'ilsabard-tural':9000,
  'othard-thavnair':4500, 'othard-tural':7000, 'thavnair-tural':9000 };
const distOf = (a, b) => !a || !b ? 0 : a === b ? 300 : DIST[a + '-' + b] || DIST[b + '-' + a] || 2000;
const STOP = new Set(['mais', 'avec', 'pour', 'dans', 'plus', 'très', 'tout', 'bien', 'après', 'cette', 'entre', 'encore']);
const MOOD_COLORS = { Serein:'#7fb3a6', Joyeux:'#e7c35a', "Plein d'entrain":'#f0a35c', Tendre:'#e38fa8', Apaisé:'#8fc3d8', Pensif:'#9a9cc9',
  Nostalgique:'#a98bbf', Déterminé:'#c96f4a', Tendu:'#b86060', Irritable:'#c0504d', Inquiet:'#8a7f9e', Mélancolique:'#6f7fa6',
  'Fatigué mais satisfait':'#b5a37c', 'Agacé par la météo':'#7d8b8f' };
const SEASONS = ['hiver', 'hiver', 'printemps', 'printemps', 'printemps', 'été', 'été', 'été', 'automne', 'automne', 'automne', 'hiver'];
const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
const wrapExtras = (c, y) => {
  const fem = isFem(c.id), e = fem ? 'e' : '';
  const days = Array.from({ length:366 }, (_, i) => new Date(y, 0, 1 + i)).filter(d => d.getFullYear() === y && d <= rpDay);
  const recs = days.map(d => [d, dayRecord(c, d)]);
  const filled = recs.filter(([, r]) => r);
  // série la plus longue
  let best = 0, run = 0; recs.forEach(([, r]) => { run = r ? run + 1 : 0; best = Math.max(best, run); });
  // mot de l'année
  const words = tally(filled.flatMap(([, r]) => (r.mood || '').toLowerCase().match(/[a-zàâçéèêëîïôûùüÿœ']{4,}/g) || []).filter(w => !STOP.has(w)));
  // périodes de la journée
  const slotIds = filled.flatMap(([, r]) => Object.values(r.slots || {}).flat());
  const late = slotIds.filter(x => x === 'soir' || x === 'nuit').length, early = slotIds.filter(x => x === 'aube' || x === 'matin').length;
  // mois et saison
  const byMonth = tally(filled.map(([d]) => d.getMonth()));
  const bestMonth = byMonth.length ? +byMonth[0][0] : null;
  const seasons = tally(filled.map(([d]) => SEASONS[d.getMonth()]));
  // voyages
  const trips = filled.filter(([, r]) => r.tripInfo).map(([, r]) => r.tripInfo);
  const km = trips.reduce((a, t) => a + distOf(t.from, t.to), 0);
  const modes = tally(trips.flatMap(t => t.modes));
  const regions = new Set(filled.map(([, r]) => r.region).filter(Boolean));
  trips.forEach(t => { regions.add(t.from); regions.add(t.to); });
  const zones = new Set(filled.map(([, r]) => ZONE_OF[r.place] || PLACE_REGION[r.place]).filter(Boolean));
  const homeDays = filled.filter(([, r]) => !r.region || r.region === homeRegion(c.id)).length;
  // météo
  const withCond = filled.filter(([, r]) => r.cond);
  const rain = withCond.filter(([, r]) => ['Pluie', 'Orages'].includes(r.cond.label)).length;
  const snow = withCond.filter(([, r]) => ['Neige', 'Blizzard'].includes(r.cond.label)).length;
  const hot = withCond.reduce((a, [d, r]) => !a || r.cond.tp.max > a.t ? { t:r.cond.tp.max, d, where:r.place } : a, null);
  // liens
  const names = tally(filled.flatMap(([, r]) => r.acts.flatMap(a => [...(a.match(/(?:avec|de|à) ([A-ZÉ][\wéèï'-]+)/g) || []).map(m => m.replace(/^(avec|de|à) /, '')), ...withOf(r.withActs, a).map(nameOf)])
    .filter(n => !['Rhalgr', 'Werlyt', 'Bazar', 'Gridania', 'Ala', 'Rocasternes', 'Khurdans', 'Ul', 'La'].includes(n))));
  const nightsByMonth = tally(filled.filter(([, r]) => r.hot).map(([d]) => d.getMonth()));
  // fêtes et jours spéciaux
  const fests = new Set(filled.map(([d, r]) => festivalFor(c, d, r)?.name).filter(Boolean));
  const bdays = filled.filter(([d]) => birthdaysOn(c.id, d).length).length;
  const khurdan = filled.flatMap(([d]) => khurdanDays(c, d));
  // humour
  const physAll = filled.flatMap(([, r]) => r.phys);
  const drunk = physAll.filter(x => x === 'Ivresse').length, hurt = physAll.filter(x => x === 'Blessure').length;
  const curfew = c.groups.includes('Khurdans') && !(EVENTS[0].except || []).includes(c.id) ? filled.filter(([d]) => d >= new Date(y, 9, 1)).length : 0;
  const actCount = tally(filled.flatMap(([, r]) => r.acts));
  const neglected = allActs(c).filter(a => !actCount.some(([k]) => k === a));
  const low = actCount.length && actCount[actCount.length - 1][1] <= actCount[0][1] / 4 ? actCount[actCount.length - 1] : null;
  const least = neglected.length ? [neglected[0], 0] : low;
  // frise des humeurs : humeur dominante de chaque mois
  const frieze = Array.from({ length:12 }, (_, m) => { const t = tally(filled.filter(([d]) => d.getMonth() === m).map(([, r]) => r.mood).filter(Boolean)); return t[0]?.[0] || null; });
  // titre de l'année
  const ratioHome = pct(homeDays, filled.length);
  const signature = { tamachag:'Le Khan infatigable', davaajav:"L'Archéologue", ankhbayar:'Le Chasseur exilé' };
  const title = drunk >= 8 ? (fem ? 'La Fêtarde' : 'Le Fêtard')
    : trips.length >= 6 ? (fem ? "L'Aventurière" : "L'Aventurier")
    : ratioHome >= 85 ? (fem ? 'La Casanière' : 'Le Casanier')
    : signature[c.id] || "L'Insaisissable";
  const partner = pairOf(c.id)?.find(x => x !== c.id) || null;
  return { fem, filled, best, word: words[0]?.[0] || null, late, early, slotsTotal: slotIds.length,
    first: filled[0], last: filled[filled.length - 1], bestMonth, season: seasons[0]?.[0],
    trips, km, mode: modes[0]?.[0], regions, zones, ratioHome, rain, snow, hot,
    duo: names[0] || null, nightsMonth: nightsByMonth[0] ? [+nightsByMonth[0][0], nightsByMonth[0][1]] : null,
    fests, bdays, khurdan, drunk, hurt, curfew, least, frieze, title, partner };
};
// Duo le plus chaud de l'année, toutes paires confondues.
const hotDuoCache = {};
// Temps de voyage cumulé dans l'année (minutes renseignées dans la section Voyage).
const travelTime = (c, y) => Array.from({ length:366 }, (_, i) => new Date(y, 0, 1 + i)).filter(d => d.getFullYear() === y && d <= rpDay)
  .reduce((a, d) => a + (dayRecord(c, d)?.tripInfo?.minutes || 0), 0);
// Palme du plus grand voyageur / de la plus grande voyageuse : tous personnages confondus (mise en cache avec le duo).
const topTraveler = y => hotDuoCache['travel:' + y] ||= C.map(c => ({ id: c.id, min: travelTime(c, y) })).filter(x => x.min > 0).sort((a, b) => b.min - a.min)[0] || null;
const travelerTitle = id => isFem(id) ? 'Plus grande voyageuse' : 'Plus grand voyageur';
const hottestDuo = y => hotDuoCache[y + (publicView ? ':pub' : '')] ||= PAIRS.map(p => {
  const days = Array.from({ length:366 }, (_, i) => new Date(y, 0, 1 + i)).filter(d => d.getFullYear() === y && d <= rpDay);
  const n = days.filter(d => p.some(id => { const r = dayRecord(C.find(c => c.id === id), d); return r?.hot && (!r.with || p.includes(r.with)); })).length;   // nuits passées ensemble
  return { pair:p, n };
}).sort((a, b) => b.n - a.n)[0];
// Duel sous les draps (wrap de Taiga) : qui a passé le plus de nuits chaudes avec elle ?
const nightPartners = (c, x) => [...new Set(x.filled.filter(([, r]) => r.hot).map(([, r]) => r.with || partnerOf(c.id)).filter(Boolean))];
const battleHtml = (c, x) => {
  const fem = isFem(c.id), hotDays = x.filled.filter(([, r]) => r.hot);
  // Rivaux : toutes les personnes indiquées dans « La nuit » au fil de l'année.
  const rivals = nightPartners(c, x);
  const counts = rivals.map(id => ({ id, n: hotDays.filter(([, r]) => (r.with || partnerOf(c.id)) === id).length,
    rough: hotDays.filter(([, r]) => (r.with || partnerOf(c.id)) === id && (r.phys.includes('Éprouvé de la nuit') || (r.phys.includes('Douleur') && /nuit/i.test(r.notes?.Douleur || '')))).length }));
  const [ra, rb] = [...counts].sort((p, q) => q.rough - p.rough);
  const total = counts.reduce((a, b) => a + b.n, 0) || 1;
  const [a, b] = [...counts].sort((p, q) => q.n - p.n);
  const tie = a.n === b.n;
  // Genre des rivaux : celui de la fiche pour un personnage, sinon le sexe opposé au personnage (amantes / amants).
  const L = k => esc(whoLabel(k.id)), F = k => isChar(k.id) ? isFem(k.id) : !fem;
  const de = n => (/^[aeiouéèh]/i.test(n) ? "d'" : 'de ') + n;
  return `<h3 class="wrap-sec">Duel sous les draps</h3>
    <div class="battle">
      ${counts.map(k => `<div class="battle-row ${!tie && k.id === a.id ? 'win' : ''}"><span>${L(k)}</span>
        <div class="bar"><i style="width:${Math.round(k.n * 100 / total)}%"></i></div><b>${k.n}</b></div>`).join('')}
      ${tie ? `<p class="battle-joke">Égalité parfaite. ${c.name} ne choisit pas : ${fem ? 'elle' : 'il'} collectionne.</p>` : `
      <p class="battle-joke">${L(a)} remporte la couche haut la main : avec ${F(a) ? 'elle' : 'lui'}, les nuits ${de(c.name)} ont tourné au brasier.</p>
      <p class="battle-joke">${a.n >= b.n * 2 ? 'On voit vite qui lui offrait les meilleurs orgasmes…' : `${L(b)} talonne de près : la course aux orgasmes reste ouverte…`}</p>`}
      <h4 class="battle-sub">Lendemains éprouvants</h4>
      ${counts.map(k => `<div class="battle-row ${ra.rough > rb.rough && k.id === ra.id ? 'win' : ''}"><span>${L(k)}</span>
        <div class="bar"><i style="width:${Math.round(k.rough * 100 / Math.max(1, ra.rough))}%"></i></div><b>${k.rough}</b></div>`).join('')}
      <p class="battle-joke">${ra.rough === rb.rough ? `Personne ne ${fem ? 'la' : 'le'} ménage plus que l'autre : match nul, et des courbatures pour tout le monde.`
        : `Mention spéciale à ${L(ra)}, ${F(ra) ? 'celle' : 'celui'} ${fem ? 'qui lui a le plus fait trembler les jambes' : 'qui a le plus vidé ses réserves'} : ${ra.rough} réveil${ra.rough > 1 ? 's' : ''} « ${physLabel(c.id, 'Éprouvé de la nuit').toLowerCase()} ».${ra.n < a.n ? ' Moins souvent, mais plus fort.' : ''}`}</p>
    </div>`;
};
const faceStats = (c, y) => { const x = wrapExtras(c, y); return { name:c.name, days:x.filled.length, trips:x.trips.length, km:x.km, nights:x.filled.filter(([, r]) => r.hot).length, top: tally(x.filled.flatMap(([, r]) => r.acts))[0]?.[0] || '—' }; };
const wrapExtrasHtml = (c, y) => {
  const x = wrapExtras(c, y), lateRatio = pct(x.late, x.late + x.early);
  const card = (label, value, small = '') => `<div class="fx"><span class="fx-label">${label}</span><b>${value}</b>${small ? `<small>${small}</small>` : ''}</div>`;
  const p = x.partner && C.find(k => k.id === x.partner);
  const ps = p ? faceStats(p, y) : null, me = p ? faceStats(c, y) : null;
  return `
    <div class="wrap-title"><span>Titre de l'année</span><b>${x.title}</b></div>
    <h3 class="wrap-sec">Records</h3>
    <div class="fx-grid">
      ${card('Plus longue série', x.best + ' jours', "d'affilée")}
      ${x.word ? card("Mot de l'année", '« ' + esc(x.word) + ' »') : ''}
      ${x.slotsTotal ? card(lateRatio >= 50 ? 'Oiseau de nuit' : 'Lève-tôt', (lateRatio >= 50 ? lateRatio : 100 - lateRatio) + ' %', lateRatio >= 50 ? 'de ses activités le soir ou la nuit' : "de ses activités à l'aube ou le matin") : ''}
      ${(j => j ? card('Malbouffe de l\'année', esc(j[0]), `commandé ${j[1]} fois`) : '')(RANDOM_ACTS[JUNK_ACT] && allActs(c).includes(JUNK_ACT) ? junkOfYear(c, y)[0] : null)}
      ${x.bestMonth !== null ? card('Mois le plus rempli', MONTHS[x.bestMonth], 'saison préférée : ' + x.season) : ''}
    </div>
    ${x.first ? `<div class="mood-pair"><div><span>Premier mood</span><q>${esc(x.first[1].mood)}</q><small>${fmtDay(x.first[0])}</small></div>
      <div><span>Dernier mood</span><q>${esc(x.last[1].mood)}</q><small>${fmtDay(x.last[0])}</small></div></div>` : ''}
    <h3 class="wrap-sec">Voyages et météo</h3>
    <div class="fx-grid">
      ${card('Distance parcourue', x.km.toLocaleString('fr-FR') + ' km', x.mode ? 'surtout en ' + x.mode.toLowerCase() : 'sans quitter sa région')}
      ${(tt => tt ? card('Temps de voyage', fmtDur(tt), x.trips.length + ' voyage' + (x.trips.length > 1 ? 's' : '') + ' dans l\'année') : '')(travelTime(c, y))}
      ${(w => !w ? '' : w.id === c.id ? card('🏆 ' + travelerTitle(c.id), 'de l\'année', 'Palme décernée : ' + fmtDur(w.min) + ' sur les routes')
        : card(travelerTitle(w.id) + ' de l\'année', esc(nameOf(w.id)), fmtDur(w.min) + ' de voyage'))(topTraveler(y))}
      ${card('Régions visitées', x.regions.size, x.zones.size + ' zones et lieux distincts')}
      ${card('Chez soi', x.ratioHome + ' %', 'des journées dans sa région')}
      ${card('Sous la pluie', x.rain + ' jours', x.snow ? x.snow + ' jours de neige' : '')}
      ${x.hot ? card('Plus grosse chaleur', deg(x.hot.t), `le ${fmtDay(x.hot.d)}${x.hot.where ? ' à ' + esc(x.hot.where) : ''}`) : ''}
    </div>
    <h3 class="wrap-sec">Liens et fêtes</h3>
    <div class="fx-grid">
      ${x.duo ? card("Duo de l'année", esc(x.duo[0]), x.duo[1] + ' moments partagés') : ''}
      ${(h => h && h.n && h.pair.includes(c.id) && seesNights(c.id) ? `<div class="fx hot-duo">${icon('lips')}<span class="fx-label">Duo le plus chaud de l'année</span><b>${h.pair.map(nameOf).join(' & ')}</b><small>${h.n} nuits torrides, record toutes fiches confondues</small><em class="cheer">Bravo les petits coquins</em></div>` : '')(hottestDuo(y))}
      ${x.nightsMonth && seesNights(c.id) ? card('Mois le plus torride', MONTHS[x.nightsMonth[0]], x.nightsMonth[1] + ' nuits chaudes') : ''}
      ${x.fests.size ? card('Fêtes vécues', x.fests.size, [...x.fests].slice(0, 3).join(', ')) : ''}
      ${x.bdays ? card('Anniversaires fêtés', x.bdays) : ''}
      ${x.khurdan.length ? card('Grands jours khurdans', x.khurdan.length + ' jours', [...new Set(x.khurdan.map(k => k.startsWith('Départ') ? 'transhumances' : k))].join(', ')) : ''}
    </div>
    ${hasHot(c.id) && seesNights(c.id) && nightPartners(c, x).length >= 2 ? battleHtml(c, x) : ''}
    ${huntYearHtml(c, x)}
    <h3 class="wrap-sec">Météo intérieure</h3>
    <div class="frieze">${x.frieze.map((mo, i) => `<span style="background:${mo ? MOOD_COLORS[mo] || MOOD_COLORS[MOOD_MASC[mo]] || '#888' : 'transparent'}" title="${MONTHS[i]} : ${mo ? esc(mo) : '—'}"><i>${MONTHS[i][0].toUpperCase()}</i></span>`).join('')}</div>
    <p class="reserved frieze-legend">${x.frieze.map((mo, i) => mo ? `${MONTHS[i].slice(0, 4)}. ${esc(mo).toLowerCase()}` : '').filter(Boolean).slice(0, 4).join(' · ')}…</p>
    <h3 class="wrap-sec">Mosaïque</h3>
    <div class="mosaic">${MONTHS.map((mo, i) => `<span><i>${mo.slice(0, 3)}.</i></span>`).join('')}</div>
    <p class="reserved">Dans l'appli, chaque case affichera une capture du mois.</p>
    ${ps ? `<h3 class="wrap-sec">Face-à-face</h3>
      <table class="duel"><thead><tr><th></th><th>${esc(me.name)}</th><th>${esc(ps.name)}</th></tr></thead><tbody>
        <tr><th>Journées</th><td>${me.days}</td><td>${ps.days}</td></tr>
        <tr><th>Voyages</th><td>${me.trips}</td><td>${ps.trips}</td></tr>
        <tr><th>Kilomètres</th><td>${me.km.toLocaleString('fr-FR')}</td><td>${ps.km.toLocaleString('fr-FR')}</td></tr>
        <tr><th>Activité phare</th><td>${esc(me.top)}</td><td>${esc(ps.top)}</td></tr></tbody></table>` : ''}
    ${`<h3 class="wrap-sec">Les petites hontes</h3>
    <ul class="shames">
      ${x.drunk ? `<li>A fini ivre ${x.drunk} fois.</li>` : `<li>Pas une seule ivresse. Exemplaire, ou très discret${x.fem ? 'e' : ''}.</li>`}
      ${x.hurt ? `<li>${x.hurt} blessure${x.hurt > 1 ? 's' : ''} au compteur.</li>` : ''}
      ${x.curfew ? `<li>${x.curfew} jours de couvre-feu subis à l'Iloh.</li>` : ''}
      ${x.least ? `<li>Activité la plus négligée : « ${esc(x.least[0])} », ${x.least[1]} fois. ${c.name}, voyons.</li>` : ''}
    </ul>`}`;
};

// ---------- Onglets de la fiche : Journée / Historique / Fiche ----------
const tabsHtml = id => `<div class="tabs" role="tablist">
  <button type="button" role="tab" data-view="day" aria-selected="${!['history', 'fiche', 'liens'].includes(state[id].view)}">Journée</button>
  <button type="button" role="tab" data-view="history" aria-selected="${state[id].view === 'history'}">Historique</button>
  <button type="button" role="tab" data-view="fiche" aria-selected="${state[id].view === 'fiche'}">Fiche</button>
  <button type="button" role="tab" data-view="liens" aria-selected="${state[id].view === 'liens'}">Liens</button>
  <button type="button" role="tab" data-yurt-of="${id}" aria-selected="false">Yourte</button>${id === SHAMAN ? `
  <button type="button" role="tab" data-shagai-open="" aria-selected="false">Shagaï</button>` : ''}${id === LOGI_CHAR ? `
  <button type="button" role="tab" data-go="logistique" aria-selected="false">Logistique${logiOpen() ? ` <span class="badge">${logiOpen()}</span>` : ''}</button>` : ''}${id === POT_CHAR ? `
  <button type="button" role="tab" data-go="potions" aria-selected="false">Potions${potOrdersOpen() ? ` <span class="badge">${potOrdersOpen()}</span>` : ''}</button>` : ''}${id === HUNT_MASTER ? `
  <button type="button" role="tab" data-go="chasse" aria-selected="false">Maître de chasse</button>` : ''}</div>`;
const bindTabs = id => document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
  state[id].view = b.dataset.view; renderChar(id); window.scrollTo({ top:0 }); if (b.dataset.view === 'liens') openLinks();
}));

// ---------- Fiche de personnage (onglet « Fiche ») : même modèle que les Fiches RP de Nono ----------
// Rangée à côté des journées : days/{perso}/months/fiche (textes) et days/{perso}/months/fiche~{clé} (une image par document).
// Lue par tous les joueurs, écrite seulement par le joueur du personnage (règles des journées), y compris pour les
// personnages recopiés de Journée RP : la recopie ne touche jamais à ces documents.
const FICHES = {}, FP_IMG = {};       // id → fiche (null : jamais remplie) ; « id/clé » → image
const fpEdit = new Set(), fpOpen = new Set(), fpDirty = {}, fpTimer = {};
const canFiche = id => playerOf(id) === me;
const FP_GAL_MAX = 12;
// Tuto de remplissage de la « Fiche de jeu » (Google Docs) : lien ouvert par le bouton « ? ». Vide : le bouton est là, mais n'ouvre rien.
const FP_TUTO = 'https://docs.google.com/document/d/1OvyB27yX_A2pX0HIoK67exDa6-rhruyPQm4NjwMZFZs/edit?usp=sharing';
const fpTuto = () => FP_TUTO ? `<a class="fp-tuto" href="${esc(FP_TUTO)}" target="_blank" rel="noopener noreferrer" aria-label="Tuto : remplir la fiche de jeu" data-tip="Tuto">?</a>`
  : '<button type="button" class="fp-tuto" aria-label="Tuto : bientôt disponible" data-tip="Tuto">?</button>';
// ==== Règles des fiches de jeu : calcul des bonus (code commun : Iloh Khurdan, Fiches RP, Chasse aux Yokais) ====
// Aptitude : +50 par point. Compétence et arme : apprenti +100, amateur +200, spécialiste +300. Résistance : (+) +100, (++) +300. Malus : −300.
// Le bonus est toujours recalculé d'après les points ou le niveau. Fiches d'avant, sans niveau : l'ancien barème (+100, +300, +500) dit lequel c'était.
const REGLE = (() => {
  const s = v => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '', num = v => { const m = /[-+−–]?\s*\d+/.exec(s(v)); return m ? +m[0].replace(/[−–]/, '-').replace(/\s/g, '') : null; };
  const NIV = ['', 'Apprenti · 1 pt', 'Amateur · 2 pts', 'Spécialiste · 3 pts'], ANCIEN = { 100: 1, 300: 2, 500: 3 };
  const lu = v => /sp[ée]cialiste/i.test(v) ? 3 : /amateur/i.test(v) ? 2 : /apprenti/i.test(v) ? 1 : 0;
  const niv = r => lu(s(r.d)) || lu(s(r.v)) || ANCIEN[num(r.v)] || 0;
  const points = p => { const m = /^\s*\d+(\s*\+\s*\d+)*/.exec(s(p)); return m ? m[0].split('+').reduce((a, x) => a + +x, 0) : null; };   // « 2 + 1 pts » : 3
  const texte = n => n === null ? '' : n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
  return { texte, resistances: ['Physique', 'Survie', 'Magie', 'Mental', 'Chaleur', 'Froid', 'Sang-froid'],
    aptitude: x => { const p = points(x?.p); return p === null ? num(x?.v) : p * 50; },
    points: x => { if (s(x?.p).trim()) return s(x.p); const v = num(x?.v); return v === null || v < 0 || v % 50 ? '' : `${v / 50} pt${v > 50 ? 's' : ''}`; },
    niveau: (k, r) => s(r.d).trim() || (k === 'resist' ? '' : NIV[niv(r)]),
    valeur: (k, r) => k === 'malus' ? -300 : k === 'resist' ? (/\+\s*\+/.test(s(r.d)) ? 300 : /\+/.test(s(r.d)) ? 100 : num(r.v)) : k === 'comp' || k === 'armes' ? (niv(r) * 100 || num(r.v)) : num(r.v),
    // Choix proposés : [valeur enregistrée, texte]. Un niveau écrit autrement avant reste proposé tel quel.
    choix(k, r) { const L = k === 'resist' ? ['(+)', '(++)'] : [...NIV.slice(1), ...(k === 'comp' ? ['Apprenti · racial', 'Amateur · racial', 'Spécialiste · racial'] : [])], now = this.niveau(k, r);
      return [['', 'Choisir'], ...(now && !L.includes(now) ? [now, ...L] : L).map(d => [d, [d, texte(this.valeur(k, d === now ? r : { d }))].filter(Boolean).join(' · ')])]; } };
})();
// ==== Fin du code commun : règles des fiches de jeu ====
const FP_STATS = [['con', 'Constitution', '#4f7fe0'], ['for', 'Force', '#e0794f'], ['dex', 'Dextérité', '#9bc46a'], ['agi', 'Agilité', '#e3a24f'],
  ['int', 'Intelligence', '#a08ee6'], ['eru', 'Magie', '#8cc8d0'], ['cha', 'Charisme', '#d98aab']];   // « eru » : clé d'avant (Érudisme), gardée
const FP_SVG = {
  coeur: '<svg class="fp-coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.6C1 10.2 1.4 6.3 4.3 4.7 6.9 3.3 10 4.2 12 6.6c2-2.4 5.1-3.3 7.7-1.9 2.9 1.6 3.3 5.5.9 7.9Z"/></svg>',
  brise: '<svg class="fp-coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.6C1 10.2 1.4 6.3 4.3 4.7 6.9 3.3 10 4.2 12 6.6c2-2.4 5.1-3.3 7.7-1.9 2.9 1.6 3.3 5.5.9 7.9Z"/><path d="M12 6.4 10.4 10l2.6 2.6-2 3.4 1 5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  yourte: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 20.4v-5.2c0-.8.4-1.5 1.1-1.9L12 8.4l8.3 4.9c.7.4 1.1 1.1 1.1 1.9v5.2Z" fill="currentColor"/><path d="M10.6 8.8 12 6.2l1.4 2.6Z" fill="currentColor"/><path d="M12 6.2V3.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M2.6 15.6h18.8" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".8"/><path d="M10.3 20.4v-3.1a1.7 1.7 0 0 1 3.4 0v3.1Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  etal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 9.6 5 5.4h14l2.6 4.2Z" fill="currentColor"/><path d="M2.4 9.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6Z" fill="currentColor"/><path d="M8.4 5.4 7.8 9.6M12 5.4v4.2M15.6 5.4l.6 4.2" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1"/><path d="M4 11.2v9.4M20 11.2v9.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><rect x="5.8" y="15.6" width="12.4" height="2.2" rx=".4" fill="currentColor"/><circle cx="8.6" cy="14.4" r="1.2" fill="currentColor"/><circle cx="12" cy="14.2" r="1.4" fill="currentColor"/><path d="M14.6 15.6l1.2-2.6 1.2 2.6Z" fill="currentColor"/><path d="M1.6 20.6h20.8" stroke="currentColor" stroke-width=".8" opacity=".5"/></svg>',
  temple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 19 7 8.6l3.2 5.4L14.4 6l8 13Z" fill="currentColor" opacity=".45"/><path d="M8.6 13.2c2 .4 4.6.4 6.8 0-.4.8-1.2 1.3-2 1.5h-2.8c-.8-.2-1.6-.7-2-1.5Z" fill="currentColor"/><path d="M12 10.6l1.4 2.4h-2.8Z" fill="currentColor"/><rect x="10" y="14.6" width="4" height="2.4" fill="currentColor"/><path d="M7.6 17c2.6.5 6.2.5 8.8 0-.5 1-1.4 1.6-2.4 1.8H10c-1-.2-1.9-.8-2.4-1.8Z" fill="currentColor"/><rect x="9.4" y="18.6" width="5.2" height="2.6" fill="currentColor"/><rect x="11.2" y="19.4" width="1.6" height="1.8" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  rapace: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.4 1.6 6.6c.9 3 3.1 4.8 6 5.3l-3 1.2c2 1.5 4.4 1.8 6.4.9l-.6 3.4-1.7 3h6.6l-1.7-3-.6-3.4c2 .9 4.4.6 6.4-.9l-3-1.2c2.9-.5 5.1-2.3 6-5.3Z"/><circle cx="12" cy="7.6" r="2.1"/><path d="M13.6 7.2l2 .9-2 .7Z"/></svg>',
  cheval: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 21.6c-.2-3.6.6-6.4 2-8.6l-4.4.5C4.3 13.6 3.2 12.8 3.3 11.5c0-.8.5-1.4 1.1-1.8l5.9-4.6.5-2.6 2.1 1.9c3.9.3 6.9 3.6 6.9 8.4 0 3.4-.9 6.3-1.6 8.8Z"/><circle cx="10.4" cy="8.6" r=".9" style="fill:var(--fp-fond,var(--bg))"/><path d="M13.6 4.6c2 .6 3.6 2.4 4.2 4.8M15 4.2c2.4.9 3.9 3.1 4.2 5.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".8" stroke-linecap="round"/></svg>',
  patte: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11.5c2.7 0 5.2 2.8 5.2 5.4 0 2-1.4 3-3 3-1 0-1.500-.5-2.200-.5s-1.200.5-2.200.5c-1.600 0-3-1-3-3 0-2.600 2.500-5.400 5.200-5.400Z"/><ellipse cx="5.200" cy="11.600" rx="1.700" ry="2.200"/><ellipse cx="9.200" cy="7.200" rx="1.800" ry="2.400"/><ellipse cx="14.800" cy="7.200" rx="1.800" ry="2.400"/><ellipse cx="18.800" cy="11.600" rx="1.700" ry="2.200"/></svg>',
  arc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3c8.5 4 8.5 14 0 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 3v18" stroke="currentColor" stroke-width=".9"/><path d="M3.5 12h15M15.8 9.4 18.6 12l-2.8 2.6M5.5 10.4 3.5 12l2 1.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17.3C11 13.6 15 9 20.6 3c.4 5.6-4.6 11.3-11.8 16.2Z" fill="currentColor"/><path d="M4.6 15.6l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.3 18.3 3 21.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  bouclier: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="currentColor" stroke-width=".8"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/></svg>',
  autre: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20 19 5M20 20 5 5M4.500 16.500l3 3M19.500 16.500l-3 3"/></svg>',
  maison: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 2.4 10.6h2.4V21h14.4V10.6h2.4Z" fill="currentColor"/><path d="M12 18.6l-3.3-3.2c-1-1-1-2.6 0-3.5.9-.8 2.3-.7 3.3.4 1-1.1 2.4-1.2 3.3-.4 1 .9 1 2.5 0 3.5Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  arbre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6c3 0 5.2 2 5.4 4.6 2 .6 3.3 2.4 3.3 4.4 0 2.6-2.2 4.6-4.9 4.6H8.2c-2.7 0-4.9-2-4.9-4.6 0-2 1.3-3.8 3.3-4.4.2-2.6 2.4-4.6 5.4-4.6Z" fill="currentColor"/><path d="M12 21.4v-8.6M12 15.6l-2.6-2M12 14.2l2.4-1.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.4" stroke-linecap="round"/><path d="M10.8 16.2h2.4v5.2h-2.4Z" fill="currentColor"/><path d="M8.6 21.4h6.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  cle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.4" cy="12" r="4.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11.8 12H21.2M18.4 12v3.4M15.4 12v2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  demicoeur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6 3.6 12.4C1.2 10 1.6 6.2 4.4 4.6 6.9 3.2 10 4 12 6.4Z" fill="currentColor"/><path d="M12 20.6l8.4-8.2c2.4-2.4 2-6.2-.8-7.8-2.5-1.4-5.6-.6-7.6 1.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  moto: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.2" cy="16.4" r="3.3"/><circle cx="18.8" cy="16.4" r="3.3"/><path d="M5.2 16.4 9 12.6M18.8 16.4 15.6 9.2M14.4 8.8h2.6"/></g><path d="M8.2 11.6h6.4l1.8 3.6H11.2l-1.6 1.6H8.4Z" fill="currentColor"/><path d="M8.8 10.2h4.6l.8 1H8.4Z" fill="currentColor"/></svg>',
  haltere: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="10.6" width="10" height="2.8" rx="1" fill="currentColor"/><rect x="3.4" y="6.5" width="3.6" height="11" rx="1.2" fill="currentColor"/><rect x="17" y="6.5" width="3.6" height="11" rx="1.2" fill="currentColor"/><rect x="1.4" y="9" width="2" height="6" rx=".8" fill="currentColor"/><rect x="20.6" y="9" width="2" height="6" rx=".8" fill="currentColor"/></svg>',
  meditation: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.3" r="2.4" fill="currentColor"/><path d="M8.8 8.2h6.4l-.6 8.4H9.4Z" fill="currentColor"/><path d="M9.4 8.8C7.6 10.6 6.5 13.2 5.6 15.9M14.6 8.8c1.8 1.8 2.9 4.4 3.8 7.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M2.2 17.4c3.6-2.6 7.7-2.3 11.6.6-4 1.9-8 1.8-11.6-.6Z" fill="currentColor"/><path d="M21.8 17.4c-3.6-2.6-7.7-2.3-11.6.6 4 1.9 8 1.8 11.6-.6Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg));stroke-width:.9"/><circle cx="5.5" cy="16.2" r="1.15" fill="currentColor"/><circle cx="18.5" cy="16.2" r="1.15" fill="currentColor"/></svg>',
  engrenage: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(0 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(45 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(90 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(135 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(180 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(225 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(270 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="7" fill="currentColor"/><circle cx="12" cy="12" r="2.8" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  pieces: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9.5" cy="18.4" rx="6.5" ry="2.4" fill="currentColor"/><ellipse cx="9.5" cy="15.2" rx="6.5" ry="2.4" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".9"/><ellipse cx="9.5" cy="12" rx="6.5" ry="2.4" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".9"/><circle cx="17.6" cy="7.4" r="4.6" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".9"/><circle cx="17.6" cy="7.4" r="2.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".8"/></svg>',
  marmite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11h15v5.5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4Z" fill="currentColor"/><path d="M3.6 9.4h16.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 12.5H2.2M19.5 12.5h2.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 7c-.8-1.2.8-2-.1-3.4M12 7c-.8-1.2.8-2-.1-3.4M15 7c-.8-1.2.8-2-.1-3.4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>',
  poing: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.6a2.1 2.1 0 0 1 2.1-2.1h8.2a2.7 2.7 0 0 1 2.7 2.7v4.6a5 5 0 0 1-5 5H10.6a4.1 4.1 0 0 1-4.1-4.1Z" fill="currentColor"/><path d="M10.3 7.8v3.6M13.2 7.8v3.6M16.1 7.8v3.6M6.8 13.2h5.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round"/><path d="M9.6 19.6h5.6v2.6H9.6Z" fill="currentColor"/></svg>',
  pied: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 9.2c2.9-.1 4.3 2.1 4 5.2-.3 2.9-1.2 4.3-1.3 6-.1 1.4-1.1 2.3-2.6 2.3-1.9 0-2.8-1.3-2.8-3.1 0-2 .9-3.3.8-5.3-.2-2.8.6-5.1 1.9-5.1Z" fill="currentColor"/><circle cx="10.4" cy="6.6" r="1.45" fill="currentColor"/><circle cx="12.9" cy="5.3" r="1.25" fill="currentColor"/><circle cx="15.1" cy="5.6" r="1.05" fill="currentColor"/><circle cx="16.8" cy="6.9" r=".9" fill="currentColor"/><circle cx="17.9" cy="8.7" r=".75" fill="currentColor"/></svg>',
  tonfa: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9.6" y="2.2" width="3.2" height="19.6" rx="1.4" fill="currentColor"/><path d="M12.6 7.4h4.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="15.6" y="7.4" width="2.4" height="5.2" rx="1.1" fill="currentColor"/></svg>',
  armepoing: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="5.6" cy="9" r="2.2"/><circle cx="10" cy="9" r="2.2"/><circle cx="14.4" cy="9" r="2.2"/><circle cx="18.8" cy="9" r="2.2"/></g><path d="M3.6 12.4h17.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5.2 12.6c.6 4 3.3 6.4 6.8 6.4s6.2-2.4 6.8-6.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  hache: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-30 12 12)"><rect x="8.6" y="5" width="3" height="18" rx="1.5"/><path d="M6.8 3.4h5.4l3.4-2.2c2.4 2 3.6 4.4 3.6 7.1s-1.2 5.1-3.6 7.1l-3.4-2.2H9.6V7.4H6.8Z"/></g></svg>',
  lettre: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="1.6"/><path d="m3.4 6.6 8.6 6.6 8.6-6.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  ours: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.8 15c0-3.1 2.5-4.9 5.2-4.9s5.2 1.8 5.2 4.9c0 2.9-2.1 5.4-5.2 5.4S6.8 17.9 6.8 15Z"/><circle cx="4.9" cy="10.2" r="1.6"/><circle cx="7.6" cy="6.9" r="1.7"/><circle cx="12" cy="5.5" r="1.8"/><circle cx="16.4" cy="6.9" r="1.7"/><circle cx="19.1" cy="10.2" r="1.6"/><path d="M4.2 8.3l.4-1.3.7 1.2M7 4.9l.5-1.4.8 1.3M11.5 3.4l.5-1.4.5 1.4M15.7 4.8l.8-1.3.5 1.4M18.7 8.2l.7-1.2.4 1.3"/></svg>',
  fer: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(180 12 12)"><path d="M5.2 4.2v8.3a6.8 6.8 0 0 0 13.6 0V4.2" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><g style="fill:var(--fp-fond,var(--bg))"><circle cx="5.2" cy="7" r=".7"/><circle cx="5.2" cy="10.6" r=".7"/><circle cx="18.8" cy="7" r=".7"/><circle cx="18.8" cy="10.6" r=".7"/><circle cx="7.4" cy="16.6" r=".7"/><circle cx="16.6" cy="16.6" r=".7"/></g></g></svg>',
  parole: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.4 3.5h15.2a2 2 0 0 1 2 2v9.2a2 2 0 0 1-2 2H11l-5 4.3v-4.3H4.4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" fill="currentColor"/><path d="M12 6.4v4.6" style="stroke:var(--fp-fond,var(--bg))" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="13.6" r="1.1" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  drapeau: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 2.6v19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.3 3.6h12.9l-3 4.2 3 4.2H6.3Z" fill="currentColor"/><circle cx="5.4" cy="2.2" r="1.2" fill="currentColor"/></svg>',
  livre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.2C9.4 4.4 6 4 2.6 4.6v13.6c3.4-.6 6.8-.2 9.4 1.6Z" fill="currentColor"/><path d="M12 6.2c2.6-1.8 6-2.2 9.4-1.6v13.6c-3.4-.6-6.8-.2-9.4 1.6Z" fill="currentColor"/><path d="M12 6.2v13.6" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1"/><path d="M5 8.4c1.6-.2 3.1 0 4.6.6M5 11.4c1.6-.2 3.1 0 4.6.6M14.4 9c1.5-.6 3-.8 4.6-.6M14.4 12c1.5-.6 3-.8 4.6-.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".8" stroke-linecap="round"/></svg>',
  hachette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 21.2 15.6 5.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12.4 6.2 15.4 2l2 1.3c2.8.1 4.6 2.3 4.2 5.5-2.3-.5-4 0-5.1.9Z" fill="currentColor"/></svg>',
  oeil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 12C4.4 7.4 8 5.2 12 5.2s7.6 2.2 10.2 6.8c-2.6 4.6-6.2 6.8-10.2 6.8S4.4 16.6 1.8 12Z" fill="currentColor"/><circle cx="12" cy="12" r="3.9" style="fill:var(--fp-fond,var(--bg))"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/></svg>',
  fleches: '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M4 20 19.5 4.5M20 20 4.5 4.5"/><path d="M15.6 4.2h4.2v4.2M8.4 4.2H4.2v4.2"/><path d="M4 20l2.6-.4M4 20l.4-2.6M6.2 21.2l1.8-1.8M2.8 17.8l1.8-1.8M20 20l-2.6-.4M20 20l-.4-2.6M17.8 21.2 16 19.4M21.2 17.8l-1.8-1.8"/></g></svg>',
  lance: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 20.4 16.4 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M15.6 8.4c.3-2.9 2.3-5.3 5.8-5.8-.5 3.5-2.9 5.5-5.8 5.8Z" fill="currentColor"/><path d="M14.2 8.2l1.6 1.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 10.6l-1.6 3M15.4 11.2l-.9 2.6" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/><circle cx="3.6" cy="20.4" r="1.3" fill="currentColor"/></svg>',
  balbuzard: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.2C10.2 8.6 8.1 7.4 5.6 7.6L1.2 5.4c.6 2.9 2.5 4.8 5 5.4 2 .5 4 1.2 5.8 2.9 1.8-1.7 3.8-2.4 5.8-2.9 2.5-.6 4.4-2.5 5-5.4l-4.4 2.2c-2.5-.2-4.6 1-6.4 2.6Z"/><circle cx="12" cy="8.4" r="1.7"/><path d="M10.6 11.6h2.8l-.3 3.4 1 1.6h-4.2l1-1.6Z"/><path d="M11 16.2v1.4M13 16.2v1.4" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/><path d="M7.4 19.6c1.9-1.6 5.3-1.6 7.2 0-1.9 1.6-5.3 1.6-7.2 0Z"/><path d="M14.2 19.6l2.4-1.5v3Z"/></svg>',
  eclair: '<svg class="fp-coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.6C1 10.2 1.4 6.3 4.3 4.7 6.9 3.3 10 4.2 12 6.6c2-2.4 5.1-3.3 7.7-1.9 2.9 1.6 3.3 5.5.9 7.9Z"/><path d="M13.2 6.4 9.6 12.6h2.8l-1.4 5.2 4-7h-2.8Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  boule: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v4.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="13.6" r="8.4"/><g fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"><path d="M4 11h16M3.8 16.2h16.4M5.6 7.8h12.8M6 19.4h12"/><ellipse cx="12" cy="13.6" rx="3.6" ry="8.4"/><path d="M12 5.2v16.8"/></g><path d="M20.6 2.4l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z"/></svg>',
  gourmand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 14.8C6.6 12 7 7.4 10.2 4.6c3.2-2.8 7.6-2.7 9.8-.4.5.5.9 1.2 1.1 1.9-1.3-.2-2.4.7-2.3 2-1.3.1-2 1.3-1.5 2.5-1.1.5-1.3 1.8-.6 2.7-2.3 2.2-5.2 3.2-7.5 1.5Z" fill="currentColor"/><path d="M9.8 14.2 5.6 18.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="3.9" cy="18.3" r="1.7" fill="currentColor"/><circle cx="5.7" cy="20.1" r="1.7" fill="currentColor"/><path d="M10 10.4c.1-1.8 1-3.2 2.4-4.1" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round"/></svg>',
  placide: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16.6C8.8 13 8.9 7.6 12 3.6c3.1 4 3.2 9.4 0 13Z" fill="currentColor"/><path d="M10.7 16.7C6.9 15.3 5 11.7 5.5 7.3c1.2.5 2.2 1.2 3 2-.3 2.7.4 5.3 2.2 7.4ZM13.3 16.7c3.8-1.4 5.7-5 5.2-9.4-1.2.5-2.2 1.2-3 2 .3 2.7-.4 5.3-2.2 7.4Z" fill="currentColor"/><path d="M9 16.9c-3.5.3-6.2-1.6-7.4-4.9 1.1-.2 2.2-.2 3.2.1.8 2.2 2.2 3.9 4.2 4.8ZM15 16.9c3.5.3 6.2-1.6 7.4-4.9-1.1-.2-2.2-.2-3.2.1-.8 2.2-2.2 3.9-4.2 4.8Z" fill="currentColor"/><path d="M4.4 19.2h15.2M8 21.6h8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  fier: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2.5"/><path d="M8 7.6h8l-1.5 7H9.5Z"/><path d="M8.6 8.5 4.2 11.4l4.9 3M15.4 8.5l4.4 2.9-4.9 3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 14.2h5l1.9 7.6h-2.7L12 17.4l-1.7 4.4H7.6Z"/></svg>',
  courageux: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8c2.7 1.7 5.6 2.6 8.8 2.7v7c0 5-3.3 8.7-8.8 10.9-5.5-2.2-8.8-5.9-8.8-10.9v-7c3.2-.1 6.1-1 8.8-2.7Z" fill="currentColor"/><path d="M12 17.2 7.3 12.5c-1.3-1.3-1.2-3.4.3-4.3 1.5-.9 3.2-.4 4.4 1 1.2-1.4 2.9-1.9 4.4-1 1.5.9 1.6 3 .3 4.3Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  leader: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="11.2" r="2.1"/><circle cx="19" cy="11.2" r="2.1"/><path d="M1.4 20.6v-2.8c0-2.2 1.5-3.6 3.6-3.6s3.6 1.4 3.6 3.6v2.8ZM15.4 20.6v-2.8c0-2.2 1.5-3.6 3.6-3.6s3.6 1.4 3.6 3.6v2.8Z"/><path d="M6.6 22v-5.2c0-3.2 2.2-5.2 5.4-5.2s5.4 2 5.4 5.2V22Z" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2"/><circle cx="12" cy="8.7" r="2.5"/><path d="M12 .8l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2Z"/></svg>',
  lecture: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="3.2" fill="currentColor"/><path d="M12 12.8C9.4 10.8 6 10 2.4 10.2v9.4c3.6-.2 7 .5 9.6 2.4Z" fill="currentColor"/><path d="M12 12.8c2.6-2 6-2.8 9.6-2.6v9.4c-3.6-.2-7 .5-9.6 2.4Z" fill="currentColor"/><path d="M12 12.8V22" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/></svg>',
  feuille: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 3.2C11.4 2.8 4.6 6.4 4.2 12.6c-.2 2.6 1 4.8 3 6 6.6 1.2 13.4-4.2 13.6-15.4Z" fill="currentColor"/><path d="M16.6 7.4C11.8 10.2 8.4 14 6.6 18.6M12.2 10.6l-.4-3.4M9.4 13.6l-.6-3.2M11.4 11.4l4 .8M9 14.4l3.8.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round"/><path d="M6.8 18 4 22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  traces: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(6.6 17.8) rotate(-8) scale(1.12)"><path d="M-.5-4.2C-2.9-3.4-3.7.2-3 3.4c.8.9 2 .7 2.5-.2Z" fill="currentColor"/><path d="M.5-4.2C2.9-3.4 3.7.2 3 3.4 2.2 4.3 1 4.1.5 3.2Z" fill="currentColor"/></g><g transform="translate(16.6 12.4) rotate(12) scale(1.12)"><path d="M-.5-4.2C-2.9-3.4-3.7.2-3 3.4c.8.9 2 .7 2.5-.2Z" fill="currentColor"/><path d="M.5-4.2C2.9-3.4 3.7.2 3 3.4 2.2 4.3 1 4.1.5 3.2Z" fill="currentColor"/></g><g transform="translate(7.8 6) rotate(-8) scale(1.12)"><path d="M-.5-4.2C-2.9-3.4-3.7.2-3 3.4c.8.9 2 .7 2.5-.2Z" fill="currentColor"/><path d="M.5-4.2C2.9-3.4 3.7.2 3 3.4 2.2 4.3 1 4.1.5 3.2Z" fill="currentColor"/></g></svg>',
  main: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.6V5.4M11.2 11.6V3.4M14.4 11.6V4.2M17.4 12.6V6.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M6.7 11.4h12v4.2c0 3.8-2.5 6.4-6 6.4-2.8 0-4.5-1.2-5.9-3.4l-3.7-5.2c-.6-.9-.4-1.9.3-2.4.8-.5 1.7-.3 2.3.4l1 1.2Z" fill="currentColor"/><path d="M9.6 17.6c1.8-2 4-2.8 6.6-2.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round"/></svg>',
  soinbete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.6 3 12.8C.6 10.4 1 6.2 4 4.5 6.7 3 9.9 3.9 12 6.4c2.1-2.5 5.3-3.4 8-1.9 3 1.7 3.4 5.9 1 8.3Z" fill="currentColor"/><g style="fill:var(--fp-fond,var(--bg))"><path d="M12 11.4c1.7 0 3.2 1.7 3.2 3.2 0 1.2-.9 1.7-1.8 1.7-.6 0-.9-.3-1.4-.3s-.8.3-1.4.3c-.9 0-1.8-.5-1.8-1.7 0-1.5 1.5-3.2 3.2-3.2Z"/><ellipse cx="7.7" cy="11.3" rx="1.1" ry="1.4"/><ellipse cx="10.4" cy="9" rx="1.1" ry="1.5"/><ellipse cx="13.6" cy="9" rx="1.1" ry="1.5"/><ellipse cx="16.3" cy="11.3" rx="1.1" ry="1.4"/></g></svg>',
  plume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 2.4C13.4 2.6 7.6 6.6 6.2 15.4l2 1.8c7.6-.6 12.4-5.6 13.2-14.8Z" fill="currentColor"/><path d="M17.4 6.4C12.8 9.2 9.4 12.8 7 17.4M13.2 14.4l-2.4-1.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round"/><path d="M7.2 16.2 3.8 21.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8.4 21.4h11.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  percearmure: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3.4c2.4 1.5 5 2.3 8 2.4v6.2c0 4.5-3 7.9-8 9.9-5-2-8-5.4-8-9.9V5.8c3-.1 5.6-.9 8-2.4Z" fill="currentColor"/><path d="M8.8 13.6 5.4 12.2M9.4 14.8l-1.8 3.4M11 15.2l1.4 3M8.9 12.4 7.6 9" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round"/><path d="M22 1.8 12.6 11.2" style="stroke:var(--fp-fond,var(--bg))" stroke-width="4.2"/><path d="M8.6 15.2c.3-2.9 1.5-4.7 4-5.5l1.6 1.6c-.8 2.5-2.7 3.6-5.6 3.9Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/><path d="M22.2 1.6 13.4 10.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  javelot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 17.2 15 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M13.6 4.6 19 1.6 15.6 6.8Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M7 21.2 18.4 9.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M17 9.4l5.4-3-3.4 5.2Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M7.2 10.8l2 2M11.2 15l2 2" stroke="currentColor" stroke-width="2.6"/></svg>',
  baton: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M9 12.6l2.4 2.4M10.8 10.8l2.4 2.4M12.6 9l2.4 2.4" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1"/><path d="M4.6 17l2.4 2.4M17 4.6 19.4 7" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1"/></svg>',
  desordre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 18.6c3.6 2.6 6.4-1 5.2-5.2C6.4 9 9 4.4 13.2 4.8c4.4.4 5.8 5.8 2.6 8.4-3 2.4-7.4.6-6.8-3 .5-3.2 5.4-4.6 8.4-1.4 3.2 3.4 1.6 9.2-2.8 10.2-3.4.8-5.8-1.8-4.4-4.2 1.8-3 7.6-1.4 11.2 2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  couronne: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 16.8 2.4 7.2l5 3.8L12 4l4.6 7 5-3.8-1.4 9.6Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><circle cx="2.5" cy="6" r="1.4" fill="currentColor"/><circle cx="12" cy="2.9" r="1.5" fill="currentColor"/><circle cx="21.5" cy="6" r="1.4" fill="currentColor"/><rect x="3.6" y="18.6" width="16.8" height="2.8" rx=".8" fill="currentColor"/></svg>',
  gemme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 3.6h11.6l4.4 5.8L12 21.8 1.8 9.4Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M2.4 9.4h19.2M8 9.4l4 11.6 4-11.6M8 9.4l2-5.6M16 9.4l-2-5.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linejoin="round"/></svg>',
  arbalete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 11.4C4.6 6.6 8 4.8 12 4.8s7.4 1.8 9.6 6.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M2.4 11.4 12 14.6l9.6-3.2" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><path d="M10.4 6h3.2v13.4l-1 2.6h-1.2l-1-2.6Z" fill="currentColor"/><path d="M12 7.4v6.8" style="stroke:var(--fp-fond,var(--bg))" stroke-width=".9" stroke-linecap="round"/><path d="M12 .8l2 3.4h-4Z" fill="currentColor"/><path d="M13.4 17.2h2.4v1.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flamme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 1.8c.6 3.6 6.6 6 6.6 12.4 0 4.6-3.2 7.8-7.2 7.8s-7.2-3-7.2-7.4c0-3 1.6-5 3-6.6.2 1.6.8 2.6 1.8 3.2-.2-3.6.6-7 3-9.4Z" fill="currentColor"/><path d="M12.2 12.6c.4 1.8 2.8 2.8 2.8 5.2 0 1.7-1.3 2.9-3 2.9s-3-1.2-3-2.9c0-1.3.7-2.1 1.4-2.8.1.7.4 1.1.8 1.3-.1-1.4.2-2.7 1-3.7Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  joie: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5.8" fill="currentColor"/><path d="M12 1.8v1.8M12 20.4v1.8M1.8 12h1.8M20.4 12h1.8M4.8 4.8l1.3 1.3M17.9 17.9l1.3 1.3M19.2 4.8l-1.3 1.3M6.1 17.9l-1.3 1.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.2 13c1.3 2.1 4.3 2.1 5.6 0" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="10.4" r="0.85" style="fill:var(--fp-fond,var(--bg))"/><circle cx="14" cy="10.4" r="0.85" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  ruse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 2.6 8.8 6.8h6.4l6-4.2-.5 10.4L12 21.8 3.3 13Z" fill="currentColor"/><path d="M3.6 13.2c3.8-.6 6.4 1.4 8.4 5.4 2-4 4.6-6 8.4-5.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.6" cy="11" r="1.05" style="fill:var(--fp-fond,var(--bg))"/><circle cx="15.4" cy="11" r="1.05" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  sagesse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 2.6c2.2 1.7 4.4 2.2 7.4 2.2s5.2-.5 7.4-2.2c.9 3.2.9 6.2.7 9.4-.1 5.8-3.5 9.6-8.1 9.6S4 17.8 3.9 12c-.2-3.2-.2-6.2.7-9.4Z" fill="currentColor"/><circle cx="8.3" cy="9.8" r="2.8" style="fill:var(--fp-fond,var(--bg))"/><circle cx="15.7" cy="9.8" r="2.8" style="fill:var(--fp-fond,var(--bg))"/><circle cx="8.3" cy="9.8" r="1.25" fill="currentColor"/><circle cx="15.7" cy="9.8" r="1.25" fill="currentColor"/><path d="M12 11.4l1.4 2.3L12 16l-1.4-2.3Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M8.6 17.4l1.1 1 1.1-1M13.2 17.4l1.1 1 1.1-1" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  loyaute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.8 4.4h8.4c1.7 2 2.2 5 1.9 8.6-.4 4.8-2.7 8.2-6.1 8.2s-5.7-3.4-6.1-8.2c-.3-3.6.2-6.6 1.9-8.6Z" fill="currentColor"/><path d="M8.4 3.6C4.6 2.8 2 5.4 1.5 9.6c-.4 3 .5 5.2 2 5.4 1.9.2 3-2 3.2-4.8.2-2.4.7-4.2 1.7-6.6Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M8.4 3.6C4.6 2.8 2 5.4 1.5 9.6c-.4 3 .5 5.2 2 5.4 1.9.2 3-2 3.2-4.8.2-2.4.7-4.2 1.7-6.6Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linejoin="round"/></g><circle cx="9.5" cy="10.2" r="1" style="fill:var(--fp-fond,var(--bg))"/><circle cx="14.5" cy="10.2" r="1" style="fill:var(--fp-fond,var(--bg))"/><path d="M10.3 14.2h3.4L12 16.2Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 16v1.2c-.7 1.1-1.9 1.1-2.5.3M12 17.2c.7 1.1 1.9 1.1 2.5.3" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  generosite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path transform="translate(12.6 7) scale(0.62)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/><rect x="1.6" y="14" width="3.6" height="7.6" rx=".7" fill="currentColor"/><path d="M6.4 14.8c2-1.5 4.4-1.3 6.2.2h3c1 0 1.7.6 1.7 1.5l3-1.8c.9-.5 1.9-.2 2.2.5.3.7 0 1.4-.8 1.9l-6 3.7c-.7.4-1.4.6-2.2.5l-7.1-.9Z" fill="currentColor"/><path d="M11.2 18h4.2c1.1 0 1.8-.6 1.9-1.5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  protection: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2.6" fill="currentColor"/><path d="M12 7.4c-5 .6-8.9 5.4-9.6 14.2h19.2C20.9 12.8 17 8 12 7.4Z" fill="currentColor"/><circle cx="8.7" cy="14.6" r="1.5" style="fill:var(--fp-fond,var(--bg))"/><circle cx="15.3" cy="14.6" r="1.5" style="fill:var(--fp-fond,var(--bg))"/><path d="M6.3 21.7v-2.1c0-1.7 1-2.7 2.4-2.7s2.4 1 2.4 2.7v2.1ZM12.9 21.7v-2.1c0-1.7 1-2.7 2.4-2.7s2.4 1 2.4 2.7v2.1Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  patience: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 2.8h13.6M5.2 21.2h13.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.6 3.6h10.8c0 4.2-3.4 5.8-4.2 8.4.8 2.6 4.2 4.2 4.2 8.4H6.6c0-4.2 3.4-5.8 4.2-8.4-.8-2.6-4.2-4.2-4.2-8.4Z" fill="currentColor"/><path d="M8.1 4.8h7.8c-.2 1-.6 1.7-1.1 2.4H9.2c-.5-.7-.9-1.4-1.1-2.4Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 13.2c.7 1.4 2 2.5 3 3.9-1-.5-1.9-.7-3-.7s-2 .2-3 .7c1-1.4 2.3-2.5 3-3.9Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  curiosite: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.6 15.6 20.8 20.8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.9 8.6c.2-2.5 4.4-2.5 4.2.1-.1 1.5-2 1.5-2 3.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10.1" cy="13.9" r="0.95" fill="currentColor"/></svg>',
  reverie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 2.6C7.6 2.2 2.6 6.6 2.6 12.4c0 5.2 4.2 9.4 9.4 9.4 4.4 0 8-2.8 9.2-6.8-5.8 2.2-11.4-1.6-11.4-6.8 0-2.2 1.3-4.3 3.6-5.6Z" fill="currentColor"/><path d="M18 2.1999999999999997l1.0080000000000002 2.5919999999999996 2.5919999999999996 1.0080000000000002-2.5919999999999996 1.0080000000000002-1.0080000000000002 2.5919999999999996-1.0080000000000002-2.5919999999999996-2.5919999999999996-1.0080000000000002 2.5919999999999996-1.0080000000000002Z" fill="currentColor"/><path d="M14.6 9.5l0.644 1.6559999999999997 1.6559999999999997 0.644-1.6559999999999997 0.644-0.644 1.6559999999999997-0.644-1.6559999999999997-1.6559999999999997-0.644 1.6559999999999997-0.644Z" fill="currentColor"/></svg>',
  determination: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.4 21.4 9.2 9l3.4 5 2.2-3 7.8 10.4Z" fill="currentColor"/><path d="M6.7 14.6l1.7 1.2 1.3-1.4 1.6 1.3" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.2 9.4V2.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.2 2.2h7.2l-2 2.2 2 2.2H9.2Z" fill="currentColor"/></svg>',
  justice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4v16.4M4.8 6.2h14.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="3.2" r="1.7" fill="currentColor"/><path d="M7.6 21h8.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 6.4 2 13M4.8 6.4 7.6 13M19.2 6.4 16.4 13M19.2 6.4 22 13" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M1 13h7.6a3.8 3.8 0 0 1-7.6 0ZM15.4 13H23a3.8 3.8 0 0 1-7.6 0Z" fill="currentColor"/></svg>',
  farces: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 16.6C5.2 12.4 4.2 9.8 2 9c2.8-3.8 7-2.8 8 1.4.1-3.4.8-5.8 2-7.8 1.2 2 1.9 4.4 2 7.8 1-4.2 5.2-5.2 8-1.4-2.2.8-3.2 3.4-3.2 7.6Z" fill="currentColor"/><circle cx="2.4" cy="10.8" r="1.7" fill="currentColor"/><circle cx="21.6" cy="10.8" r="1.7" fill="currentColor"/><circle cx="12" cy="2.8" r="1.7" fill="currentColor"/><rect x="4.6" y="18" width="14.8" height="3.2" rx="1.2" fill="currentColor"/><path d="M10 10.6c.2 2 .2 3.6 0 5.8M14 10.6c-.2 2-.2 3.6 0 5.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  douceur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13v9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 20.6c-.6-3.2-3-4.8-6.8-4.6.6 3.4 3 5 6.8 4.6ZM12 18.8c.6-2.8 2.8-4.2 6.4-4-.6 3-2.8 4.4-6.4 4Z" fill="currentColor"/><g transform="rotate(0 12 8)"><path d="M12 8C9.8 6.2 9.8 3 12 1.2 14.2 3 14.2 6.2 12 8Z" fill="currentColor"/></g><g transform="rotate(60 12 8)"><path d="M12 8C9.8 6.2 9.8 3 12 1.2 14.2 3 14.2 6.2 12 8Z" fill="currentColor"/></g><g transform="rotate(120 12 8)"><path d="M12 8C9.8 6.2 9.8 3 12 1.2 14.2 3 14.2 6.2 12 8Z" fill="currentColor"/></g><g transform="rotate(180 12 8)"><path d="M12 8C9.8 6.2 9.8 3 12 1.2 14.2 3 14.2 6.2 12 8Z" fill="currentColor"/></g><g transform="rotate(240 12 8)"><path d="M12 8C9.8 6.2 9.8 3 12 1.2 14.2 3 14.2 6.2 12 8Z" fill="currentColor"/></g><g transform="rotate(300 12 8)"><path d="M12 8C9.8 6.2 9.8 3 12 1.2 14.2 3 14.2 6.2 12 8Z" fill="currentColor"/></g><circle cx="12" cy="8" r="2.1" style="fill:var(--fp-fond,var(--bg))"/><circle cx="12" cy="8" r="1.2" fill="currentColor"/></svg>',
  honneur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 1.8h5L13 7.6l-3.6 2.6ZM18.6 1.8h-5L11 7.6l3.6 2.6Z" fill="currentColor"/><circle cx="12" cy="15.2" r="7.2" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/><path d="M12 10.6l1.4 3 3.2.4-2.4 2.2.7 3.2-2.9-1.6-2.9 1.6.7-3.2L7.4 14l3.2-.4Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  inventivite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4c-4 0-7 3-7 6.8 0 2.6 1.3 4.3 2.6 5.7.8.9 1.2 1.6 1.3 2.5h6.2c.1-.9.5-1.6 1.3-2.5 1.3-1.4 2.6-3.1 2.6-5.7 0-3.8-3-6.8-7-6.8Z" fill="currentColor"/><path d="M9.4 9.4l1.3 1.4L12 9.4l1.3 1.4 1.3-1.4M10.7 11v5.6M13.3 11v5.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.4 19.2h5.2M10.4 21.6h3.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  force: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.8C2 16.6 2.4 12.2 4 8.4L6.6 3c.4-.9 1.2-1.4 2.2-1.4h3c1.3 0 2.1 1.2 1.6 2.4l-.9 2c-.3.7-1 1-1.7.9l-1.3-.2-.7 4.9c1.5-1.7 3.5-2.6 5.7-2.6 4.2 0 7.1 2.8 7.1 6.3 0 4.1-3.7 6.7-8.9 6.7-3.3 0-6.4-.4-9.3-1.2Z" fill="currentColor"/><path d="M8.6 12c-.6 1.2-.8 2.3-.6 3.6M12.2 15.6c1.5 1.2 3.5 1.3 5.2.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  agilite: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-10 9.4 9)"><path d="M9.2 11C6.6 8.4 6.4 4 8.4.9c2.4 2.4 3 6.6 2 10Z" fill="currentColor"/><path d="M8.7 4c.5 1.8.6 3.4.5 5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="matrix(-1 0 0 1 24 0)"><g transform="rotate(-10 9.4 9)"><path d="M9.2 11C6.6 8.4 6.4 4 8.4.9c2.4 2.4 3 6.6 2 10Z" fill="currentColor"/><path d="M8.7 4c.5 1.8.6 3.4.5 5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g></g><path d="M12 9.2c3.9 0 6.6 2.7 6.6 6.2s-2.7 6.6-6.6 6.6-6.6-3.1-6.6-6.6 2.7-6.2 6.6-6.2Z" fill="currentColor"/><circle cx="9.2" cy="14.4" r="1.05" style="fill:var(--fp-fond,var(--bg))"/><circle cx="14.8" cy="14.4" r="1.05" style="fill:var(--fp-fond,var(--bg))"/><path d="M11 16.8h2l-1 1.3Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 18v1.2M3 16.4l3.8.4M3.4 19.4l3.6-.8M21 16.4l-3.8.4M20.6 19.4l-3.6-.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  precision: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.4" cy="13.6" r="8.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10.4" cy="13.6" r="4.4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10.4" cy="13.6" r="1.4" fill="currentColor"/><path d="M10.4 13.6 20 4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.6 13.4 19 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.2 6.8V3.6L20.4.8l.7 2.1 2.1.7-2.8 3.2Z" fill="currentColor"/></svg>',
  perseverance: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 16.4v3.4M15.4 16.4v3.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 16.8l2.4-1.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 15.8C3 9.6 6.4 5.8 11 5.8s8 3.8 8 10Z" fill="currentColor"/><path d="M17.4 16.6c0-4 1.2-6.8 3.3-6.8 1.5 0 2.5 1 2.5 2.5 0 1.6-1.2 2.3-2.5 2.5-.3 1.1-1 1.8-2 1.8Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linejoin="round"/><circle cx="21.2" cy="12" r="0.65" style="fill:var(--fp-fond,var(--bg))"/><path d="M8.4 6.6 7 11l4 2.4 4-2.4-1.4-4.4M7 11l-3.6 1.4M15 11l3.4 1.4M11 13.4v2.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hospitalite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 9.8h9.6c1.5 1.6 2.2 3.4 2.2 5.4 0 2.8-1.2 4.8-3 6.2H7.4c-1.8-1.4-3-3.4-3-6.2 0-2 .7-3.8 2.2-5.4Z" fill="currentColor"/><path d="M18 17c2.2-1 2-4.6 4.2-5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 12C2.6 10.6 1.2 12.6 1.6 14.8s2 3.4 3.4 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="6.4" y="7.2" width="10" height="1.7" rx="0.8" fill="currentColor"/><circle cx="11.4" cy="5.8" r="1.4" fill="currentColor"/><path d="M9 3.8c-.8-.9.7-1.5 0-2.4M13.8 3.8c-.8-.9.7-1.5 0-2.4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sangfroid: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(0 12 12)"><path d="M12 12V2.2M12 5.6 9.6 3.6M12 5.6l2.4-2M12 8.8 10.2 7.4M12 8.8l1.8-1.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(60 12 12)"><path d="M12 12V2.2M12 5.6 9.6 3.6M12 5.6l2.4-2M12 8.8 10.2 7.4M12 8.8l1.8-1.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(120 12 12)"><path d="M12 12V2.2M12 5.6 9.6 3.6M12 5.6l2.4-2M12 8.8 10.2 7.4M12 8.8l1.8-1.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(180 12 12)"><path d="M12 12V2.2M12 5.6 9.6 3.6M12 5.6l2.4-2M12 8.8 10.2 7.4M12 8.8l1.8-1.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(240 12 12)"><path d="M12 12V2.2M12 5.6 9.6 3.6M12 5.6l2.4-2M12 8.8 10.2 7.4M12 8.8l1.8-1.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(300 12 12)"><path d="M12 12V2.2M12 5.6 9.6 3.6M12 5.6l2.4-2M12 8.8 10.2 7.4M12 8.8l1.8-1.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  liberte: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)"><path d="M8.2 8.2H5.4a3.8 3.8 0 0 0 0 7.6h2.8M15.8 8.2h2.8a3.8 3.8 0 0 1 0 7.6h-2.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.8 12h3M15.2 12h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M9.2 6.2 8 3.4M6.2 9.2 3.4 8M14.8 17.8l1.2 2.8M17.8 14.8l2.8 1.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  colere: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.4 9.8h7.2l6.6 11.8H1.8Z" fill="currentColor"/><path d="M8.8 9.7h6.4l1.2 3.3c-.8 1-1.7-.4-2.3.4-.6.8-.2 3.2-1.5 3.2s-.9-2.5-1.7-3c-.8-.4-1.7.7-2.7-.5Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 7.2V2.2M8.6 7 6 3.4M15.4 7 18 3.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3.8" cy="6.6" r="1.1" fill="currentColor"/><circle cx="20.2" cy="6.6" r="1.1" fill="currentColor"/></svg>',
  entetement: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.4 6.6h7.2l-1 10.2c-.2 2.4-1.2 4.2-2.6 4.2s-2.4-1.8-2.6-4.2Z" fill="currentColor"/><path d="M9.2 5.4C5.4 2.8 1.6 5.8 1.9 10.4c.3 4 4.3 5.4 5.8 2.8 1.1-2-.5-4-2.3-3.2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M9.2 5.4C5.4 2.8 1.6 5.8 1.9 10.4c.3 4 4.3 5.4 5.8 2.8 1.1-2-.5-4-2.3-3.2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="10.3" cy="11" r="0.85" style="fill:var(--fp-fond,var(--bg))"/><circle cx="13.7" cy="11" r="0.85" style="fill:var(--fp-fond,var(--bg))"/><path d="M11 18l1 .8 1-.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  paresse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 8.4v12.4M2.2 17.8h19.6v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="13.4" r="2.2" fill="currentColor"/><path d="M9.4 16v-2.2c0-1.3.9-2.2 2.2-2.2h6c2.6 0 4.2 1.7 4.2 4.4Z" fill="currentColor"/><path d="M10.6 5.8h3L10.6 9.4h3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 2.2h4L16 7h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bavardage: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.8 9.6V8.4c0-1 .8-1.8 1.8-1.8h0V4.2c0-1-.8-1.8-1.8-1.8H3.2c-1 0-1.8.8-1.8 1.8v5c0 1 .8 1.8 1.8 1.8h.4v3L6.8 11h1.4Z" fill="currentColor"/><path d="M8.4 6.6h12.2c1.3 0 2.2.9 2.2 2.2v6.8c0 1.3-.9 2.2-2.2 2.2h-.8v4l-4.8-4H8.4c-1.3 0-2.2-.9-2.2-2.2V8.8c0-1.3.9-2.2 2.2-2.2Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.3" stroke-linejoin="round"/><circle cx="10.4" cy="12.2" r="1.15" style="fill:var(--fp-fond,var(--bg))"/><circle cx="14.5" cy="12.2" r="1.15" style="fill:var(--fp-fond,var(--bg))"/><circle cx="18.6" cy="12.2" r="1.15" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  melancolie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 14C3.8 14 1.8 12.2 1.8 9.7c0-2.3 1.7-4 4-4.2C6.7 3.3 8.9 2 11.5 2c3.2 0 5.7 2 6.3 4.9 2.5.1 4.4 1.6 4.4 3.7 0 2-1.7 3.4-4 3.4Z" fill="currentColor"/><path d="M6.8 16.2c1.1 1.5 1.6 2.3 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.7.5-1.5 1.6-3Z" fill="currentColor"/><path d="M12.2 17.6c1.1 1.5 1.6 2.3 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.7.5-1.5 1.6-3Z" fill="currentColor"/><path d="M17.4 16.2c1.1 1.5 1.6 2.3 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.7.5-1.5 1.6-3Z" fill="currentColor"/></svg>',
  mefiance: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.4 9.2 10.8 12.6c-.3 2.9-2.3 4.7-4.7 4.7-3 0-5-3.1-4.7-8.1Z" fill="currentColor"/><circle cx="6.7" cy="13.4" r="1.45" style="fill:var(--fp-fond,var(--bg))"/><path d="M2 5l8.2 3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M1.4 9.2 10.8 12.6c-.3 2.9-2.3 4.7-4.7 4.7-3 0-5-3.1-4.7-8.1Z" fill="currentColor"/><circle cx="6.7" cy="13.4" r="1.45" style="fill:var(--fp-fond,var(--bg))"/><path d="M2 5l8.2 3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  impulsivite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 1.4 4 13.8h6.4L8.6 22.6 20 9.6h-6.8Z" fill="currentColor"/></svg>',
  solitude: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4" fill="currentColor"/><path d="M5.2 23.6C5.2 18.6 6.2 15 9 12.2L5.8 9.6l5.2-.6 5-5c.8-.7 1.9.1 1.6 1.1l-.8 2.3 1.5-.5c.9-.2 1.5.8.9 1.5l-3.2 4c.6 2.4.8 6.2 2.2 11.2Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  vanite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.6 2 14.6C1.6 7.8 6.2 2.4 12 2.4s10.4 5.4 10 12.2Z" fill="currentColor"/><circle cx="5.2" cy="12.2" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><circle cx="7.6" cy="7.6" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><circle cx="12" cy="5.6" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><circle cx="16.4" cy="7.6" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><circle cx="18.8" cy="12.2" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 9.2c1.2 0 1.9.9 1.9 2 0 1.5-.3 2.3.7 3.7 1.7 2.4.5 6.5-2.6 6.5s-4.3-4.1-2.6-6.5c1-1.4.7-2.2.7-3.7 0-1.1.7-2 1.9-2Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linejoin="round"/></svg>',
  maladresse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 2.4h8.8v2.2l-1.4 2c3 1.5 4.8 4 4.8 7.2 0 3.6-2.2 6.4-4.8 7.8H9c-2.6-1.4-4.8-4.2-4.8-7.8 0-3.2 1.8-5.7 4.8-7.2l-1.4-2Z" fill="currentColor"/><path d="M13.6 2.2 11 7.4l3.2 3-4 3.6 2.8 3.2-1.8 4.6M14.2 10.4l5.4 1M10.2 14l-5.6 1.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  jalousie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path transform="translate(12 13) scale(1.22)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/><path d="M4.8 11.2c2-2.9 4.4-4.3 7.2-4.3s5.2 1.4 7.2 4.3c-2 2.9-4.4 4.3-7.2 4.3s-5.2-1.4-7.2-4.3Z" style="fill:var(--fp-fond,var(--bg))"/><circle cx="12" cy="11.2" r="2.7" fill="currentColor"/><circle cx="12" cy="11.2" r="1" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  avarice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 10.4V8.2c0-2.8 1.8-4.6 4.6-4.6h10c2.8 0 4.6 1.8 4.6 4.6v2.2Z" fill="currentColor"/><path d="M2.4 11.8h19.2v7.4c0 .8-.6 1.4-1.4 1.4H3.8c-.8 0-1.4-.6-1.4-1.4Z" fill="currentColor"/><rect x="9.2" y="9.2" width="5.6" height="6.2" rx="1" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/><circle cx="12" cy="11.8" r="0.9" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 12v1.5M6 3.8v6.4M18 3.8v6.4M6 12.2v8M18 12.2v8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mensonge: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.2 6.6c3.8 1 7.2.2 10.8-1.6 3.6 1.8 7 2.6 10.8 1.6.5 6.4-1.9 11.6-6.3 11.6-2.2 0-3.2-2-4.5-2s-2.3 2-4.5 2C3.1 18.2.7 13 1.2 6.6Z" fill="currentColor"/><path d="M4.2 10c2.6-.7 4.7.1 5.9 2.5-2.4 1.1-4.9.4-5.9-2.5ZM19.8 10c-2.6-.7-4.7.1-5.9 2.5 2.4 1.1 4.9.4 5.9-2.5Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  susceptibilite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 15H7.6C6 15 5 14 5 12.4V9.6M12 12.6h4.4c1.6 0 2.6-1 2.6-2.6V7.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 5.2v.8M12 9v.8M12 13v.8M12 17v.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 21.8h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 2.6 8 1.4M15 2.6l1-1.2M2.8 8.6 1.6 8M21.2 6.4l1.2-.6M2.8 12.4l-1.2.4M21.2 10.2l1.2.4" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  peur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 21.6V9.8C4.2 5.2 7.4 2 12 2s7.8 3.2 7.8 7.8v11.8l-2.6-2.2-2.6 2.2-2.6-2.2-2.6 2.2-2.6-2.2Z" fill="currentColor"/><circle cx="9.2" cy="9.4" r="1.4" style="fill:var(--fp-fond,var(--bg))"/><circle cx="14.8" cy="9.4" r="1.4" style="fill:var(--fp-fond,var(--bg))"/><ellipse cx="12" cy="14" rx="1.5" ry="2" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  ivresse: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(24 12 12)"><path d="M9.8 1h4.4v5.8c2.2 1.2 3.4 3 3.4 5.6v8c0 1-.7 1.7-1.7 1.7H8.1c-1 0-1.7-.7-1.7-1.7v-8c0-2.6 1.2-4.4 3.4-5.6Z" fill="currentColor"/><path d="M7.8 12.8h8.4v5.2H7.8Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M9.8 3.6h4.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 13.4l.7 1.3 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2Z" fill="currentColor"/></g><circle cx="20.2" cy="14.4" r="1.4" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="21.6" cy="18.6" r="1" fill="currentColor"/><circle cx="5" cy="5.4" r="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="3" cy="9.4" r="1" fill="currentColor"/></svg>',
  cruaute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c5.4 0 9 3.6 9 8.4 0 3-1.3 5.2-3.6 6.6v2.8c0 1.2-.8 2-2 2H8.6c-1.2 0-2-.8-2-2V17C4.3 15.6 3 13.4 3 10.4 3 5.6 6.6 2 12 2Z" fill="currentColor"/><circle cx="8.2" cy="10.8" r="2.3" style="fill:var(--fp-fond,var(--bg))"/><circle cx="15.8" cy="10.8" r="2.3" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 13l1.3 2.6h-2.6Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M9.8 18.4v3M12 18.4v3M14.2 18.4v3" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sournoiserie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4h12.2a3.7 3.7 0 0 0 0-7.4H8.4a3.6 3.6 0 0 1 0-7.2H15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 3.2c3.2-.8 5.8.2 7 2.6-1.2 2.4-3.8 3.4-7 2.6Z" fill="currentColor"/><path d="M20.4 5.8h1.4l1-1M21.8 5.8l1 1" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.6" cy="5" r="0.7" style="fill:var(--fp-fond,var(--bg))"/><path d="M10 20.4h.1M14 20.4h.1M9 13h.1M13 13h.1" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  naivete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.4 11.4C10.2 6 6.6 2.8 2.4 3.2c-1 4.6.8 8.4 5 9.4-2.6.6-3.6 2.6-2.8 5 .8 2.2 2.6 3 4.4 2 1.7-1 2.4-3.8 2.4-6.6Z" fill="currentColor"/><circle cx="6" cy="7.4" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><circle cx="7.6" cy="16.4" r="1" style="fill:var(--fp-fond,var(--bg))"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M11.4 11.4C10.2 6 6.6 2.8 2.4 3.2c-1 4.6.8 8.4 5 9.4-2.6.6-3.6 2.6-2.8 5 .8 2.2 2.6 3 4.4 2 1.7-1 2.4-3.8 2.4-6.6Z" fill="currentColor"/><circle cx="6" cy="7.4" r="1.2" style="fill:var(--fp-fond,var(--bg))"/><circle cx="7.6" cy="16.4" r="1" style="fill:var(--fp-fond,var(--bg))"/></g><path d="M12 7.6c.8 0 1.3.6 1.3 1.5v9.3c0 1-.5 2-1.3 2s-1.3-1-1.3-2V9.1c0-.9.5-1.5 1.3-1.5Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linejoin="round"/><path d="M11.6 7.4C11.2 5.2 10.4 3.8 9.2 3M12.4 7.4c.4-2.2 1.2-3.6 2.4-4.4" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  indecision: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8v20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 3h9.2L22.4 6l-3.2 3H10c-.6 0-1-.4-1-1V4c0-.6.4-1 1-1ZM14 10.6H4.8L1.6 13.6l3.2 3H14c.6 0 1-.4 1-1v-4c0-.6-.4-1-1-1Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linejoin="round"/><path d="M8.4 21.8h7.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bokh: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.7" cy="4.4" r="2.3" fill="currentColor"/><path d="M8.2 9 5.6 14.2" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 14.6l2.8 2.8-.8 4M5.2 15l-3 6.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 9l5.2 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 24 0)"><circle cx="8.7" cy="4.4" r="2.3" fill="currentColor"/><path d="M8.2 9 5.6 14.2" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 14.6l2.8 2.8-.8 4M5.2 15l-3 6.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 9l5.2 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  chevauchee: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v4.6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.8 4.4h2.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 19C5.4 11.8 7.8 8 12 8s6.6 3.8 6.4 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="3" y="18.2" width="18" height="3.8" rx="1.3" fill="currentColor"/><path d="M7 20.1h10" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  troupeau: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 16v4.6M13.4 16v4.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.2" cy="11.4" r="3.4" fill="currentColor"/><circle cx="8.4" cy="8" r="3.5" fill="currentColor"/><circle cx="12.6" cy="8" r="3.5" fill="currentColor"/><circle cx="15" cy="11.6" r="3.3" fill="currentColor"/><circle cx="8" cy="14" r="3.3" fill="currentColor"/><circle cx="12.4" cy="14" r="3.3" fill="currentColor"/><circle cx="10.2" cy="11.2" r="4" fill="currentColor"/><path d="M15.6 7.6c1.2-1 3.2-1 4.6.2 1.8 1.5 2.4 3.8 2 5.4-.4 1.5-2 1.8-3.2.9-1.7-1.2-3.2-2.7-3.7-4.3-.2-.9-.1-1.7.3-2.2Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linejoin="round"/><circle cx="18.8" cy="10" r="0.75" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  airag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11h20c0 4.8-3 8.2-6.6 9.2v1.6H8.6v-1.6C5 19.2 2 15.8 2 11Z" fill="currentColor"/><path d="M4.2 14.4c1.3-1.3 2.6-1.3 3.9 0s2.6 1.3 3.9 0 2.6-1.3 3.9 0 2.6 1.3 3.9 0" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 1.6c1.7 2.3 2.6 3.6 2.6 4.9a2.6 2.6 0 0 1-5.2 0c0-1.3.9-2.6 2.6-4.9Z" fill="currentColor"/><circle cx="6.6" cy="7.6" r="1.1" fill="currentColor"/><circle cx="17.4" cy="7.6" r="1.1" fill="currentColor"/></svg>',
  vielle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 11.8h9.6l2.4 10.4H4.8Z" fill="currentColor"/><path d="M12 12V6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.8 7.2V3.2L12.1.7l1.3 1.7c2.9.4 4.8 2.2 5.7 4.6l-2 1.5-3.3-1.1-.8 1.8Z" fill="currentColor"/><path d="M8.6 8.2h2.2M8.6 10.2h2.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.2 12.6v7.2M12.8 12.6v7.2M9.8 19.8h4.4M8 17.6l.6-2.6M16 17.6l-.6-2.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.9" cy="4.4" r="0.6" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  osselets: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(7.4 8) rotate(-18) scale(.56)"><path d="M-6-8.6c2-1.8 4-.3 6-.3s4-1.5 6 .3 1.2 4.3.3 5.8c-.9 1.7-.9 3.9 0 5.6.9 1.5 1.7 4-.3 5.8s-4 .3-6 .3-4 1.5-6-.3-1.2-4.3-.3-5.8c.9-1.7.9-3.9 0-5.6-.9-1.5-1.7-4 .3-5.8Z" fill="currentColor"/><path d="M-3.2-4.8c2 1.4 4.4 1.4 6.4 0M-3.2 4.8c2-1.4 4.4-1.4 6.4 0M0-2.6v5.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(16.4 16) rotate(28) scale(.56)"><path d="M-6-8.6c2-1.8 4-.3 6-.3s4-1.5 6 .3 1.2 4.3.3 5.8c-.9 1.7-.9 3.9 0 5.6.9 1.5 1.7 4-.3 5.8s-4 .3-6 .3-4 1.5-6-.3-1.2-4.3-.3-5.8c.9-1.7.9-3.9 0-5.6-.9-1.5-1.7-4 .3-5.8Z" fill="currentColor"/><path d="M-3.2-4.8c2 1.4 4.4 1.4 6.4 0M-3.2 4.8c2-1.4 4.4-1.4 6.4 0M0-2.6v5.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  feudecamp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 1.2c.5 2.9 5 4.8 5 9.6 0 3.2-2.4 5.4-5.4 5.4s-5.4-2.2-5.4-5.2c0-2.2 1.1-3.7 2.2-4.9.2 1.3.7 2 1.5 2.4-.2-2.8.3-5.4 2.1-7.3Z" fill="currentColor"/><path d="M12.2 9.2c.3 1.4 2 2.1 2 3.9 0 1.2-.9 2-2.2 2s-2.2-.8-2.2-2c0-.9.5-1.5 1-2 .1.5.3.8.6.9-.1-1 .2-1.9.8-2.8Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M3.8 21.6 20.2 17.2" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 16.6l13 5.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.8 17.2 20.2 21.6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chamane: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="9.8" r="7.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="10" cy="9.8" r="2.2" fill="currentColor"/><path d="M10 4.6v1.4M10 13.6V15M4.8 9.8h1.4M13.8 9.8h1.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 22 14.6 14.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 22l-6-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.2" cy="15.2" r="2.3" fill="currentColor"/><path d="M4.4 16.8l-1 4M7.6 18.4l-.4 3.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  nomade: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13.4V9.2L10.6 4.6h1.8L20 9.2v4.2Z" fill="currentColor"/><path d="M11.5 4.4V2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 9.5h17" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.9 13.4v-2.3a1.6 1.6 0 0 1 3.2 0v2.3Z" style="fill:var(--fp-fond,var(--bg))"/><path d="M1.6 14.8h21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.4" cy="18.4" r="4.1" style="fill:var(--fp-fond,var(--bg))"/><circle cx="6.4" cy="18.4" r="2.9" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="6.4" cy="18.4" r="1" fill="currentColor"/><circle cx="16.6" cy="18.4" r="4.1" style="fill:var(--fp-fond,var(--bg))"/><circle cx="16.6" cy="18.4" r="2.9" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16.6" cy="18.4" r="1" fill="currentColor"/></svg>',
  ovoo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12V1.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6 2.4c2-.9 3.6.9 5.8 0v3.4c-2.2.9-3.8-.9-5.8 0Z" fill="currentColor"/><path d="M12 7.2 5 11.4M12 7.2l7 4.2" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.4 9.8l1.6 2-2.4.6ZM8.4 8l1.5 2-2.4.6ZM18.6 9.8l-1.6 2 2.4.6ZM15.6 8l-1.5 2 2.4.6Z" fill="currentColor"/><rect x="9" y="11.6" width="6" height="3.2" rx="1.5" fill="currentColor"/><rect x="5.4" y="15.2" width="6.2" height="3.2" rx="1.5" fill="currentColor"/><rect x="12.4" y="15.2" width="6.2" height="3.2" rx="1.5" fill="currentColor"/><rect x="1.8" y="18.8" width="6.2" height="3.2" rx="1.5" fill="currentColor"/><rect x="8.9" y="18.8" width="6.2" height="3.2" rx="1.5" fill="currentColor"/><rect x="16" y="18.8" width="6.2" height="3.2" rx="1.5" fill="currentColor"/></svg>',
  cieleternel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9.4" r="4" fill="currentColor"/><path d="M12 3.2V1.6M7.6 5 6.4 3.8M16.4 5l1.2-1.2M5.8 9.4H4.2M18.2 9.4h1.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.8 12.4c1.9 3.2 5.7 5.2 10.2 5.2s8.3-2 10.2-5.2c-.6 5.8-4.8 9.8-10.2 9.8S2.4 18.2 1.8 12.4Z" fill="currentColor"/></svg>',
  chameau: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 13.2c.3-2.6 1.7-4.2 3.5-4.4.6-2.9 1.5-4.4 2.7-4.4 1.3 0 2.2 1.6 2.7 3.9.6-2.3 1.5-3.9 2.7-3.9 1.3 0 2.2 1.9 2.7 5 1.3.4 2-.4 2-2V5.6c0-1.7 1-2.7 2.5-2.7 1.7 0 2.8 1 2.8 2.2 0 .9-.6 1.4-1.6 1.4H21v3.3c0 3.3-1.4 5.3-3.6 6v6h-2.2V17.4l-1.2-.6H8.2l-1 .7v4.3H5V16c-.6-.2-1-.5-1.4-1l-.8 2-1-.4Z" fill="currentColor"/><circle cx="20.2" cy="4.9" r="0.55" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  lasso: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22 12.4 11.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(-45 16.4 7.6)"><ellipse cx="17.4" cy="7.6" rx="5.2" ry="3.7" fill="none" stroke="currentColor" stroke-width="1.7"/></g><path d="M12.4 11.6c-2.8-.6-4.6-2.6-4.4-5 .2-2.2 2.6-2.8 3-1.2.4 1.4-1.6 2-2.8 1" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 17.8l1.4 1.4M7.2 15.4l1.4 1.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  traite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.4 9.4C4.4 4.6 7.4 2 12 2s7.6 2.6 7.6 7.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.2 9h17.6l-2 11.4c-.2 1-.9 1.6-1.9 1.6H7.1c-1 0-1.7-.6-1.9-1.6Z" fill="currentColor"/><path d="M4.2 12.4h15.6M5.6 18.8h12.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 13.2c1 1.3 1.5 2 1.5 2.7a1.5 1.5 0 0 1-3 0c0-.7.5-1.4 1.5-2.7Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  chant: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="6" cy="18.4" rx="3.6" ry="2.9" fill="currentColor"/><ellipse cx="17.6" cy="16" rx="3.6" ry="2.9" fill="currentColor"/><path d="M8.7 18V5.2M20.3 15.6V2.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.8 4.8 21.2 2v4.2L7.8 9Z" fill="currentColor"/></svg>',
  vent: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 8.4h11.4a3 3 0 1 0-3-3M1.8 12.4h16.6a3.2 3.2 0 1 0-3.2-3.2M1.8 16.4h10.8a2.8 2.8 0 1 1-2.8 2.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  grandesteppe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="17" cy="6.4" r="3.4" fill="currentColor"/><path d="M3 6.2c1-1.1 2-1.1 2.8 0 .8-1.1 1.8-1.1 2.8 0M8 3c.7-.8 1.4-.8 2 0 .6-.8 1.3-.8 2 0" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.2 14.4c3.4-3.8 7.2-4 10.8-1.2 3.6-2 7.4-2 10.8.8v7.6H1.2Z" fill="currentColor"/><path d="M1 18.6c4-2.8 8.2-2.8 12-.4s6.6 2.2 10-.2M12 13.2c-1.4.8-2.4 1.6-3.2 2.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bottes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 1.8h9.2v9.8c0 1.5.9 2.3 2.5 2.9 2.5.9 4.3.4 5.3-1.5.9 3.9-.9 6-4 6H5.6Z" fill="currentColor"/><rect x="5.6" y="20" width="13.8" height="2.2" rx="0.8" fill="currentColor"/><path d="M5.4 5.2h9.4M8.4 14.6c.4-3.2 3.2-3.2 3.2-1.2 0 1.4-1.8 1.4-1.8.2M8.4 14.6c.4 1.7 2.6 2.4 5 2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pieges: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="matrix(1 0 0 1 0 0)"><path d="M2.8 11C4 5.8 7.6 3.4 12 3.4s8 2.4 9.2 7.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 8.2 7.2 5.6 8.6 10.2ZM10.8 4h2.4L12 9.2ZM19 8.2 16.8 5.6 15.4 10.2Z" fill="currentColor"/></g><g transform="matrix(1 0 0 -1 0 24)"><path d="M2.8 11C4 5.8 7.6 3.4 12 3.4s8 2.4 9.2 7.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 8.2 7.2 5.6 8.6 10.2ZM10.8 4h2.4L12 9.2ZM19 8.2 16.8 5.6 15.4 10.2Z" fill="currentColor"/></g><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="2.6" cy="12" r="1.7" fill="currentColor"/><circle cx="21.4" cy="12" r="1.7" fill="currentColor"/></svg>',
  tannage: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 1.8v20.4M20 1.8v20.4M1.8 4h20.4M1.8 20h20.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 6.8c1.2.9 2.5 1 4 1s2.8-.1 4-1l1.6 1.6c-1.2 2.4-1.2 4.8 0 7.2L16 17.2c-1.2-.8-2.2-1-2.9-.9L12 18.2l-1.1-1.9c-.7-.1-1.7.1-2.9.9l-1.6-1.6c1.2-2.4 1.2-4.8 0-7.2Z" fill="currentColor"/><path d="M7.2 7.6 4.6 4.6M16.8 7.6l2.6-3M7.2 16.4l-2.6 3M16.8 16.4l2.6 3" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  forge: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 9.6h4.8V8.2h15.8v3.2c-3.8.2-6 1.7-6.2 4.2h1.6l1.8 3.6v2.4H7.2v-2.4L9 15.6h1.8c-.3-2-1.6-3-3.8-3.2-2.8-.2-4.8-1-5.4-2.8Z" fill="currentColor"/><path d="M13 5.6V2M9.6 6 7.8 3.2M16.4 6l1.8-2.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  potions: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2.2h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.8 3h4.4v5.2c3.6 1 6 4 6 7.4 0 2.6-1.2 4.6-3 6H6.8c-1.8-1.4-3-3.4-3-6 0-3.4 2.4-6.4 6-7.4Z" fill="currentColor"/><path d="M11 4.6h2v4.7c3 .5 5.2 2.3 5.6 4.9-1.6 1-3.2.9-4.8.2-2-.9-4.6-1.3-8.2 0 .4-2.7 2.4-4.6 5.4-5.1Z" style="fill:var(--fp-fond,var(--bg))"/><circle cx="9.6" cy="17.4" r="1.05" style="fill:var(--fp-fond,var(--bg))"/><circle cx="13.6" cy="18.8" r="0.85" style="fill:var(--fp-fond,var(--bg))"/><circle cx="14.8" cy="16.2" r="0.7" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  tatouage: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 3.2 15.2 8.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.2 9.8l-1.6 1.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12 8.8 15.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.2 4.8l3 3" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.2 17.8c1.2-3 5.2-2.6 5.2.2 0 2.2-3 2.4-3 .6M7.4 18.4c1.8 3.4 7.2 3.8 9.6.4 1.4-2 4.6-1.8 4.6.6 0 1.8-2.4 1.9-2.4.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gibier: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 10.2C7 9 5.2 6.6 5.4 1.8M5.6 6 2.2 4.4M6.8 8.2 9 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.2 11.4 4 9.8c.3 2.6 2.2 4.2 5.2 4Z" fill="currentColor"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M10 10.2C7 9 5.2 6.6 5.4 1.8M5.6 6 2.2 4.4M6.8 8.2 9 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.2 11.4 4 9.8c.3 2.6 2.2 4.2 5.2 4Z" fill="currentColor"/></g><path d="M8.6 10h6.8l-1 7.6c-.3 2.4-1.2 4.2-2.4 4.2s-2.1-1.8-2.4-4.2Z" fill="currentColor"/><circle cx="10.2" cy="13.6" r="0.8" style="fill:var(--fp-fond,var(--bg))"/><circle cx="13.8" cy="13.6" r="0.8" style="fill:var(--fp-fond,var(--bg))"/><path d="M11 19h2l-1 1.2Z" style="fill:var(--fp-fond,var(--bg))"/></svg>',
  couture: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="2.8" width="11.2" height="3" rx=".9" fill="currentColor"/><rect x="2.8" y="18.2" width="11.2" height="3" rx=".9" fill="currentColor"/><path d="M4.4 6.6h8v10.8h-8Z" fill="currentColor"/><path d="M4 9.8l8.8-1.6M4 12.8l8.8-1.6M4 15.8l8.8-1.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.4 16.4c3 1.6 3.6-2.4 3.2-5.4-.4-3.2.8-6.2 3.4-6.6" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 3.6c0-1.2.6-2 1.4-2s1.4.8 1.4 2l-.8 18.2h-1.2Z" fill="currentColor"/><path d="M19.4 3.2v1.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fouilles: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 5.4C9.8.8 18.4 3 21.6 13.8 17.8 9 12.4 6.2 4.6 7.4c-1 .2-1.7-1.3-.8-2Z" fill="currentColor"/><path d="M15.4 7.2 4 20.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.2 21.4h7.2M17.2 18.4h2.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  recits: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 2.4h12.2c1.9 0 3 1.2 3 2.8v2h-4.4v11.6c0 1.7-1.2 2.8-2.8 2.8H5.2c-1.8 0-3-1.2-3-2.8v-2h2.2V4.4c0-1.2.8-2 2-2Z" fill="currentColor"/><path d="M17.2 7V5.2c0-1.5.7-2.4 1.8-2.4M4.6 17h8v1.8c0 1.5.8 2.4 1.9 2.4M7.4 6.8h6.8M7.4 10h6.8M7.4 13.2h4.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  conseil: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="3.8" r="2.4" fill="currentColor"/><circle cx="4.6" cy="6.8" r="2.3" fill="currentColor"/><circle cx="19.4" cy="6.8" r="2.3" fill="currentColor"/><path d="M7.6 13.2v-2.4c0-2.2 1.8-3.8 4.4-3.8s4.4 1.6 4.4 3.8v2.4ZM.6 17v-2.8C.6 11.8 2 10 4.6 10c1.5 0 2.6.6 3.2 1.6l-.4 5.4ZM23.4 17v-2.8c0-2.4-1.4-4.2-4-4.2-1.5 0-2.6.6-3.2 1.6l.4 5.4Z" fill="currentColor"/><circle cx="12" cy="16.6" r="5.6" style="fill:var(--fp-fond,var(--bg))"/><g transform="translate(12 15.8) scale(0.46) translate(-12 -12)"><path d="M12.6 1.8c.6 3.6 6.6 6 6.6 12.4 0 4.6-3.2 7.8-7.2 7.8s-7.2-3-7.2-7.4c0-3 1.6-5 3-6.6.2 1.6.8 2.6 1.8 3.2-.2-3.6.6-7 3-9.4Z" fill="currentColor"/><path d="M12.2 12.6c.4 1.8 2.8 2.8 2.8 5.2 0 1.7-1.3 2.9-3 2.9s-3-1.2-3-2.9c0-1.3.7-2.1 1.4-2.8.1.7.4 1.1.8 1.3-.1-1.4.2-2.7 1-3.7Z" style="fill:var(--fp-fond,var(--bg))"/></g><path d="M8 22l8-1.4M8 20.6l8 1.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  veille: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.6 2.4v13c-3.2-2.6-6-2.6-8.4.2-2.9 3.2-7.3 3-10.8 0L1.6 14l2-2.9c3.1 2 5.8 1.7 8.3-1.3 2.8-3.3 6.3-5.2 10.7-7.4Z" fill="currentColor"/><path d="M18.6 3.6v11M6.6 11.6 5.4 17" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 17.4c1.2 4.4 9.6 5.4 13-1.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.6 7.4 4.2 5.4M9 5.6 8.4 3.2M2.8 9.6.9 8.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  reserves: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2.2c1.3 1 2.6.2 4 .2s2.7.8 4-.2l1.2 1.4-2 3.6H8.8l-2-3.6Z" fill="currentColor"/><path d="M8.6 8.6h6.8c3.4 2.4 5.4 5.6 5.4 8.8 0 2.9-1.9 4.6-4.8 4.6H8c-2.9 0-4.8-1.7-4.8-4.6 0-3.2 2-6.4 5.4-8.8Z" fill="currentColor"/><path d="M12 20v-7.6M12 14.6c-1.8-.1-2.7-1-2.7-2.6M12 14.6c1.8-.1 2.7-1 2.7-2.6M12 17.4c-1.8-.1-2.7-1-2.7-2.6M12 17.4c1.8-.1 2.7-1 2.7-2.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cueillette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 11.6C4.6 5.2 7.4 2 12 2s7.4 3.2 7.4 9.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.6" cy="9.2" r="2.1" fill="currentColor"/><circle cx="12.4" cy="8" r="2.1" fill="currentColor"/><circle cx="15.8" cy="9.4" r="2" fill="currentColor"/><path d="M2 11.2h20l-2.2 9c-.3 1.1-1 1.8-2.1 1.8H6.3c-1.1 0-1.8-.7-2.1-1.8Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linejoin="round"/><path d="M3.2 14.8h17.6M4 18.4h16M8.4 11.8l1 10M12 11.8v10M15.6 11.8l-1 10" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  peche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 14.6c3-4 6.6-5.8 10.2-5.8 3 0 5.2 1.4 6.8 3.6l4-3.2c-.6 3.6-.6 7.2 0 10.8l-4-3.2c-1.6 2.2-3.8 3.6-6.8 3.6-3.6 0-7.2-1.8-10.2-5.8Z" fill="currentColor"/><circle cx="6.4" cy="13.6" r="0.95" style="fill:var(--fp-fond,var(--bg))"/><path d="M9.8 11.4c1.1 2 1.1 4.4 0 6.4M13.4 12.6c.7 1.3.7 2.7 0 4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 1.2v4.2a2.1 2.1 0 0 1-4.2 0V4.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="1.5" r="1" fill="currentColor"/></svg>',
  remedes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 9.8 19.8 2.6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.6 10.8h18.8c0 4.2-1.8 7-4.6 8.2l.8 3H6.4l.8-3c-2.8-1.2-4.6-4-4.6-8.2Z" fill="currentColor"/><path d="M10.4 9.8C6 10 3.4 7.4 3.6 3c4.2.2 6.8 2.6 6.8 6.8Z" fill="currentColor"/><path d="M5 4.4l5 5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 13.2v4M10 15.2h4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  danse: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="3.6" r="2.4" fill="currentColor"/><path d="M12.6 7.8 11.4 12.6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6 8.2 7 6.6 3.6 9.4M12.8 8.2l4.8 1.6 3.6-3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.8 11.4h4.2c1.4 2.6 3.4 4.2 6 5-3.8 2-10.4 2.4-15.6.4 2.4-1.2 4.2-3 5.4-5.4Z" fill="currentColor"/><path d="M9.6 17.6 8.2 21.8M13.6 17.6l3 3.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cartographie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 5 8 2.6v16.2l-6.4 2.6ZM9.2 2.6l5.6 2.6v16.2l-5.6-2.6ZM16 5.2l6.4-2.6v16.2L16 21.4Z" fill="currentColor"/><path d="M4 16.4c.8-2.4 2-3.2 3.8-3M10 12.6c1.6.2 2.4-.6 3.6-2.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.8 7.8l2.8 2.8M20.6 7.8l-2.8 2.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  peinture: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3.6C5.6 3.6 1.6 7.4 1.6 12.2S5.4 21 10.2 21c1.8 0 2.7-1 2.5-2.4-.3-1.9.5-2.9 2.3-2.9h2.2c2.1 0 3.4-1.4 3.4-3.6 0-4.9-4.2-8.5-9.6-8.5Z" fill="currentColor"/><circle cx="6.2" cy="11" r="1.5" style="fill:var(--fp-fond,var(--bg))"/><circle cx="9.6" cy="7.4" r="1.5" style="fill:var(--fp-fond,var(--bg))"/><circle cx="6.6" cy="15.8" r="1.4" style="fill:var(--fp-fond,var(--bg))"/><path d="M22 2 11.6 12.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 2l-7.4 7.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 8.8l1.6 1.6c-.6 2.2-2.4 3.2-5 2.8 1.4-.8 1.2-3.2 3.4-4.4Z" fill="currentColor"/></svg>',
  astronomie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.2 8.6 7l4.2 3.6 1.2 6 6.8 2.2L22 12l-9.2-1.4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3" cy="5.2" r="1.9" fill="currentColor"/><circle cx="8.6" cy="7" r="1.6" fill="currentColor"/><circle cx="12.8" cy="10.6" r="1.9" fill="currentColor"/><circle cx="14" cy="16.6" r="1.7" fill="currentColor"/><circle cx="20.6" cy="18.8" r="2" fill="currentColor"/><circle cx="21.6" cy="12" r="1.7" fill="currentColor"/><path d="M18 1.5999999999999996l0.8960000000000001 2.3040000000000003 2.3040000000000003 0.8960000000000001-2.3040000000000003 0.8960000000000001-0.8960000000000001 2.3040000000000003-0.8960000000000001-2.3040000000000003-2.3040000000000003-0.8960000000000001 2.3040000000000003-0.8960000000000001Z" fill="currentColor"/><path d="M6 13.400000000000002l0.8960000000000001 2.3040000000000003 2.3040000000000003 0.8960000000000001-2.3040000000000003 0.8960000000000001-0.8960000000000001 2.3040000000000003-0.8960000000000001-2.3040000000000003-2.3040000000000003-0.8960000000000001 2.3040000000000003-0.8960000000000001Z" fill="currentColor"/></svg>',
  fete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6v2.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="8.4" y="3.6" width="7.2" height="2" rx="0.7" fill="currentColor"/><rect x="8.4" y="16.4" width="7.2" height="2" rx="0.7" fill="currentColor"/><path d="M7.6 6.2h8.8c2.4 1.3 3.6 2.9 3.6 4.8s-1.2 3.5-3.6 4.8H7.6C5.2 14.5 4 12.9 4 11s1.2-3.5 3.6-4.8Z" fill="currentColor"/><path d="M9.8 6.4c-1.5 2.8-1.5 6.4 0 9.2M14.2 6.4c1.5 2.8 1.5 6.4 0 9.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 19.6v2M12 19.6v3M14 19.6v2" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  entrainement: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12v9.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.4 21.8h9.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.4 9.4h19.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="3.8" r="2.7" fill="currentColor"/><path d="M7.8 7.2h8.4l-1 9.8H8.8Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linejoin="round"/><path d="M9 9.4l6 5M15 9.4l-6 5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 8v2.8M19.4 8v2.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  union: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.2" cy="14.6" r="5.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15.8" cy="14.6" r="5.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.8 3.2h4.8l1.6 2L8.2 9.6 4.2 5.2Z" fill="currentColor"/><path d="M4.8 5.2h6.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  parent: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="4.2" r="2.8" fill="currentColor"/><path d="M3 21.8v-8.6C3 9.8 5 8 8 8s5 1.8 5 5.2v8.6Z" fill="currentColor"/><circle cx="17.6" cy="11.4" r="2.1" fill="currentColor"/><path d="M13.4 22.4v-4c0-2.6 1.7-4.1 4.2-4.1s4.2 1.5 4.2 4.1v4Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linejoin="round"/><path d="M8 15.4v6.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  camaraderie: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(12 12) scale(.84) translate(-12 -11)"><g transform="rotate(14 7 14)"><path d="M2.6 8.8h8v9.8c0 1.3-.8 2.2-2.1 2.2H4.7c-1.3 0-2.1-.9-2.1-2.2Z" fill="currentColor"/><path d="M2.4 11.2H1.6C.4 11.2-.4 12-.4 13.2v2.4c0 1.2.8 2 2 2h.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 12.4v5M8 12.4v5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="matrix(-1 0 0 1 24 0)"><g transform="rotate(14 7 14)"><path d="M2.6 8.8h8v9.8c0 1.3-.8 2.2-2.1 2.2H4.7c-1.3 0-2.1-.9-2.1-2.2Z" fill="currentColor"/><path d="M2.4 11.2H1.6C.4 11.2-.4 12-.4 13.2v2.4c0 1.2.8 2 2 2h.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 12.4v5M8 12.4v5" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g></g><path d="M12 5.6V1.8M8.8 6 7.2 3M15.2 6l1.6-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  rivalite: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.4" cy="10" r="2.9" fill="currentColor"/><path d="M.8 21.6v-2.2c0-3 1.8-4.9 4.6-4.9s4.6 1.9 4.6 4.9v2.2Z" fill="currentColor"/><g transform="matrix(-1 0 0 1 24 0)"><circle cx="5.4" cy="10" r="2.9" fill="currentColor"/><path d="M.8 21.6v-2.2c0-3 1.8-4.9 4.6-4.9s4.6 1.9 4.6 4.9v2.2Z" fill="currentColor"/></g><path d="M13.2 1.4 9 7.8h2.4l-1 5 4.6-6.8h-2.5Z" fill="currentColor"/></svg>',
  secret: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 11V7.4a4.8 4.8 0 0 1 9.6 0V11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="4" y="10.4" width="16" height="11.2" rx="2" fill="currentColor"/><circle cx="12" cy="14.6" r="1.7" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 15v3.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  souvenir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.4c1.9 2.3 2.9 3.7 2.9 5.1a2.9 2.9 0 0 1-5.8 0c0-1.4 1-2.8 2.9-5.1Z" fill="currentColor"/><path d="M12 8.4v2.2" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 10.8h6.8v8.4H8.6Z" fill="currentColor"/><path d="M10.8 10.8v3.4M13.4 10.8v2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.4 18.4c0 1.9 1.5 3 3.8 3h7.6c2.3 0 3.8-1.1 3.8-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19.8h14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  trahison: '<svg viewBox="0 0 24 24" aria-hidden="true"><path transform="translate(12 13.6) scale(1.02)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/><path d="M20.8 3 8 15.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.2 6 18 7.8 9.2 16.2 6.8 17.2l1-2.4Z" fill="currentColor"/><path d="M14.8 4.8l4.4 4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.4 6.6 21 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eternel: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(45 12 12)"><path d="M8.2 18.4V7a1.9 1.9 0 0 1 3.8 0v10a1.9 1.9 0 0 0 3.8 0V8.2M5.6 15.8H17a1.9 1.9 0 0 0 0-3.8H7a1.9 1.9 0 0 1 0-3.8h8.8M15.8 8.2V6.6a1.9 1.9 0 1 1 1.6 1.6H15.8M8.2 15.8v1.6a1.9 1.9 0 1 1-1.6-1.6H8.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  famille: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.6" cy="5" r="2.7" fill="currentColor"/><circle cx="17.4" cy="5" r="2.7" fill="currentColor"/><path d="M1.6 20.8v-7c0-3 1.9-4.9 5-4.9s5 1.9 5 4.9v7ZM12.4 20.8v-7c0-3 1.9-4.9 5-4.9s5 1.9 5 4.9v7Z" fill="currentColor"/><path d="M7.6 22.6v-3.4c0-2.5 1.7-4 4.4-4s4.4 1.5 4.4 4v3.4Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="13" r="2.5" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2"/></svg>',
  naissance: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.4" cy="9.6" r="2.5" fill="currentColor"/><path d="M9.6 11.6c.4-2 1.8-3 4-3 3.6 0 6.2 1.2 7.2 3Z" fill="currentColor"/><path d="M2.2 12.8h19.6l-1.8 5.6H4Z" fill="currentColor"/><path d="M7.6 13.4l.6 4.6M12 13.4V18M16.4 13.4l-.6 4.6" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.8 19c5.4 3.4 13 3.4 18.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(17 4.4) scale(0.36)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/></svg>',
  transmission: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(12 7.4) scale(0.62) translate(-12 -12)"><path d="M12.6 1.8c.6 3.6 6.6 6 6.6 12.4 0 4.6-3.2 7.8-7.2 7.8s-7.2-3-7.2-7.4c0-3 1.6-5 3-6.6.2 1.6.8 2.6 1.8 3.2-.2-3.6.6-7 3-9.4Z" fill="currentColor"/><path d="M12.2 12.6c.4 1.8 2.8 2.8 2.8 5.2 0 1.7-1.3 2.9-3 2.9s-3-1.2-3-2.9c0-1.3.7-2.1 1.4-2.8.1.7.4 1.1.8 1.3-.1-1.4.2-2.7 1-3.7Z" style="fill:var(--fp-fond,var(--bg))"/></g><path d="M7.2 13.6h9.6l-1 2.6H8.2Z" fill="currentColor"/><path d="M9.2 17.2h5.6l-1.4 5.2h-2.8Z" fill="currentColor"/></svg>',
  attirance: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-12 8.4 9)"><path transform="translate(8.6 8.8) scale(0.86)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/></g><g transform="rotate(12 16 15.6)"><path transform="translate(15.8 15.6) scale(0.72)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.6"/></g></svg>',
  separation: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.7 22v-5.6C11.7 11.2 4.8 11.6 4.8 5.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 1.2 8.8 6.8H.8Z" fill="currentColor"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M11.7 22v-5.6C11.7 11.2 4.8 11.6 4.8 5.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 1.2 8.8 6.8H.8Z" fill="currentColor"/></g><path d="M12 12.6v9.8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  reconciliation: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 10.6c2.8.9 5 .5 6.6-.9C5.8 7.8 4.8 5.2 5.2 1.8c4.8.8 8.2 3.4 9.4 7 .7-1.9 2-2.9 3.7-2.9 1.5 0 2.5.7 3 1.9l1.7 1-1.9.9c-.2 5.3-3.4 9.1-8.5 9.1-2 0-3.7-.4-5.1-1.3l-4.7 3.7 1.3-5C2.7 14.6 1.8 12.8 1.6 10.6Z" fill="currentColor"/><circle cx="18.6" cy="8.4" r="0.75" style="fill:var(--fp-fond,var(--bg))"/><path d="M8.4 9.8c2 1.8 4.4 2 6.2-1M8 17.3c-1.5-.5-2.7-1.2-3.7-2.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  exploration: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.8 7.2 13.8 13.8 7.2 16.8 10.2 10.2Z" fill="currentColor"/><circle cx="12" cy="12" r="1.3" style="fill:var(--fp-fond,var(--bg))"/><path d="M12 4.8v.6M12 18.6v.6M4.8 12h.6M18.6 12h.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  blessure: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-45 12 12)"><rect x="1.4" y="7.8" width="21.2" height="8.4" rx="4.2" fill="currentColor"/><path d="M8.2 8v8M15.8 8v8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10.4" cy="10.4" r="0.75" style="fill:var(--fp-fond,var(--bg))"/><circle cx="13.6" cy="10.4" r="0.75" style="fill:var(--fp-fond,var(--bg))"/><circle cx="10.4" cy="13.6" r="0.75" style="fill:var(--fp-fond,var(--bg))"/><circle cx="13.6" cy="13.6" r="0.75" style="fill:var(--fp-fond,var(--bg))"/><circle cx="12" cy="12" r="0.75" style="fill:var(--fp-fond,var(--bg))"/></g></svg>',
  chance: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12c.4 4 1.8 7.2 4.4 9.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(0 12 10.4)"><path transform="translate(12 4.9) scale(0.55)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/></g><g transform="rotate(90 12 10.4)"><path transform="translate(12 4.9) scale(0.55)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/></g><g transform="rotate(180 12 10.4)"><path transform="translate(12 4.9) scale(0.55)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/></g><g transform="rotate(270 12 10.4)"><path transform="translate(12 4.9) scale(0.55)" d="M0 8.2-7.6.7C-9.7-1.5-9.3-5-6.7-6.4-4.4-7.7-1.7-6.9 0-4.7 1.7-6.9 4.4-7.7 6.7-6.4 9.3-5 9.7-1.5 7.6.7Z" fill="currentColor"/></g></svg>',
  magie: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21 13 11" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.6 12.2l1.2 1.2" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 1.5999999999999996l1.5120000000000002 3.888 3.888 1.5120000000000002-3.888 1.5120000000000002-1.5120000000000002 3.888-1.5120000000000002-3.888-3.888-1.5120000000000002 3.888-1.5120000000000002Z" fill="currentColor"/><path d="M7.6 2.5999999999999996l0.8400000000000001 2.16 2.16 0.8400000000000001-2.16 0.8400000000000001-0.8400000000000001 2.16-0.8400000000000001-2.16-2.16-0.8400000000000001 2.16-0.8400000000000001Z" fill="currentColor"/><path d="M19.4 14.2l0.8400000000000001 2.16 2.16 0.8400000000000001-2.16 0.8400000000000001-0.8400000000000001 2.16-0.8400000000000001-2.16-2.16-0.8400000000000001 2.16-0.8400000000000001Z" fill="currentColor"/></svg>',
  navigation: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.6 15V1.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.8 2.6c4.6 1.6 7.4 5.6 8 11h-8ZM10.4 5c-3.6 1.6-6 4.6-7 8.6h7Z" fill="currentColor"/><path d="M12.8 6.4l5 .6M12.8 10l7.6.4M10.4 9.4l-5 .8" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 15h20c-.6 1.9-1.6 3.4-3 4.6H5C3.6 18.4 2.6 16.9 2 15Z" fill="currentColor"/><path d="M2 22c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0 3.3-1.2 5 0 3.3 1.2 5 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  nage: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18.6" cy="10.2" r="2.7" fill="currentColor"/><path d="M3 14 12.8 10.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.8 10.2 10.2 5.4 16 3.8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.8 17.6c1.7-1.4 3.4-1.4 5.1 0s3.4 1.4 5.1 0 3.4-1.4 5.1 0 3.4 1.4 5.1 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.8 21.4c1.7-1.4 3.4-1.4 5.1 0s3.4 1.4 5.1 0 3.4-1.4 5.1 0 3.4 1.4 5.1 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plongee: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 3.6c1.7-1.4 3.4-1.4 5.1 0s3.4 1.4 5.1 0 3.4-1.4 5.1 0 3.4 1.4 5.1 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.2" cy="12.6" r="2.6" fill="currentColor"/><path d="M13.6 13.2 8 14.4" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 14.4 2.4 12.6M8 14.4 3 17.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 13.8 15.8 18.4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20.6" cy="8" r="1" fill="currentColor"/><circle cx="18" cy="7" r="0.7" fill="currentColor"/></svg>',
  defaite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 2.6H17.4V8c0 3.6-2 6.2-4.2 7v2.6h3.4V21H7.4v-3.4h3.4V15C8.6 14.2 6.6 11.6 6.6 8Z" fill="currentColor"/><path d="M6.4 4.6H3.2c0 3.6 1.4 5.6 4 6M17.6 4.6h3.2c0 3.6-1.4 5.6-4 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.8 1.6 10.6 6l3 2.2-2.4 4.2" fill="none" stroke="var(--fp-fond,var(--bg))" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  saucisson: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 16.6 15 9" fill="none" stroke="currentColor" stroke-width="8.4" stroke-linecap="round"/><path d="M4.4 19.6 2 22M2 19.2l2.8 2.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 12.6l6.4 6.4M8.4 9.2l6.4 6.4" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/><ellipse cx="16.8" cy="7.2" rx="3.7" ry="5.4" transform="rotate(-45 16.8 7.2)" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/><circle cx="15.6" cy="5.8" r=".9" style="fill:var(--fp-fond,var(--bg))"/><circle cx="18.2" cy="8.4" r=".9" style="fill:var(--fp-fond,var(--bg))"/><circle cx="17.6" cy="5.6" r=".6" style="fill:var(--fp-fond,var(--bg))"/></svg>',
};
// Icônes au choix du joueur, par famille : [clé de FP_SVG, nom]. Les clés sont enregistrées dans les fiches : ne jamais les renommer.
const FP_ICONS = [
  ['Liens', [['coeur', 'Cœur'], ['brise', 'Cœur brisé'], ['eclair', 'Coup de foudre'], ['demicoeur', 'Demi-cœur'], ['maison', 'Foyer'], ['arbre', 'Arbre'], ['cle', 'Clé'], ['fleches', 'Flèches croisées'], ['lettre', 'Lettre'], ['union', 'Union'], ['parent', 'Parent et enfant'], ['camaraderie', 'Camaraderie'], ['rivalite', 'Rivalité'], ['secret', 'Secret'], ['souvenir', 'Souvenir'], ['trahison', 'Trahison'], ['eternel', 'Lien éternel'], ['famille', 'Famille'], ['naissance', 'Naissance'], ['transmission', 'Transmission'], ['attirance', 'Attirance'], ['separation', 'Séparation'], ['reconciliation', 'Réconciliation']]],
  ['Compagnons', [['patte', 'Patte'], ['ours', 'Patte d\'ours'], ['cheval', 'Cheval'], ['rapace', 'Rapace'], ['balbuzard', 'Balbuzard']]],
  ['Lieux', [['yourte', 'Yourte'], ['etal', 'Étal'], ['temple', 'Temple']]],
  ['Savoir-faire', [['fer', 'Fer à cheval'], ['oeil', 'Œil'], ['parole', 'Parole'], ['drapeau', 'Drapeau'], ['livre', 'Livre'], ['lecture', 'Lecture'], ['hache', 'Hache'], ['hachette', 'Hachette'], ['meditation', 'Méditation'], ['haltere', 'Haltère'], ['marmite', 'Marmite'], ['pieces', 'Pièces'], ['engrenage', 'Engrenage'], ['moto', 'Moto'], ['boule', 'Boule de danse'], ['feuille', 'Feuille'], ['traces', 'Traces de sabots'], ['main', 'Main'], ['soinbete', 'Soin des bêtes'], ['plume', 'Plume'], ['percearmure', 'Perce-armure'], ['nage', 'Nage'], ['plongee', 'Plongée']]],
  ['Armes', [['arc', 'Arc'], ['arbalete', 'Arbalète'], ['lame', 'Lame'], ['bouclier', 'Bouclier'], ['lance', 'Lance'], ['javelot', 'Javelot'], ['baton', 'Bâton'], ['poing', 'Poing'], ['pied', 'Pied'], ['tonfa', 'Tonfa'], ['armepoing', 'Arme de poing'], ['autre', 'Armes croisées']]],
  ['Caractère', [['gourmand', 'Gourmand'], ['placide', 'Placide'], ['fier', 'Fier'], ['courageux', 'Courageux'], ['leader', 'Leader'], ['desordre', 'Désordre'], ['couronne', 'Couronne'], ['gemme', 'Gemme'], ['flamme', 'Flamme']]],
  ['Qualités', [['joie', 'Joie'], ['ruse', 'Ruse'], ['sagesse', 'Sagesse'], ['loyaute', 'Loyauté'], ['generosite', 'Générosité'], ['protection', 'Protection'], ['patience', 'Patience'], ['curiosite', 'Curiosité'], ['reverie', 'Rêverie'], ['determination', 'Détermination'], ['justice', 'Justice'], ['farces', 'Farces'], ['douceur', 'Douceur'], ['honneur', 'Honneur'], ['inventivite', 'Inventivité'], ['force', 'Force'], ['agilite', 'Agilité'], ['precision', 'Précision'], ['perseverance', 'Persévérance'], ['hospitalite', 'Hospitalité'], ['sangfroid', 'Sang-froid'], ['liberte', 'Liberté']]],
  ['Défauts', [['colere', 'Colère'], ['entetement', 'Entêtement'], ['paresse', 'Paresse'], ['bavardage', 'Bavardage'], ['melancolie', 'Mélancolie'], ['mefiance', 'Méfiance'], ['impulsivite', 'Impulsivité'], ['solitude', 'Solitude'], ['vanite', 'Vanité'], ['maladresse', 'Maladresse'], ['jalousie', 'Jalousie'], ['avarice', 'Avarice'], ['mensonge', 'Mensonge'], ['susceptibilite', 'Susceptibilité'], ['peur', 'Peur'], ['ivresse', 'Ivresse'], ['cruaute', 'Cruauté'], ['sournoiserie', 'Sournoiserie'], ['naivete', 'Naïveté'], ['indecision', 'Indécision'], ['defaite', 'Défaite']]],
  ['Steppe', [['bokh', 'Bökh'], ['chevauchee', 'Chevauchée'], ['troupeau', 'Troupeau'], ['airag', 'Airag'], ['vielle', 'Vielle à tête de cheval'], ['osselets', 'Osselets'], ['feudecamp', 'Feu de camp'], ['chamane', 'Chamane'], ['nomade', 'Vie nomade'], ['ovoo', 'Ovoo'], ['cieleternel', 'Ciel éternel'], ['chameau', 'Chameau'], ['lasso', 'Lasso'], ['traite', 'Traite'], ['chant', 'Chant'], ['vent', 'Vent'], ['grandesteppe', 'Grande steppe'], ['bottes', 'Bottes']]],
  ['Vie de l\'iloh', [['pieges', 'Pièges'], ['tannage', 'Tannage'], ['forge', 'Forge'], ['potions', 'Potions'], ['tatouage', 'Tatouage'], ['gibier', 'Gibier'], ['couture', 'Couture'], ['fouilles', 'Fouilles'], ['recits', 'Récits'], ['conseil', 'Conseil'], ['veille', 'Veille'], ['reserves', 'Réserves'], ['cueillette', 'Cueillette'], ['peche', 'Pêche'], ['remedes', 'Remèdes'], ['danse', 'Danse'], ['cartographie', 'Cartographie'], ['peinture', 'Peinture'], ['astronomie', 'Astronomie'], ['fete', 'Fête'], ['entrainement', 'Entraînement']]],
  ['Divers', [['exploration', 'Exploration'], ['blessure', 'Blessure'], ['chance', 'Chance'], ['magie', 'Magie'], ['navigation', 'Navigation'], ['saucisson', 'Saucisson']]],
];
const FP_IC_NAME = Object.fromEntries(FP_ICONS.flatMap(g => g[1]));
// Listes : colonnes [clé, libellé, exemple] ; ic : famille d'icônes montrée en premier ; ic0 : icône posée quand rien n'est choisi ; big : dernière colonne sur plusieurs lignes.
const FP_NOTE = [['n', 'Nom', ''], ['d', 'Précision', '']];
const FP_LISTS = {
  passions: { t: 'Passions et engagements', ic: 'Savoir-faire', add: 'une passion', cols: [['n', 'Passion', 'Ex. : Travail du bois'], ['d', 'Précision', 'Facultatif']] },
  lieux:    { t: 'Lieux fréquentés', ic: 'Lieux', add: 'un lieu', cols: [['n', 'Lieu', 'Ex. : Khurdan Iloh'], ['d', 'Précision', 'Ex. : Tous les jours']] },
  rumeurs:  { t: "Ce qu'on raconte", add: 'une rumeur', cols: [['d', 'Rumeur', 'Ce qui se dit autour du feu…']], big: true, wide: true },
  aime:     { t: 'Aime', ic: 'Qualités', add: 'une chose aimée', cols: [['n', 'Aime', 'Ex. : Les matins de brume']] },
  aimepas:  { t: "N'aime pas", ic: 'Défauts', add: 'une chose détestée', cols: [['n', "N'aime pas", 'Ex. : Attendre']] },
  amours:   { t: 'Amours', add: 'un amour', cols: FP_NOTE, ic: 'Liens', ic0: 'coeur' },
  famille:  { t: 'Famille', ic: 'Liens', add: 'un proche', cols: [['n', 'Nom', ''], ['d', 'Lien', 'Ex. : Père · chasseur']] },
  amities:  { t: 'Amitiés', ic: 'Liens', add: 'une amitié', cols: [['n', 'Nom', ''], ['d', 'Lien', "Ex. : Ami d'enfance"]] },
  pro:      { t: 'Professionnelles', ic: 'Liens', add: 'une relation', cols: [['n', 'Nom', ''], ['d', 'Lien', 'Ex. : Cliente régulière']] },
  froid:    { t: 'En froid', ic: 'Liens', add: 'une personne en froid', cols: [['n', 'Nom', ''], ['d', 'Raison', 'Ex. : Dispute au marché']] },
  compagnons: { t: 'Compagnons', add: 'un compagnon', cols: [['n', 'Nom', ''], ['d', 'Espèce', 'Ex. : Aigle royal']], ic: 'Compagnons', ic0: 'patte', wide: true },
  titres:   { t: 'Titres', ic: 'Qualités', add: 'un titre', cols: [['n', 'Titre', 'Ex. : Maître de chasse'], ['d', 'Description', 'Comment ce titre a été acquis…']], big: true },
  comp:     { t: 'Compétences', ic: 'Savoir-faire', add: 'une compétence', cols: [['n', 'Compétence', 'Ex. : Pistage'], ['d', 'Niveau et bonus', '', 'niv']] },
  armes:    { t: "Maîtrises d'arme", add: 'une arme', cols: [['n', 'Arme', 'Ex. : Arc'], ['d', 'Niveau et bonus', '', 'niv']], ic: 'Armes', ic0: 'autre' },
  resist:   { t: 'Résistances', add: 'une résistance', cols: [['n', 'Résistance', 'Ex. : Physique', 'sug'], ['d', 'Niveau et bonus', '', 'niv']] },
  inv:      { t: 'Inventaire', add: 'un objet', cols: [['n', 'Objet', 'Ex. : Potion de soin'], ['q', 'Quantité', '1']] },
  bonus:    { t: 'Bonus de combat', add: 'un bonus', cols: [['v', 'Valeur', '+2'], ['d', 'Bonus', 'Ex. : Entraînement régulier (constitution)']], big: true },
  malus:    { t: 'Malus', ic: 'Caractère', add: 'un malus', cols: [['n', 'Nom', 'Ex. : Colérique'], ['d', 'Explication', '']], big: true },
};
const fpStr = v => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';
const fpRows = (f, k) => (Array.isArray(f?.[k]) ? f[k] : []).filter(r => r && typeof r === 'object');
const fpFull = (r, k) => FP_LISTS[k].cols.some(([c]) => fpStr(r[c]).trim()) || !!fpStr(r.v).trim();
const fpClean = (k, v) => FP_LISTS[k] ? (v || []).filter(r => fpFull(r, k)) : v ?? '';
const fpSame = (a, b) => { const s = v => JSON.stringify(v ?? '', (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x); return s(a) === s(b); };
const fpEmpty = f => !f || !Object.entries(f).some(([k, v]) => k === 'updatedAt' ? false : FP_LISTS[k] ? fpRows(f, k).some(r => fpFull(r, k)) : k === 'stats' ? Object.values(v || {}).some(x => x?.v || x?.p) : Array.isArray(v) ? v.length : v);

// Enregistrement : seules les rubriques modifiées partent, peu après la saisie (et aussitôt en quittant un champ ou l'appli).
const fpTouch = (id, k, now) => { (fpDirty[id] ||= new Set()).add(k); clearTimeout(fpTimer[id]); if (now) fpFlush(id); else fpTimer[id] = setTimeout(() => fpFlush(id), 700); };
const fpFlush = id => { clearTimeout(fpTimer[id]); const d = fpDirty[id]; if (!d?.size) return;
  const out = Object.fromEntries([...d].map(k => [k, fpClean(k, FICHES[id]?.[k])])); d.clear(); window.RP_SYNC?.saveFiche?.(id, out); };
const fpFlushAll = () => Object.keys(fpDirty).forEach(fpFlush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') fpFlushAll(); });
window.addEventListener('pagehide', fpFlushAll);
// Version reçue de la base : une rubrique en cours de saisie ici n'est pas remplacée.
const ficheApply = (id, d) => {
  // Renvoie vrai si quelque chose a changé à l'écran (l'écho de notre propre saisie ne réaffiche rien).
  if (!d) { if (fpDirty[id]?.size || FICHES[id] === null) return false; FICHES[id] = null; return true; }
  let ch = FICHES[id] === undefined; const f = FICHES[id] ||= {};
  new Set([...Object.keys(f), ...Object.keys(d)]).forEach(k => { if (!fpDirty[id]?.has(k) && !fpSame(fpClean(k, f[k]), d[k] ?? (FP_LISTS[k] ? [] : ''))) { if (k in d) f[k] = d[k]; else delete f[k]; if (k !== 'updatedAt') ch = true; } });
  return ch;
};

// Images : chargées seulement quand la fiche est ouverte, posées sans réafficher la page.
const fpImgOk = s => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const fpImgAsked = new Set();
const fpPaint = (id, k) => document.querySelectorAll(`#view [data-fp-img="${CSS.escape(id + '/' + k)}"]`).forEach(im => { const s = FP_IMG[id + '/' + k]; if (s) { im.src = s; im.hidden = false; } });
const fpLoadImgs = id => { const f = FICHES[id]; if (!f) return;
  [fpStr(f.portrait), ...fpGal(f).map(g => g.k)].filter(Boolean).forEach(k => { const key = id + '/' + k; if (FP_IMG[key]) return fpPaint(id, k);
    if (fpImgAsked.has(key) || !window.RP_SYNC?.loadFicheImg) return; fpImgAsked.add(key);
    RP_SYNC.loadFicheImg(id, k).then(s => { if (fpImgOk(s)) { FP_IMG[key] = s; fpPaint(id, k); } else fpImgAsked.delete(key); }, () => fpImgAsked.delete(key)); }); };
const fpGal = f => (Array.isArray(f?.gallery) ? f.gallery : []).filter(g => g && /^[a-z0-9]+$/.test(fpStr(g.k)));
const fpImgTag = (id, k, alt) => { const s = FP_IMG[id + '/' + k]; return `<img data-fp-img="${esc(id + '/' + k)}" alt="${esc(alt)}"${s ? ` src="${s}"` : ' hidden'}>`; };

// Naissance : le joueur choisit le jour et le mois et écrit l'âge, jamais d'année (elle n'a pas de sens en jeu).
// « born » garde « AAAA-MM-JJ » : l'année, déduite de l'âge et jamais affichée, le fait avancer à chaque anniversaire. Morceau inconnu : vide (« -06-12 »).
// Sans jour ni mois sur la fiche : l'anniversaire déjà connu de l'appli. « age » : texte libre (« Environ 55 ans »), ou âge sans mois.
const fpBorn = (id, f) => { const m = /^(\d{4})?-(\d{2})?-(\d{2})?$/.exec(fpStr(f?.born)) || [], b = BIRTHDAYS[id], own = m[2] || m[3];
  return { y: m[1] ? +m[1] : null, mo: own ? +m[2] || 0 : b ? b[0] + 1 : 0, day: own ? +m[3] || 0 : b ? b[1] : 0 }; };
// Années entre le 1er janvier de l'année de naissance et le dernier anniversaire (sans jour connu : le 1er du mois ; né un 29 février : le 28 les années non bissextiles, comme bdayOn).
const fpYears = (mo, day) => { const m = rpDay.getMonth() + 1, y = rpDay.getFullYear(); return y - (m < mo || (m === mo && rpDay.getDate() < Math.min(day || 1, new Date(y, mo, 0).getDate())) ? 1 : 0); };
const fpAge = (id, f) => { const { y, mo, day } = fpBorn(id, f), a = y && mo ? fpYears(mo, day) - y : -1; return a >= 0 ? String(a) : fpStr(f?.age).trim(); };
const fpNum = v => { const m = /^(\d{1,4})(?:\s*ans?)?$/i.exec(v.trim()); return m ? +m[1] : null; };
// Âge en chiffres écrit sans année alors que l'anniversaire est connu : on en déduit l'année, sinon il n'avancerait jamais.
const fpAgeFix = (id, f) => { const { y, mo, day } = fpBorn(id, f), n = fpNum(fpStr(f?.age)); if (y || !mo || n === null) return; const two = x => x ? String(x).padStart(2, '0') : '';
  f.born = `${String(fpYears(mo, day) - n).padStart(4, '0')}-${two(mo)}-${two(day)}`; f.age = ''; fpTouch(id, 'age'); fpTouch(id, 'born'); };
const fpDays = (mo, day) => `<option value="">Jour</option>${Array.from({ length: mo ? new Date(2000, mo, 0).getDate() : 31 }, (_, i) => `<option value="${i + 1}"${i + 1 === day ? ' selected' : ''}>${i + 1}</option>`).join('')}`;
const fpBornForm = (id, f) => { const { mo, day } = fpBorn(id, f); return `<div class="fp-born">
      <label class="fp-f"><span>Jour de naissance</span><select id="fp-jour" data-fp-b="jour">${fpDays(mo, day)}</select></label>
      <label class="fp-f"><span>Mois de naissance</span><select id="fp-mois" data-fp-b="mois"><option value="">Mois</option>${MONTHS.map((m, i) => `<option value="${i + 1}"${i + 1 === mo ? ' selected' : ''}>${m[0].toUpperCase() + m.slice(1)}</option>`).join('')}</select></label>
      <label class="fp-f"><span>Âge</span><input type="text" id="fp-age" data-fp-b="age" value="${esc(fpAge(id, f))}" placeholder="Ex. : 27" autocomplete="off"></label></div>
      <p class="reserved">Avec un mois de naissance et un âge en chiffres, l'âge avance tout seul à chaque anniversaire. Âge incertain : écris par exemple « Environ 55 ans », il restera tel quel.</p>`; };
const fpBornInput = (id, f, t, now) => { const $ = k => document.getElementById('fp-' + k), mo = +$('mois').value, age = $('age').value, n = fpNum(age);
  let day = +$('jour').value;
  if (t.id === 'fp-mois') { day = mo ? Math.min(day, new Date(2000, mo, 0).getDate()) : day; $('jour').innerHTML = fpDays(mo, day); }
  const y = mo && n !== null ? String(fpYears(mo, day) - n).padStart(4, '0') : '', two = x => x ? String(x).padStart(2, '0') : '';
  f.born = y || mo || day ? `${y}-${two(mo)}-${two(day)}` : ''; f.age = y ? '' : age;
  fpTouch(id, 'age'); fpTouch(id, 'born', now); };
const fpBirth = (id, f) => {
  const { mo, day } = fpBorn(id, f), a = fpAge(id, f), k = fpNum(a), age = k === null ? a : k + (k > 1 ? ' ans' : ' an'); if (!mo) return { age, line: '' };
  const n = Math.ceil(mo / 2), ord = (x, one) => `${x}<sup>${x === 1 ? one : 'e'}</sup>`, lune = `${ord(n, 're')} lune ${mo % 2 ? 'astrale' : 'ombrale'} (${KHURDAN_MOONS[mo][1]})`;
  return { age, line: `Né${isFem(id) ? 'e' : ''} ${day ? `le ${ord(day, 'er')} soleil de` : 'pendant'} la ${lune}` };
};
const fpUrl = v => { try { const u = new URL(fpStr(v).trim()); return u.protocol === 'https:' || u.protocol === 'http:' ? u : null; } catch { return null; } };
const fpLieuIc = n => /iloh/i.test(n) ? 'yourte' : /ralliement/i.test(n) ? 'etal' : /liujia/i.test(n) ? 'temple' : null;
const FP_TRI = '<svg class="fp-tri" viewBox="0 0 34 22"><g stroke="#b9785a" stroke-width="1" stroke-linejoin="round"><path d="M2 5h8l-4 9Z" fill="#5e4232"/><path d="M12 3h10l-5 15Z" fill="#c9ae8f"/><path d="M24 5h8l-4 9Z" fill="#5e4232"/></g></svg>';
// Icône d'une ligne : celle choisie, sinon celle de la liste (ou du lieu reconnu à son nom).
const fpIc = (k, r) => { const L = FP_LISTS[k]; if (!L.ic) return ''; const i = fpStr(r.ic); if (Object.hasOwn(FP_IC_NAME, i)) return FP_SVG[i];
  if (k === 'lieux') { const l = fpLieuIc(fpStr(r.n)); return l ? FP_SVG[l] : icon('pin'); } return L.ic0 ? FP_SVG[L.ic0] : ''; };
const fpTodo = '<p class="fp-todo">À compléter.</p>';
// Rubriques vides : absentes de la fiche affichée ; le formulaire, lui, les montre toutes.
const fpPart = (t, html) => html ? `<section><h2>${t}</h2>${html}</section>` : '';
const fpText = v => fpStr(v).trim() ? `<p class="fp-text">${esc(fpStr(v).trim())}</p>` : '';
const fpSubs = (f, ks) => (h => h ? `<div class="fp-subs">${h}</div>` : '')(ks.map(k => fpList(f, k)).join(''));
const fpHead = id => { const c = C.find(x => x.id === id); return `<h1>${c.name}${c.surname ? `<span class="fp-surname">${c.surname}</span>` : ''}</h1>
  <div class="fp-orn" aria-hidden="true"><span></span>${FP_TRI}<span></span></div>`; };

const fpList = (f, k) => { const L = FP_LISTS[k], rows = fpRows(f, k).filter(r => fpFull(r, k));
  if (!rows.length) return '';
  return `<div class="fp-sub${L.wide ? ' wide' : ''}"><h3>${L.t}</h3><ul class="fp-people${k === 'compagnons' ? ' row' : ''}">${rows.map(r => k === 'rumeurs' ? `<li class="fp-rumor">${esc(fpStr(r.d))}</li>`
    : `<li><strong>${fpIc(k, r)}${esc(fpStr(r.n) || '…')}</strong>${fpStr(r.d) ? `<small>${esc(fpStr(r.d))}</small>` : ''}</li>`).join('')}</ul></div>`; };
// Titres acquis : rubrique pliable au-dessus de « Fiche de jeu », absente tant qu'aucun titre n'est écrit.
const fpTitresHtml = (id, f) => { const rows = fpRows(f, 'titres').filter(r => fpFull(r, 'titres')); if (!rows.length) return '';
  return `<details class="fp-sheet" data-fp-fold="${id}:titres"${fpOpen.has(id + ':titres') ? ' open' : ''}><summary><span class="fp-sum">Titres</span><span class="fp-hint"><span>Toucher pour révéler</span></span></summary><div class="fp-sheet-body">
    <ul class="fp-people fp-titres">${rows.map(r => `<li><strong>${fpIc('titres', r)}${esc(fpStr(r.n) || '…')}</strong>${fpStr(r.d).trim() ? `<small>${esc(fpStr(r.d).trim())}</small>` : ''}</li>`).join('')}</ul></div></details>`; };
const fpGameHtml = (id, f) => {
  const vit = (k, l) => `<li><span>${l}</span><b${fpStr(f[k]) ? '' : ' class="fp-none"'}>${esc(fpStr(f[k]) || '—')}</b></li>`;
  const rows = k => fpRows(f, k).filter(r => fpFull(r, k));
  const skill = k => rows(k).length ? `<dl class="fp-stats rows">${rows(k).map(r => `<div><dt>${fpIc(k, r)}<span>${esc(fpStr(r.n) || '…')}${REGLE.niveau(k, r) ? `<small${k === 'resist' ? ' class="fp-niv"' : ''}>${esc(REGLE.niveau(k, r))}</small>` : ''}</span></dt><dd>${REGLE.texte(REGLE.valeur(k, r)) || '—'}</dd></div>`).join('')}</dl>` : fpTodo;
  const mods = k => rows(k).length ? `<ul class="fp-mods ${k}">${rows(k).map(r => `<li><span class="fp-tag">${k === 'malus' ? REGLE.texte(REGLE.valeur(k, r)) : esc(fpStr(r.v))}</span><span>${fpIc(k, r)}${fpStr(r.n) ? `<b>${esc(fpStr(r.n).replace(/\.\s*$/, ''))}.</b> ` : ''}${esc(fpStr(r.d))}</span></li>`).join('')}</ul>` : fpTodo;
  const full = ['pv', 'destin', 'equip'].some(k => fpStr(f[k]).trim()) || Object.values(f.stats || {}).some(x => fpStr(x?.v) || fpStr(x?.p)) || ['comp', 'armes', 'resist', 'bonus', 'malus'].some(k => rows(k).length);
  if (!full) return invBtn(id, true);
  return `<div class="fp-jeu"><details class="fp-sheet" data-fp-fold="${id}:jeu"${fpOpen.has(id + ':jeu') ? ' open' : ''}><summary><span class="fp-sum">Fiche de jeu</span>${fpTuto()}<span class="fp-hint"><span>Toucher pour révéler</span></span></summary><div class="fp-sheet-body">
    <ul class="fp-vitals">${vit('pv', 'PV')}${vit('destin', 'Points de destin')}${vit('equip', 'Équipement')}</ul>
    <div class="fp-block"><h3>Aptitudes</h3><dl class="fp-stats">${FP_STATS.map(([k, l, col]) => { const x = f.stats?.[k] || {}, v = REGLE.texte(REGLE.aptitude(x)); return `<div><dt><i style="background:${col}"></i>${l}</dt><dd${v ? '' : ' class="fp-none"'}>${v || '—'}${fpStr(x.p) ? `<small>${esc(fpStr(x.p))}</small>` : ''}</dd></div>`; }).join('')}</dl></div>
    <div class="fp-block"><h3>Compétences</h3>${skill('comp')}</div>
    <div class="fp-block"><h3>Maîtrises d'arme</h3>${skill('armes')}</div>
    ${rows('resist').length ? `<div class="fp-block"><h3>Résistances</h3>${skill('resist')}</div>` : ''}
    <div class="fp-block"><h3><i class="fp-plus">+</i> Bonus de combat</h3>${mods('bonus')}</div>
    <div class="fp-block"><h3><i class="fp-minus">−</i> Malus</h3>${mods('malus')}</div>
  </div></details>${invBtn(id)}</div>`; };
const fpViewHtml = (id, f) => {
  const c = C.find(x => x.id === id), s = state[id], b = fpBirth(id, f), u = fpUrl(f.music), gal = fpGal(f), port = /^[a-z0-9]+$/.test(fpStr(f.portrait)) ? f.portrait : '';
  const fact = (l, v) => `<div><dt>${l}</dt><dd>${v || '<span class="fp-todo">À compléter</span>'}</dd></div>`, age = esc(b.age);
  return `<header class="fp-hero">${fpHead(id)}
      <p class="fp-epithet${fpStr(f.epithet).trim() ? '' : ' fp-todo'}">${fpStr(f.epithet).trim() ? `« ${esc(fpStr(f.epithet).trim().replace(/^[«"“]\s*|\s*[»"”]$/g, ''))} »` : `Une phrase d'accroche ou une citation de ${c.name} viendra ici.`}</p>
      <aside class="fp-today" aria-label="Humeur du jour"><p class="fp-label">Aujourd'hui</p><p class="${s.done && s.mood ? '' : 'fp-todo'}">${s.done && s.mood ? `« ${esc(s.mood)} »` : 'À définir'}</p></aside>
      <p class="fp-music"><span class="fp-label">${icon('disc')}Mood musical</span>${u ? `<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">Écouter${/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname) ? ' sur YouTube' : ''}</a>` : '<span class="fp-todo">Lien à venir</span>'}</p>
    </header>
    <section><h2>Identité</h2><div class="fp-identity">
      <figure class="fp-portrait"><div class="fp-ph">${icon('camera')}<span>Capture d'écran de ${c.name}</span></div>${port ? fpImgTag(id, port, 'Portrait de ' + c.name) : ''}</figure>
      <dl class="fp-facts">${fact('Race', esc(fpStr(f.race).trim()))}${fact('Âge', age || b.line ? `${age}${b.line ? `<small>${b.line}</small>` : ''}` : '')}${fact('Origine', esc(fpStr(f.origine).trim()))}${fact('Fonction', `<span class="fp-text">${esc(fpStr(f.fonction).trim())}</span>`.replace('<span class="fp-text"></span>', ''))}</dl></div></section>
    ${fpPart('Apparence', fpText(f.apparence))}
    ${fpPart('Caractère', fpText(f.caractere))}
    ${fpPart('Activités', fpSubs(f, ['passions', 'lieux', 'rumeurs']))}
    ${fpPart('Goûts', fpSubs(f, ['aime', 'aimepas']))}
    ${fpPart('Relations', fpSubs(f, ['amours', 'famille', 'amities', 'pro', 'froid', 'compagnons']))}
    ${fpTitresHtml(id, f)}
    ${fpGameHtml(id, f)}
    ${fpPart('Galerie', !gal.length ? '' : `<div class="fp-gal" tabindex="0" aria-label="Galerie d'images">${gal.map((g, i) => `<button type="button" class="fp-shot" data-fp-zoom="${i}" aria-label="Agrandir l'image ${i + 1}">${fpImgTag(id, g.k, fpStr(g.alt))}</button>`).join('')}</div>`)}`;
};

const fpFormHtml = (id, f) => {
  const c = C.find(x => x.id === id), v = k => esc(fpStr(f[k]));
  const inp = (k, l, ph = '', extra = '') => `<label class="fp-f"><span>${l}</span><input type="text" id="fp-${k}" data-fp="${k}" value="${v(k)}" placeholder="${esc(ph)}" ${extra}></label>`;
  const area = (k, l, ph = '', rows = 5) => `<label class="fp-f"><span>${l}</span><textarea id="fp-${k}" data-fp="${k}" rows="${rows}" placeholder="${esc(ph)}">${v(k)}</textarea></label>`;
  const list = k => { const L = FP_LISTS[k], rows = fpRows(f, k); return `<fieldset class="fp-list" data-fp-list="${k}"><legend>${L.t}</legend>
    ${rows.map((r, i) => `<div class="fp-row">${L.ic ? `<button type="button" class="fp-ic" data-fp-ic="${k}" data-fp-i="${i}" title="Choisir l'icône" aria-label="Choisir l'icône${FP_IC_NAME[r.ic] ? ` (${FP_IC_NAME[r.ic]})` : ''}">${fpIc(k, r) || '<span aria-hidden="true">+</span>'}</button>` : ''}
      ${L.cols.map(([col, l, ph, how]) => `<label class="fp-f${col === 'v' || col === 'q' ? ' short' : ''}"><span>${l}</span>${how === 'niv' ? `<select data-fp-l="${k}" data-fp-i="${i}" data-fp-c="${col}">${REGLE.choix(k, r).map(([v, t]) => `<option value="${esc(v)}"${v === REGLE.niveau(k, r) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>` : L.big && col === 'd' ? `<textarea rows="2" data-fp-l="${k}" data-fp-i="${i}" data-fp-c="${col}" placeholder="${esc(ph)}">${esc(fpStr(r[col]))}</textarea>` : `<input type="text" data-fp-l="${k}" data-fp-i="${i}" data-fp-c="${col}"${how === 'sug' ? ' data-list="fp-resist" autocomplete="off"' : ''} value="${esc(fpStr(r[col]))}" placeholder="${esc(ph)}">`}</label>`).join('')}
      <button type="button" class="link ico-btn danger" data-fp-del="${k}" data-fp-i="${i}" title="Retirer" aria-label="Retirer">${icon('trash')}</button></div>`).join('')}
    <button type="button" class="btn" data-fp-add="${k}">+ Ajouter ${L.add}</button></fieldset>`; };
  const part = (k, t, html, extra = '') => `<details class="fp-sheet" data-fp-fold="${id}:e-${k}"${fpOpen.has(id + ':e-' + k) ? ' open' : ''}><summary><span class="fp-sum">${t}</span>${extra}</summary><div class="fp-sheet-body">${html}</div></details>`;
  const port = fpStr(f.portrait), gal = fpGal(f);
  return `<header><p class="kicker">Ma fiche de personnage</p>${`<h1>${c.name}${c.surname ? `<small>${c.surname}</small>` : ''}</h1>`}</header>
    <p class="readonly-note">${icon('eye')}<span>Enregistrée au fil de la saisie et lue par toute la tribu : rien d'intime ici. Tout est facultatif.</span></p>
    ${FP_RP.includes(id) ? `<div class="fp-rp"><div class="fp-rp-b"><button type="button" class="btn" data-fp-rp="${id}"${fpRpBusy.has(id) ? ' disabled' : ''}>${fpRpBusy.get(id) === 'rp' ? 'Reprise en cours…' : 'Reprendre ma fiche RP'}</button><button type="button" class="btn" data-fp-maj="${id}"${fpRpBusy.has(id) ? ' disabled' : ''}>${fpRpBusy.get(id) === 'jeu' ? 'Lecture en cours…' : 'Mettre à jour ma fiche de jeu'}</button></div>
      <p class="reserved" role="status">${esc(fpRpSay[id] || "« Reprendre » remplit les rubriques vides depuis le site Fiches RP, sans toucher à ce que tu as déjà écrit. « Mettre à jour » remplace seulement ta fiche de jeu, après t'avoir montré les changements.")}</p></div>` : ''}
    ${part('tete', 'Accroche', area('epithet', "Phrase d'accroche ou citation", '', 2) + inp('music', 'Mood musical (lien)', 'https://www.youtube.com/…', 'inputmode="url" autocapitalize="off"'))}
    ${part('id', 'Identité', `<div class="fp-f"><span>Portrait</span><div class="fp-pick">${port ? `<figure class="fp-portrait small">${fpImgTag(id, port, 'Portrait')}</figure>` : ''}<label class="btn fp-file">${port ? 'Changer' : 'Choisir une image'}<input type="file" accept="image/*" id="fp-portrait"></label>${port ? `<button type="button" class="link" data-fp-noport="${id}">Retirer</button>` : ''}</div></div>
      ${inp('race', 'Race', 'Ex. : Xaela')}${fpBornForm(id, f)}
      ${inp('origine', 'Origine', "Ex. : Tribu des Khurdans · Steppe d'Azim")}${area('fonction', 'Fonction (une par ligne)', isFem(id) ? 'Ex. : Chasseuse' : 'Ex. : Chasseur', 3)}`)}
    ${part('app', 'Apparence et caractère', area('apparence', 'Apparence', '', 7) + area('caractere', 'Caractère', '', 7))}
    ${part('act', 'Activités', ['passions', 'lieux', 'rumeurs'].map(list).join(''))}
    ${part('gout', "Goûts : aime, n'aime pas", ['aime', 'aimepas'].map(list).join(''))}
    ${part('rel', 'Relations', ['amours', 'famille', 'amities', 'pro', 'froid', 'compagnons'].map(list).join(''))}
    ${part('titres', 'Titres', list('titres'))}
    ${part('jeu', 'Fiche de jeu', `<div class="fp-trio">${inp('pv', 'PV', '8')}${inp('destin', 'Points de destin', '0')}${inp('equip', 'Équipement', 'Ex. : Intermédiaire')}</div>
      <fieldset class="fp-list"><legend>Aptitudes</legend><p class="reserved">Écris les points : 1 point donne +50 sur le dé, le bonus se calcule tout seul.</p>${FP_STATS.map(([k, l]) => `<label class="fp-stat-in"><span>${l}</span><input type="text" data-fp-s="${k}" value="${esc(REGLE.points(f.stats?.[k]))}" placeholder="2 pts" aria-label="${l} : points" autocomplete="off"><output>${REGLE.texte(REGLE.aptitude(f.stats?.[k])) || '—'}</output></label>`).join('')}</fieldset>
      ${['comp', 'armes', 'resist', 'bonus', 'malus'].map(list).join('')}<datalist id="fp-resist">${REGLE.resistances.map(x => `<option value="${x}">`).join('')}</datalist>${invBtn(id, true)}`, fpTuto())}
    ${part('gal', 'Galerie', `${gal.map((g, i) => `<div class="fp-gal-row"><div class="fp-shot">${fpImgTag(id, g.k, '')}</div><label class="fp-f"><span>Description</span><input type="text" data-fp-g="${i}" value="${esc(fpStr(g.alt))}" placeholder="Facultatif"></label><button type="button" class="link ico-btn danger" data-fp-gdel="${i}" title="Retirer" aria-label="Retirer l'image ${i + 1}">${icon('trash')}</button></div>`).join('')}
      ${gal.length < FP_GAL_MAX ? `<label class="btn fp-file">+ Ajouter des images<input type="file" accept="image/*" multiple id="fp-gallery"></label>` : ''}<p class="reserved">${gal.length} / ${FP_GAL_MAX} images</p>`)}
    <button type="button" class="btn primary" data-fp-done="${id}">Voir ma fiche</button>`;
};

// ---------- Inventaire du personnage : petit sac à côté de « Fiche de jeu », fenêtre à part ----------
// shared/inventaires = { [perso]: { items: { clé: { n: nom, q: quantité, u?: nombre consommé (barré, jusqu'au choix du joueur), pot?: potion de POT_LIST, d?: précision, at } | { x: true } (retiré) },
//   last: { n: objet, p: joueur MJ, at } (dernier usage noté par le MJ) } }.
// Dans « shared » et non dans la fiche : le MJ doit pouvoir y noter un usage, alors qu'une fiche n'est écrite que par son joueur.
// L'ancienne liste « inv » de la fiche sert de départ : elle est affichée tant que l'objet de même clé n'a pas bougé, et n'est jamais effacée.
let INV = {};
const INV_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 6.4V5a3.4 3.4 0 0 1 6.8 0v1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 11c0-3 2-5 5-5h4c3 0 5 2 5 5v8.8a2.2 2.2 0 0 1-2.2 2.2H7.2A2.2 2.2 0 0 1 5 19.8Z" fill="currentColor"/><rect x="1.8" y="13.2" width="2.5" height="6.4" rx="1.1" fill="currentColor"/><rect x="19.7" y="13.2" width="2.5" height="6.4" rx="1.1" fill="currentColor"/><path d="M5 11.2c1.9 2 4.2 3 7 3s5.1-1 7-3" fill="none" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.2"/><rect x="10.4" y="12.4" width="3.2" height="4.2" rx=".7" fill="currentColor" style="stroke:var(--fp-fond,var(--bg))" stroke-width="1.1"/></svg>';
const invView = { id: null, pot: null, msg: '', name: '', n: '1', busy: false };
const invNum = (v, d = 1) => { const m = /\d+/.exec(String(v ?? '')); return m ? Math.min(999, +m[0]) : d; };
const invKey = n => { const s = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim(), same = x => x.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === s, p = POT_LIST.find(same);
  return p ? { k: 'p_' + p.id, pot: p.id } : { k: 'f_' + s }; };
// Objets de la fiche (rubrique « inv » d'avant la fenêtre). Une quantité écrite en toutes lettres est gardée en précision.
const invSeed = f => { const o = {}; fpRows(f, 'inv').forEach((r, i) => { const n = fpStr(r.n).trim(), q = fpStr(r.q).trim(); if (!n) return; const { k, pot } = invKey(n), v = invNum(q);
  if (o[k]) { o[k].q = Math.min(999, o[k].q + v); return; } o[k] = { n, q: v, at: i, ...(pot ? { pot } : {}), ...(q && !/^[×x]?\s*\d+$/i.test(q) ? { d: q } : {}) }; }); return o; };
const invAll = id => { const o = invSeed(FICHES[id]); Object.entries(INV[id]?.items || {}).forEach(([k, v]) => { if (!v) return; if (v.x) delete o[k]; else if (v.n) o[k] = { ...o[k], ...v }; }); return o; };
const invRows = id => Object.entries(invAll(id)).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
const invItem = (id, k, q) => { const x = invAll(id)[k]; return { ...x, q: Math.max(0, Math.min(999, q)), x: null }; };
const invSave = (id, items) => { if (!canFiche(id)) return; const f = { [id]: { items } }; potMerge(INV, JSON.parse(JSON.stringify(f))); window.RP_SYNC?.invSet?.(f); invPaint(); };
const invPut = (id, name, n) => { name = name.trim().replace(/\s+/g, ' ').slice(0, 60); if (!name) return; const { k, pot } = invKey(name), x = invAll(id)[k];
  invSave(id, { [k]: x ? invItem(id, k, x.q + n) : { n: name, q: n, at: Date.now(), x: null, ...(pot ? { pot } : {}) } }); };
// Usage noté par le MJ pendant un événement (d = −1), ou annulé (d = 1) : la quantité est relue au moment d'écrire.
const invUse = async (id, k, d) => { const x = invAll(id)[k]; if (!x || x.q + d < 0 || d > 0 && !x.u) return false;
  const was = JSON.stringify(INV[id] || null), last = d < 0 ? { n: x.n, p: me, at: Date.now() } : null;
  potMerge(INV, { [id]: { items: { [k]: { ...invItem(id, k, x.q + d), u: Math.max(0, (x.u || 0) - d) } }, last } }); invPaint();
  const ok = window.RP_SYNC?.invUse ? await RP_SYNC.invUse(id, k, d, x, last) : true;
  if (!ok) { const old = JSON.parse(was); if (old) INV[id] = old; else delete INV[id]; invPaint(); }
  return ok; };
// Potion prise dans le stock de Cheyenne : rangée aussitôt dans l'inventaire (même écriture que le stock, voir potTake).
const invGot = (id, pot, n, back) => { const k = 'p_' + pot, x = invAll(id)[k]; potMerge(INV, { [id]: { items: { [k]: x ? { ...invItem(id, k, x.q + n), u: Math.max(0, (x.u || 0) - (back ? n : 0)) } : { n: potName(pot), pot, q: n, at: Date.now() } } } }); };

const invBtn = (id, bar) => `<button type="button" class="${bar ? 'inv-bar' : 'inv-sac'}" data-inv-open="${id}" aria-label="Inventaire de ${esc(nameOf(id))}">${INV_SVG}${bar ? '<span>Inventaire</span>' : ''}</button>`;
// Une partie consommée (1 sur 2) : l'objet n'est pas barré, une pastille creuse par exemplaire consommé, pleine par exemplaire restant.
const invPips = x => `<span class="inv-pips">${x.q + x.u <= 8 ? `<i aria-hidden="true">${'<b></b>'.repeat(x.q)}${'<u></u>'.repeat(x.u)}</i>` : ''}${x.u}/${x.q + x.u} consommé${x.u > 1 ? 's' : ''}</span>`;
const invStock = pot => Math.max(0, +(potData().stock?.[pot]) || 0);
let invBox = null, invDown = false, invLate = false;
const invHtml = id => { const mine = canFiche(id), L = invRows(id), last = INV[id]?.last, st = potStock().filter(([, n]) => +n > 0), p = st.some(([k]) => k === invView.pot) ? potOf(invView.pot) : null;
  const wait = FICHES[id] === undefined && window.RP_SYNC?.watchFiche;
  return `<div class="inv-head"><h2>${INV_SVG}<span>Inventaire <small>${esc(nameOf(id))}</small></span></h2><button type="button" class="inv-b" data-inv="close" aria-label="Fermer">×</button></div>
  <div class="inv-body">${wait ? '<p class="inv-say">Chargement…</p>' : `
    ${L.length ? `<ul class="inv-list">${L.map(([k, x]) => { const out = !x.q, part = x.q && x.u, pot = potOf(x.pot), left = pot ? invStock(pot.id) : 0, note = [x.d, pot?.desc].filter(Boolean).join(' · '), at = `data-k="${esc(k)}"`; 
      const acts = `<button type="button" class="inv-b inv-t" data-inv="back" ${at} ${pot && !left || invView.busy ? 'disabled' : ''} aria-label="Remettre dans le sac : ${esc(x.n)}">Remettre</button><button type="button" class="inv-b inv-t inv-x" data-inv="drop" ${at} aria-label="Retirer du sac : ${esc(x.n)}">Retirer</button>`, dispo = pot && mine ? ` · ${left ? left + ' en stock' : 'plus en stock'}` : '';
      return `<li class="${out ? 'inv-out' : part ? 'inv-part' : ''}">${pot ? potIcon(pot) : '<span class="inv-dot" aria-hidden="true">◆</span>'}<div><b>${esc(x.n)}${out && x.u > 1 ? ` × ${x.u}` : ''}</b>${out ? `<small>${x.u ? 'Consommé' : 'Épuisé'}${dispo}</small>` : note ? `<small>${esc(note)}</small>` : ''}</div>
      ${mine && out ? `<div class="inv-q">${acts}</div>` : out ? '' : mine ? `<div class="inv-q"><button type="button" class="inv-b" data-inv="less" ${at} aria-label="Un de moins : ${esc(x.n)}">−</button>${pot ? `<span class="inv-num inv-n">${x.q}</span>` : `<input class="inv-num" data-inv-q="${esc(k)}" value="${x.q}" inputmode="numeric" maxlength="3" aria-label="Quantité : ${esc(x.n)}">`}<button type="button" class="inv-b" data-inv="more" ${at} ${pot && (!left || invView.busy) ? 'disabled' : ''} aria-label="${pot ? 'Prendre dans le stock de ' + esc(nameOf(POT_CHAR)) : 'Un de plus'} : ${esc(x.n)}">+</button></div>`
        : `<span class="inv-n">× ${x.q}</span>`}${part ? `<div class="inv-left">${invPips(x)}${mine ? acts : ''}</div>` : ''}</li>`; }).join('')}</ul>` : `<p class="inv-say">${mine ? 'Ton sac est vide : ajoute un objet ci-dessous.' : `Le sac de ${esc(nameOf(id))} est vide.`}</p>`}
    ${last ? `<p class="inv-say">Dernier usage noté par le MJ (${esc(PLAYER_NAME[last.p] || '?')}) : ${esc(last.n)}, le ${fmtAt(last.at)}.</p>` : ''}
    ${mine ? `<form class="inv-add"><input data-inv-f="name" value="${esc(invView.name)}" placeholder="Nouvel objet" maxlength="60" aria-label="Nouvel objet" autocomplete="off"><input class="inv-num" data-inv-f="n" value="${esc(invView.n)}" inputmode="numeric" maxlength="3" aria-label="Quantité"><button class="inv-b inv-go">Ajouter</button></form>
    <section class="inv-stock"><h3>Stock de ${esc(nameOf(POT_CHAR))}</h3>
      ${st.length ? `<div class="inv-pots">${st.map(([k, n]) => `<button type="button" class="inv-pot" data-inv="pot" data-k="${k}" aria-pressed="${p?.id === k}" title="${esc(potName(k))}" aria-label="${esc(potName(k))}, ${+n} en stock">${potIcon(potOf(k))}<span>${+n}</span></button>`).join('')}</div>` : '<p class="inv-say">Plus aucune potion en stock.</p>'}
      ${p ? `<div class="inv-pick"><p>${esc(p.name)}<small>${esc(p.desc)}</small></p><button type="button" class="inv-b inv-go" data-inv="take" data-k="${p.id}" ${invView.busy ? 'disabled' : ''}>Prendre</button></div>` : invView.msg || !st.length ? '' : '<p class="inv-say">Touche une potion pour la prendre.</p>'}
      ${invView.msg ? `<p class="inv-say" role="status">${esc(invView.msg)}</p>` : ''}</section>` : ''}`}</div>`; };
// Réaffichage de la fenêtre : le défilement, le champ en cours et le curseur ne bougent pas.
function invPaint() { if (!invBox?.open) return;
  if (invDown) { invLate = true; return; }   // jamais entre l'appui et le relâchement : le clic tomberait à côté
  invLate = false;
  const a = document.activeElement, f = invBox.contains(a) ? a : null, sel = f && (f.dataset.invF ? `[data-inv-f="${f.dataset.invF}"]` : f.dataset.invQ ? `[data-inv-q="${CSS.escape(f.dataset.invQ)}"]` : f.dataset.inv ? `[data-inv="${f.dataset.inv}"]${f.dataset.k ? `[data-k="${CSS.escape(f.dataset.k)}"]` : ''}` : null);
  const val = f?.matches('input') ? [f.value, f.selectionStart, f.selectionEnd] : null, top = invBox.querySelector('.inv-body')?.scrollTop || 0, left = invBox.querySelector('.inv-pots')?.scrollLeft || 0;
  invBox.innerHTML = invHtml(invView.id);
  invBox.querySelector('.inv-body').scrollTop = top; const s = invBox.querySelector('.inv-pots'); if (s) s.scrollLeft = left;
  const g = sel && invBox.querySelector(sel); if (g) { g.focus({ preventScroll: true }); if (val) { g.value = val[0]; try { g.setSelectionRange(val[1], val[2]); } catch {} } } }
const invOpen = id => { if (!isChar(id)) return; Object.assign(invView, { id, pot: null, msg: '', name: '', n: '1', busy: false }); window.RP_SYNC?.watchFiche?.(id);
  if (!invBox) { invBox = document.createElement('dialog'); invBox.className = 'inv-win'; document.body.append(invBox);
    invBox.addEventListener('click', e => { if (e.target === invBox) return invBox.close(); const b = e.target.closest('[data-inv]'); if (b && !b.disabled) invAct(b.dataset.inv, b.dataset.k); });
    invBox.addEventListener('pointerdown', () => { invDown = true; });
    invBox.addEventListener('input', e => { const k = e.target.dataset.invF; if (k) invView[k] = e.target.value; });
    invBox.addEventListener('change', e => { const k = e.target.dataset.invQ, id = invView.id, x = k && invAll(id)[k]; if (x) { const q = invNum(e.target.value, x.q); e.target.value = q; if (q !== x.q) invSave(id, { [k]: invItem(id, k, q) }); } });
    invBox.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.invQ) e.target.blur(); });
    invBox.addEventListener('submit', e => { e.preventDefault(); const n = invView.name, q = Math.max(1, invNum(invView.n)); if (!n.trim()) return; Object.assign(invView, { name: '', n: '1' }); document.activeElement?.blur(); invPut(invView.id, n, q); invBox.querySelector('[data-inv-f="name"]')?.focus({ preventScroll: true }); }); }
  invBox.setAttribute('aria-label', `Inventaire de ${nameOf(id)}`); invBox.innerHTML = invHtml(id); invBox.showModal(); invBox.querySelector('.inv-body').scrollTop = 0; };
const invAct = async (a, k) => { const id = invView.id, x = k && invAll(id)[k];
  if (a === 'close') return invBox.close();
  if (!canFiche(id)) return;
  if (a === 'pot') { invView.pot = invView.pot === k ? null : k; invView.msg = ''; return invPaint(); }
  const take = async (pot, n, back) => { if (invView.busy) return false; invView.busy = true; invPaint(); const ok = await potTake(pot, id, n, back); invView.busy = false; return ok; };
  // Une potion remise ou ajoutée vient du stock de Cheyenne : on en reprend autant qu'il en reste, le surplus reste marqué consommé.
  if (x?.pot && (a === 'back' || a === 'more')) { const n = a === 'back' ? Math.min(x.u || 1, invStock(x.pot)) : 1; if (invView.busy || invStock(x.pot) < 1) return; const ok = await take(x.pot, n, a === 'back');
    invView.msg = ok ? `${potQty(n, x.pot)} pris dans le stock.` : potView.msg || `Plus de ${potName(x.pot)} dans le stock.`; potView.msg = ''; return invPaint(); }
  if (a === 'take') { if (invView.busy) return; const ok = await take(k, 1);
    invView.msg = ok ? `1 × ${potName(k)} pris dans le stock.` : potView.msg || `Plus de ${potName(k)} dans le stock.`; potView.msg = ''; if (ok) invView.pot = null; return invPaint(); }
  if (!x) return;
  if (a === 'less' || a === 'more') return invSave(id, { [k]: invItem(id, k, x.q + (a === 'more' ? 1 : -1)) });
  // Objet barré : le joueur le remet dans le sac, ou le retire (ce qui n'est pas consommé reste).
  if (a === 'back') return invSave(id, { [k]: { ...invItem(id, k, x.q + (x.u || 1)), u: null } });
  if (a === 'drop' && x.q) return invSave(id, { [k]: { ...invItem(id, k, x.q), u: null } });
  if (a === 'drop') invSave(id, { [k]: invSeed(FICHES[id])[k] ? { x: true } : null }); };
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { if (invDown) { invDown = false; setTimeout(() => { if (invLate) invPaint(); }, 0); } }, true));
document.addEventListener('click', e => { const b = e.target.closest?.('[data-inv-open]'); if (b) invOpen(b.dataset.invOpen); });

// Partie « Fiche de jeu » en valeurs simples, pour la fiche temporaire du MJ (dev/jeu-mj-part.js).
// undefined : fiche pas encore chargée (RP_SYNC.watchFiche(id)) ; null : rien de rempli ; nombres : null si la case est vide.
const ficheJeu = id => { const f = FICHES[id]; if (f === undefined) return undefined;
  const num = v => { const m = /[-+−–]?\s*\d+/.exec(fpStr(v)); return m ? +m[0].replace(/[−–]/, '-').replace(/\s/g, '') : null; }, s = v => fpStr(v).trim(), rows = k => fpRows(f, k).filter(r => fpFull(r, k));
  const o = { pv: num(f?.pv), destin: num(f?.destin), equip: s(f?.equip), stats: Object.fromEntries(FP_STATS.map(([k]) => [k, REGLE.aptitude(f?.stats?.[k])])),
    ...Object.fromEntries([['comps', 'comp'], ['armes', 'armes'], ['res', 'resist']].map(([o, k]) => [o, rows(k).map(r => ({ n: s(r.n), r: REGLE.niveau(k, r), v: REGLE.valeur(k, r) }))])),
    bonus: rows('bonus').map(r => ({ v: num(r.v), t: s(r.d) })), malus: rows('malus').map(r => ({ v: REGLE.valeur('malus', r), n: s(r.n), t: s(r.d) })), inv: invRows(id).map(([, x]) => ({ n: x.n, q: x.q })) };
  return o.pv === null && o.destin === null && !o.equip && Object.values(o.stats).every(v => v === null) && !['comps', 'armes', 'res', 'bonus', 'malus', 'inv'].some(k => o[k].length) ? null : o; };
function renderFiche(id) {
  const c = C.find(x => x.id === id), f = FICHES[id], mine = canFiche(id), edit = mine && fpEdit.has(id);
  root.className = THEMES[c.theme].cls;
  window.RP_SYNC?.watchFiche?.(id);
  const wait = f === undefined && window.RP_SYNC?.watchFiche, none = fpEmpty(f);
  document.getElementById('view').innerHTML = `${tabsHtml(id)}
    <div class="fp${edit ? ' fp-form' : ''}">${edit ? '' : `<div class="fp-top">${mine && !wait ? `<button type="button" class="btn fp-edit" data-fp-edit="${id}">${icon('pencil')}${none ? 'Remplir ma fiche' : 'Modifier ma fiche'}</button>` : ''}<div data-mj-slot="${id}"></div></div>`}${wait ? '<p class="reserved">Chargement de la fiche…</p>' : edit ? fpFormHtml(id, f || {}) : `
      ${none && !mine ? `<header class="fp-hero">${fpHead(id)}<p class="fp-epithet fp-todo">${PLAYER_NAME[c.player]} n'a pas encore rempli la fiche de ${c.name}.</p></header>${invBtn(id, true)}` : fpViewHtml(id, f || {})}`}</div>`;
  bindTabs(id);
  fpLoadImgs(id);
  window.RP_JEU?.refresh?.(id);   // bouton « MJ » en haut à droite, dans l'emplacement data-mj-slot
}
// Réaffichage après un ajout ou un retrait : le haut de la liste ne bouge pas ; la garde s'arrête aussitôt pour laisser le clavier s'ouvrir.
const fpRedraw = (id, k) => { touched = k ? { sel: `[data-fp-list="${k}"]`, at: Date.now() } : null; renderChar(id); placeGuard?.stop(); touched = null; };
const fpHere = () => state[current]?.view === 'fiche' ? current : null;
const fpMine = () => { const id = fpHere(); return id && canFiche(id) ? id : null; };
// Saisie : la fiche en mémoire suit chaque frappe ; rien n'est réaffiché pendant qu'on écrit.
const fpInput = (t, now) => { const id = fpMine(); if (!id || !t.closest('.fp-form')) return; const f = FICHES[id] ||= {}, d = t.dataset;
  if (d.fpB) return fpBornInput(id, f, t, now);
  if (d.fp) { f[d.fp] = t.value; return fpTouch(id, d.fp, now); }
  if (d.fpS) { const x = f.stats?.[d.fpS]; if (t.value === REGLE.points(x)) return; const y = { p: t.value }; y.v = REGLE.texte(REGLE.aptitude(y));
    (f.stats ||= {})[d.fpS] = y; t.nextElementSibling.textContent = y.v || '—'; return fpTouch(id, 'stats', now); }
  if (d.fpG) { const g = fpGal(f); if (g[+d.fpG]) { g[+d.fpG].alt = t.value; f.gallery = g; fpTouch(id, 'gallery', now); } return; }
  if (d.fpL) { const r = fpRows(f, d.fpL); if (r[+d.fpI]) { const x = r[+d.fpI];
    if (t.matches('select')) { if (t.value === REGLE.niveau(d.fpL, x)) return; x.v = REGLE.texte(REGLE.valeur(d.fpL, { d: t.value })); }   // niveau choisi : le bonus suit
    x[d.fpC] = t.value; f[d.fpL] = r; fpTouch(id, d.fpL, now); } } };
document.addEventListener('input', e => { if (e.target.type !== 'file') fpInput(e.target); });
const fpKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fpAddImg = async (id, file, side, max) => { const img = await compressShot(file, side, max), k = fpKey(); FP_IMG[id + '/' + k] = img;
  if (await window.RP_SYNC?.saveFicheImg?.(id, k, img) === false) { delete FP_IMG[id + '/' + k]; throw new Error('envoi'); } return k; };
const fpDropImg = (id, k) => { if (k) { delete FP_IMG[id + '/' + k]; window.RP_SYNC?.saveFicheImg?.(id, k, null); } };
document.addEventListener('change', async e => {
  const t = e.target, id = fpMine(); if (!id) return;
  if (t.type !== 'file') return fpInput(t, true);
  if (t.id !== 'fp-portrait' && t.id !== 'fp-gallery') return;
  const files = [...t.files], lab = t.closest('.fp-file'); if (!files.length) return;
  lab.classList.add('busy'); lab.firstChild.textContent = 'Envoi…'; t.disabled = true;
  let bad = 0;
  if (t.id === 'fp-portrait') { try { const k = await fpAddImg(id, files[0], 1000, 350e3), f = FICHES[id] ||= {}, old = fpStr(f.portrait); f.portrait = k; fpTouch(id, 'portrait', true); fpDropImg(id, old); } catch { bad++; } }
  else for (const file of files) { if (fpGal(FICHES[id]).length >= FP_GAL_MAX) break;
    try { const k = await fpAddImg(id, file, 1400, 450e3), f = FICHES[id] ||= {}; f.gallery = [...fpGal(f), { k, alt: '' }]; fpTouch(id, 'gallery', true); } catch { bad++; } }
  if (fpHere() === id) renderChar(id);
  if (bad) alert(bad > 1 ? `${bad} images n'ont pas pu être ajoutées : essaie en JPEG ou PNG.` : "Une image n'a pas pu être ajoutée : essaie en JPEG ou PNG.");
});
document.addEventListener('toggle', e => { const k = e.target.dataset?.fpFold; if (k) e.target.open ? fpOpen.add(k) : fpOpen.delete(k); }, true);
let fpBox = null, fpAt = 0;
const fpZoom = i => { const id = fpHere(), g = id ? fpGal(FICHES[id]) : []; if (!g.length) return;
  if (!fpBox) { fpBox = document.createElement('dialog'); fpBox.className = 'fp-box'; fpBox.innerHTML = '<img alt=""><button type="button" data-fp-nav="0" aria-label="Fermer">×</button><button type="button" data-fp-nav="-1" aria-label="Image précédente">‹</button><button type="button" data-fp-nav="1" aria-label="Image suivante">›</button>'; document.body.append(fpBox);
    fpBox.addEventListener('click', e => { const n = e.target.closest('[data-fp-nav]')?.dataset.fpNav; if (e.target === fpBox || n === '0') fpBox.close(); else if (n) fpZoom(fpAt + +n); });
    fpBox.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') fpZoom(fpAt - 1); if (e.key === 'ArrowRight') fpZoom(fpAt + 1); }); }
  fpAt = (i + g.length) % g.length; const im = fpBox.querySelector('img'), s = FP_IMG[id + '/' + g[fpAt].k]; if (!s) return; im.src = s; im.alt = fpStr(g[fpAt].alt);
  fpBox.classList.toggle('solo', g.length < 2); if (!fpBox.open) fpBox.showModal(); };
document.addEventListener('click', e => {
  const b = e.target.closest?.('.fp button'); if (!b) return; const d = b.dataset;
  if (d.fpZoom) return fpZoom(+d.fpZoom);
  const id = fpMine(); if (!id) return; const f = FICHES[id];
  if (d.fpEdit) { fpEdit.add(id); if (FICHES[id]) fpAgeFix(id, FICHES[id]); if (!FP_PARTS.some(k => fpOpen.has(id + ':e-' + k))) fpOpen.add(id + ':e-tete').add(id + ':e-id'); renderChar(id); return window.scrollTo({ top: 0 }); }
  if (d.fpDone) { fpFlush(id); fpEdit.delete(id); renderChar(id); return window.scrollTo({ top: 0 }); }
  if (d.fpIc) return fpPickIcon(d.fpIc, +d.fpI);
  if (d.fpRp) return fpImport(id);
  if (d.fpMaj) return fpMaj(id);
  if (d.fpAdd) { const F = FICHES[id] ||= {}, k = d.fpAdd, L = FP_LISTS[k]; F[k] = [...fpRows(F, k), L.ic0 ? { ic: L.ic0 } : {}]; fpRedraw(id, k);
    return document.querySelector(`[data-fp-l="${k}"][data-fp-i="${F[k].length - 1}"][data-fp-c="${L.cols[0][0]}"]`)?.focus({ preventScroll: true }); }
  if (d.fpDel) { f[d.fpDel] = fpRows(f, d.fpDel).filter((_, i) => i !== +d.fpI); fpTouch(id, d.fpDel, true); return fpRedraw(id, d.fpDel); }
  if (d.fpNoport) { const old = f.portrait; f.portrait = ''; fpTouch(id, 'portrait', true); fpDropImg(id, old); return renderChar(id); }
  if (d.fpGdel) { const g = fpGal(f), [x] = g.splice(+d.fpGdel, 1); f.gallery = g; fpTouch(id, 'gallery', true); fpDropImg(id, x?.k); return renderChar(id); }
});
// Choix de l'icône d'une ligne : fenêtre commune, la famille de la liste en premier.
let fpIcBox = null, fpIcAt = null;
const fpPickIcon = (k, i) => { const id = fpMine(), L = FP_LISTS[k], r = id && fpRows(FICHES[id], k)[i]; if (!r) return;
  if (!fpIcBox) { fpIcBox = document.createElement('dialog'); fpIcBox.className = 'fp-box fp-icons'; fpIcBox.setAttribute('aria-label', "Choisir l'icône"); document.body.append(fpIcBox);
    fpIcBox.addEventListener('click', e => { const b = e.target.closest('[data-fp-set]'); if (b) { const a = fpIcAt; fpIcBox.close(); fpSetIcon(a, b.dataset.fpSet); } else if (e.target === fpIcBox || e.target.closest('[data-fp-nav]')) fpIcBox.close(); }); }
  const cur = Object.hasOwn(FP_IC_NAME, fpStr(r.ic)) ? r.ic : '', cell = (x, n, svg) => `<button type="button" data-fp-set="${x}" aria-pressed="${cur === x}">${svg}<span>${n}</span></button>`;
  fpIcAt = { id, k, i, r };
  fpIcBox.innerHTML = `<div class="fp-ic-head"><h2>Icône${fpStr(r.n).trim() ? ` : ${esc(fpStr(r.n).trim())}` : ''}</h2><button type="button" data-fp-nav="0" aria-label="Fermer">×</button></div><div class="fp-ic-body">
    ${[...FP_ICONS].sort((a, b) => (b[0] === L.ic) - (a[0] === L.ic)).map(([t, g], n) => `<h3>${t}</h3><div class="fp-ic-grid">${!n && !L.ic0 ? cell('', k === 'lieux' ? 'Automatique' : 'Sans icône', k === 'lieux' ? fpIc(k, { n: r.n }) : '<b aria-hidden="true">–</b>') : ''}${g.map(([x, l]) => cell(x, l, FP_SVG[x])).join('')}</div>`).join('')}</div>`;
  fpIcBox.showModal(); fpIcBox.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); };
const fpSetIcon = ({ id, k, i, r }, x) => { if (fpMine() !== id) return; const rows = fpRows(FICHES[id], k), n = rows.includes(r) ? rows.indexOf(r) : fpStr(rows[i]?.n) === fpStr(r.n) ? i : -1; if (n < 0) return;
  if (x) rows[n].ic = x; else delete rows[n].ic; FICHES[id][k] = rows; fpTouch(id, k, true); fpRedraw(id, k);
  document.querySelector(`[data-fp-ic="${k}"][data-fp-i="${n}"]`)?.focus({ preventScroll: true }); };

// Reprise d'une page du site « Fiches RP » de Nono (public, lu au moment de l'appui, jamais modifié) : seules les rubriques vides sont remplies.
// Dans une liste déjà remplie, seules les icônes manquantes (ou passe-partout) sont posées sur les lignes de même nom.
const FP_RP_URL = 'https://nonomisu.github.io/fiches-rp/', FP_RP = ['tamachag', 'khokkutsai', 'ankhbayar', 'tengis', 'davaajav'];
const FP_RP_NOIMG = ['galerie/tamachag-2.jpg', 'galerie/tamachag-4.jpg'];   // moments de couple : pas dans l'appli de groupe (les suivants portent data-iloh="non" sur le site)
const FP_RP_LISTS = { passions: 'Passions et engagements', lieux: 'Lieux fréquentés', rumeurs: "Ce qu'on raconte", amours: 'Amours', famille: 'Famille', amities: 'Amitiés', pro: 'Professionnelles', froid: 'En froid', compagnons: 'Compagnons', aime: 'Aime', aimepas: "N'aime pas",
  titres: 'Titres', comp: 'Compétences', armes: "Maîtrises d'arme", inv: 'Inventaire', resist: 'Résistances', bonus: 'Bonus de combat', malus: 'Malus' };
const FP_LABEL = { epithet: 'accroche', music: 'mood musical', race: 'race', born: 'date de naissance', age: 'âge', origine: 'origine', fonction: 'fonction', apparence: 'apparence', caractere: 'caractère', pv: 'PV', destin: 'points de destin', equip: 'équipement', stats: 'aptitudes', portrait: 'portrait', gallery: 'galerie' };
const fpSig = svg => svg ? [...svg.querySelectorAll('path,circle,rect,ellipse')].map(x => ['d', 'cx', 'cy', 'r', 'x', 'y', 'width'].map(a => x.getAttribute(a) || '').join(',')).join('|') : '';
const fpReadRP = (html, id) => {
  const doc = new DOMParser().parseFromString(html, 'text/html'), F = doc.querySelector(`.fiche[data-char="${id}"]`); if (!F) return null;
  const sigs = Object.fromEntries(Object.keys(FP_IC_NAME).map(k => [fpSig(new DOMParser().parseFromString(FP_SVG[k], 'text/html').querySelector('svg')), k]));
  const t = (e, br) => { if (!e || e.classList.contains('todo')) return ''; const c = e.cloneNode(true); c.querySelectorAll('.todo, .sr, .heart, svg').forEach(x => x.remove()); c.querySelectorAll('br').forEach(x => x.replaceWith('\u0001'));
    const s = c.textContent.replace(/\s+/g, ' ').replace(/ ?\u0001 ?/g, br || ' ').trim(); return s === '—' ? '' : s; };
  const own = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('small, .tag, .mod-name').forEach(x => x.remove()); return t(c); };
  const out = {}, fact = n => [...F.querySelectorAll('.facts > div')].find(d => n.includes(d.querySelector('dt')?.textContent.trim()))?.querySelector('dd');
  out.epithet = t(F.querySelector('.epithet')).replace(/^«\s*|\s*»$/g, ''); out.music = fpUrl(F.querySelector('a.music-link')?.getAttribute('href'))?.href || '';
  out.race = t(fact(['Race'])); out.origine = t(fact(['Origine'])); out.fonction = t(fact(['Fonction', 'Métier']), '\n');
  const born = F.querySelector('.age[data-born]')?.dataset.born || ''; if (/^\d{4}-\d{2}-(\d{2})?$/.test(born)) out.born = born; else out.age = own(fact(['Âge']));
  for (const k of ['apparence', 'caractere']) out[k] = [...F.querySelectorAll(`section[id$="${k}"] > :not(h2)`)].map(x => t(x, '\n')).filter(Boolean).join('\n\n');
  F.querySelectorAll('.vitals li').forEach(l => { const k = { PV: 'pv', 'Points de destin': 'destin', 'Équipement': 'equip' }[l.querySelector('span')?.textContent.trim()]; if (k) out[k] = t(l.querySelector('b')); });
  F.querySelectorAll('.stats:not(.rows) .stat').forEach(l => { const k = FP_STATS.find(x => x[1] === l.querySelector('dt')?.textContent.trim().replace('Érudisme', 'Magie'))?.[0], v = own(l.querySelector('dd')), p = t(l.querySelector('dd small')); if (k && v) (out.stats ||= {})[k] = { v, ...(p ? { p } : {}) }; });
  const secs = [...F.querySelectorAll('.subgroup, .sheet-block')];
  for (const [k, title] of Object.entries(FP_RP_LISTS)) { const S = secs.find(x => x.querySelector('h3')?.textContent.trim() === title); if (!S) continue;
    out[k] = [...S.querySelectorAll('li:not(.todo), .stat')].map(l => { const st = l.querySelector('strong, dt'), small = t(l.querySelector('small'), k === 'titres' ? '\n' : ''), tag = t(l.querySelector('.tag')), ic = sigs[fpSig(l.querySelector('svg'))] || (l.querySelector('.heart') ? 'coeur' : FP_LISTS[k].ic0);
      const r = k === 'rumeurs' ? { d: t(l) } : k === 'bonus' ? { v: tag, d: own(l) } : k === 'malus' ? { ...(ic ? { ic } : {}), v: tag, n: t(l.querySelector('.mod-name')).replace(/\.$/, ''), d: own(l) }
        : k === 'inv' ? { n: own(st || l), q: t(l.querySelector('dd') || l.querySelector('small')).replace(/^[×x]\s*/i, '') }
        : { ...(ic && FP_LISTS[k].ic ? { ic } : {}), n: own(st || l), d: small, ...(l.querySelector('dd') ? { v: t(l.querySelector('dd')) } : {}) };
      return Object.fromEntries(Object.entries(r).filter(([, v]) => v)); }).filter(r => fpFull(r, k)); }
  const src = i => { const u = i?.getAttribute('src') || ''; return /^[\w./-]+\.(jpe?g|png|webp)$/i.test(u) && !FP_RP_NOIMG.includes(u) && !i.closest('[data-iloh="non"]') ? u : ''; };
  out.portrait = src(F.querySelector('.portrait img')); out.gallery = [...F.querySelectorAll('.gallery img')].map(i => ({ u: src(i), alt: i.getAttribute('alt') || '' })).filter(g => g.u);
  return out; };
const fpNorm = v => fpStr(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^(le|la|les) |[^\p{L}\p{N} ]/gu, '').trim();
const fpSameName = (a, b) => { a = fpNorm(a); b = fpNorm(b); return !!a && !!b && (a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ')); };
const fpHas = (f, k) => FP_LISTS[k] ? fpRows(f, k).some(r => fpFull(r, k)) : k === 'stats' ? Object.values(f.stats || {}).some(x => fpStr(x?.v) || fpStr(x?.p)) : k === 'gallery' ? fpGal(f).length > 0 : !!fpStr(f[k]).trim();
const fpRpBusy = new Map(), fpRpSay = {};
const fpImport = async id => {
  if (fpRpBusy.has(id) || !canFiche(id) || FICHES[id] === undefined && window.RP_SYNC?.watchFiche) return;
  fpRpBusy.set(id, 'rp'); fpRpSay[id] = ''; const show = () => { if (fpHere() === id) { renderChar(id); } }; show();
  const done = [], kept = []; let icons = 0, bad = 0;
  try {
    const get = async u => { const r = await fetch(FP_RP_URL + u, { cache: 'no-cache' }); if (!r.ok) throw new Error('fiche'); return r; };
    const R = fpReadRP(await (await get('')).text(), id); if (!R) throw new Error('fiche');
    const pics = { portrait: R.portrait, gallery: R.gallery }; delete R.portrait; delete R.gallery;
    const f = FICHES[id] ||= {};
    fpAgeFix(id, f);
    // Âge et date de naissance disent la même chose : si l'un est rempli, l'autre n'est pas ajouté.
    if (fpHas(f, 'age') && !fpHas(f, 'born')) { delete R.born; kept.push('age'); }
    for (const [k, v] of Object.entries(R)) { if (FP_LISTS[k] ? !v.length : k === 'stats' ? !v : !v) continue;
      if (k === 'inv' ? !invRows(id).length : !fpHas(f, k)) { if (k === 'inv') { const old = Object.entries(INV[id]?.items || {}).filter(([, x]) => x?.x).map(([y]) => [y, null]); if (old.length) invSave(id, Object.fromEntries(old)); }
        f[k] = v; fpTouch(id, k); done.push(k); continue; }
      if (!FP_LISTS[k] ? !fpSame(f[k], v) : !fpSame(fpClean(k, f[k]), v)) kept.push(k);
      if (!FP_LISTS[k]?.ic) continue;
      const rows = fpRows(f, k); let n = 0;
      for (const r of rows) { const m = v.find(x => fpSameName(x.n, r.n)), was = fpStr(r.ic); if (m?.ic && m.ic !== was && (!was || was === 'patte' || was === 'autre')) { r.ic = m.ic; n++; } }
      if (n) { icons += n; f[k] = rows; fpTouch(id, k); } }
    fpFlush(id);
    const pic = async (u, side, max) => fpAddImg(id, await (await get(u)).blob(), side, max);
    if (pics.portrait) { if (fpHas(f, 'portrait')) kept.push('portrait'); else try { const k = await pic(pics.portrait, 1000, 350e3), g = FICHES[id] ||= {}; if (fpHas(g, 'portrait')) fpDropImg(id, k); else { g.portrait = k; fpTouch(id, 'portrait', true); done.push('portrait'); } } catch { bad++; } }
    if (pics.gallery.length) { if (fpHas(FICHES[id], 'gallery')) kept.push('gallery'); else { let n = 0;
      for (const p of pics.gallery) { if (fpGal(FICHES[id]).length >= FP_GAL_MAX) break; try { const k = await pic(p.u, 1400, 450e3), g = FICHES[id] ||= {}; g.gallery = [...fpGal(g), { k, alt: p.alt }]; fpTouch(id, 'gallery', true); n++; } catch { bad++; } }
      if (n) done.push('gallery'); } }
    const names = a => [...new Set(a)].map(k => FP_LABEL[k] || FP_LISTS[k].t.toLowerCase()).join(', ');
    fpRpSay[id] = [done.length ? `Repris : ${names(done)}.` : 'Aucune rubrique vide à remplir.', icons ? `${icons} icône${icons > 1 ? 's' : ''} ajoutée${icons > 1 ? 's' : ''} à tes lignes.` : '',
      kept.length ? `Déjà rempli, laissé tel quel : ${names(kept)}.` : '', bad ? `${bad} image${bad > 1 ? 's' : ''} non reprise${bad > 1 ? 's' : ''} : réessaie plus tard.` : ''].filter(Boolean).join(' ');
  } catch { fpFlush(id); fpRpSay[id] = "La fiche RP n'a pas pu être lue. Vérifie ta connexion et réessaie."; }
  fpRpBusy.delete(id); show(); };

// « Mettre à jour ma fiche de jeu » : remplace aptitudes, compétences, armes, résistances, bonus et malus par ceux de la Fiche RP, après confirmation.
// Rien d'autre n'est touché (PV, points de destin, équipement, inventaire). Une rubrique ou une aptitude « À compléter » sur la Fiche RP laisse celle d'ici telle quelle.
const FP_MAJ = ['stats', 'comp', 'armes', 'resist', 'bonus', 'malus'];
const fpMajPlan = (id, R) => { const f = FICHES[id] || {}, next = {}, list = [], kept = [], s = v => fpStr(v).trim(), join = (...a) => a.filter(Boolean).join(' · ');
  const val = x => REGLE.texte(REGLE.aptitude(x)), stat = x => join(val(x), s(x?.p)), title = k => k === 'stats' ? 'Aptitudes' : FP_LISTS[k].t;
  const line = (k, r) => k === 'bonus' ? join(s(r.v), s(r.d)) : k === 'malus' ? join(s(r.n), s(r.d)) : join(s(r.n), REGLE.niveau(k, r), REGLE.texte(REGLE.valeur(k, r)));
  for (const k of FP_MAJ) { const ch = [];
    if (k === 'stats') { const old = f.stats || {}, now = { ...old };
      for (const [q, l] of FP_STATS) { const x = R.stats?.[q]; if (!x) { if (stat(old[q])) kept.push(l); continue; }
        if (stat(old[q]) === stat(x)) continue;
        now[q] = { v: val(x), p: s(x.p) };   // « p » toujours écrit : la base fusionne, l'ancien resterait
        ch.push([l, stat(old[q]), stat(x)]); }
      if (ch.length) next.stats = now; }
    else { const old = fpRows(f, k).filter(r => fpFull(r, k)), rp = R[k] || []; if (!rp.length) { if (old.length) kept.push(title(k)); continue; }
      const key = k === 'bonus' ? 'd' : 'n', left = [...old], pairs = new Map();
      // Même nom d'abord, puis nom voisin (« Arc » et « Arc long »).
      for (const same of [(a, b) => fpNorm(a) === fpNorm(b), fpSameName]) for (const r of rp) { if (pairs.has(r)) continue; const i = left.findIndex(o => same(o[key], r[key])); if (i >= 0) pairs.set(r, left.splice(i, 1)[0]); }
      const free = FP_LISTS[k].ic0, rows = rp.map(r => { const o = pairs.get(r); return o && s(o.ic) && (!r.ic || r.ic === free) ? { ...r, ic: o.ic } : { ...r }; });   // icône choisie ici gardée si la Fiche RP n'en a pas
      rows.forEach((r, i) => { const o = pairs.get(rp[i]), a = o ? line(k, o) : '', b = line(k, r); if (a !== b) ch.push(['', a, b]); });
      left.forEach(o => ch.push(['', line(k, o), '']));
      if (!ch.length && old.some((o, i) => pairs.get(rp[i]) !== o || s(o.ic) !== s(rows[i].ic))) ch.push(['', '', '', 'Icônes ou ordre des lignes']);
      if (ch.length) next[k] = rows; }
    if (ch.length) list.push([title(k), ch]); }
  return { next, list, kept }; };
const fpMajHtml = (id, P) => `<div class="fp-ic-head"><h2>Fiche de jeu : ${esc(nameOf(id))}</h2><button type="button" data-fp-nav="0" aria-label="Fermer">×</button></div>
  <div class="fp-ic-body" tabindex="0"><p>Voici ce qui sera remplacé par ta Fiche RP. Le reste ne bouge pas.</p>
    ${P.list.map(([t, ch]) => `<h3>${esc(t)}</h3><ul>${ch.map(([l, a, b, note]) => { const n = l ? esc(l) + ' : ' : '';
      return note ? `<li><b>Modifié</b><span>${esc(note)}</span></li>` : a && b ? `<li><b>Modifié</b><span>${n}<s>${esc(a)}</s></span><span>${n}${esc(b)}</span></li>` : `<li><b>${b ? 'Ajouté' : 'Retiré'}</b><span>${n}${b ? esc(b) : `<s>${esc(a)}</s>`}</span></li>`; }).join('')}</ul>`).join('')}
    ${P.kept.length ? `<p class="reserved">Encore à compléter sur ta Fiche RP, donc laissé tel quel ici : ${esc(P.kept.join(', '))}.</p>` : ''}</div>
  <div class="fp-maj-act"><button type="button" data-fp-nav="0">Annuler</button><button type="button" data-fp-ok>Remplacer</button></div>`;
let fpMajBox = null, fpMajAt = null;
const fpMajOpen = (id, R) => { const P = fpMajPlan(id, R); fpMajAt = { id, R, seen: JSON.stringify(P) };
  if (!fpMajBox) { fpMajBox = document.createElement('dialog'); fpMajBox.className = 'fp-box fp-icons fp-maj'; fpMajBox.setAttribute('aria-label', 'Mettre à jour ma fiche de jeu'); document.body.append(fpMajBox);
    fpMajBox.addEventListener('click', e => { if (e.target.closest('[data-fp-ok]')) return fpMajDo(); if (e.target === fpMajBox || e.target.closest('[data-fp-nav]')) fpMajBox.close(); }); }
  fpMajBox.innerHTML = fpMajHtml(id, P); if (!fpMajBox.open) fpMajBox.showModal(); fpMajBox.querySelector('.fp-ic-body').scrollTop = 0; };
const fpMajDo = () => { const { id, R, seen } = fpMajAt; if (fpMine() !== id) return fpMajBox.close();
  const P = fpMajPlan(id, R); if (P.list.length && JSON.stringify(P) !== seen) return fpMajOpen(id, R);   // fiche changée entre-temps sur un autre appareil : on remontre
  const f = FICHES[id] ||= {}; for (const [k, v] of Object.entries(P.next)) { f[k] = v; fpTouch(id, k); } fpFlush(id);
  fpRpSay[id] = `Fiche de jeu mise à jour : ${P.list.map(([t]) => t.toLowerCase()).join(', ')}.`; fpMajBox.close(); renderChar(id); };
const fpMaj = async id => { if (fpRpBusy.has(id) || !canFiche(id) || FICHES[id] === undefined && window.RP_SYNC?.watchFiche) return;
  const show = () => { if (fpMine() === id) renderChar(id); }; fpFlush(id); fpRpBusy.set(id, 'jeu'); fpRpSay[id] = ''; show();
  let R = null; try { const r = await fetch(FP_RP_URL, { cache: 'no-cache' }); if (r.ok) R = fpReadRP(await r.text(), id); } catch {}
  fpRpBusy.delete(id); const P = R && fpMajPlan(id, R);
  fpRpSay[id] = !R ? "La fiche RP n'a pas pu être lue. Vérifie ta connexion et réessaie." : P.list.length ? '' : FP_MAJ.some(k => k === 'stats' ? R.stats : R[k]?.length) ? 'Ta fiche de jeu est déjà à jour.' : 'La fiche de jeu est encore vide sur ta Fiche RP : rien à reprendre.';
  show(); if (P?.list.length && fpMine() === id && fpEdit.has(id)) fpMajOpen(id, R); };
const FP_PARTS = ['tete', 'id', 'app', 'act', 'gout', 'rel', 'titres', 'jeu', 'gal'];

const b4wrap = () => { const b = document.querySelector('.wrap-btn'); if (b) { b.disabled = true; b.textContent = "Chargement de l’année…"; } };
let calFail = null;
window.addEventListener('online', () => { if (calFail) { calFail = null; if (state[current]?.view === 'history') renderChar(current); } });
function renderHistory(id) {
  const c = C.find(x => x.id === id), t = THEMES[c.theme], s = state[id];
  root.className = t.cls;
  const cur = s.cal || (s.cal = { y: rpDay.getFullYear(), m: rpDay.getMonth() });
  const { y, m } = cur, n = daysIn(y, m);
  if (window.RP_SYNC && !RP_SYNC.hasMonth(y, m) && calFail !== y + '-' + m) RP_SYNC.loadMonth(y, m).then(() => { calFail = null; }, e => { console.error(e); calFail = y + '-' + m; }).then(() => { if (current === id && s.view === 'history' && cur.y === y && cur.m === m) renderChar(id); });
  const days = Array.from({ length:n }, (_, i) => new Date(y, m, i + 1));
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;            // semaine commençant le lundi
  const sel = s.calSel && s.calSel.getMonth() === m && s.calSel.getFullYear() === y ? s.calSel : null;
  const selRec = sel && dayRecord(c, sel);
  const st = statsFor(c, days);
  const wrapOn = s.wrap;
  const wy = wrapYear();   // année du wrap (l'année écoulée en janvier)
  const yearDays = Array.from({ length: 366 }, (_, i) => new Date(wy, 0, 1 + i)).filter(d => d.getFullYear() === wy);
  const ws = wrapOn ? statsFor(c, yearDays) : null;
  const doneArcs = arcsOf(id).filter(a => a.done);
  const firstSnow = wrapOn && defaultCity(id) ? yearDays.find(d => d <= rpDay && snowCoverOn(defaultCity(id), d)) : null;

  const wrapSection = () => `
    <section>
      ${wrapBanner('')}
      <button type="button" class="btn wrap-btn" id="wrap-${id}">${wrapOn ? 'Masquer le wrap' : wrapReady() ? 'Revivre ' + wy : 'Aperçu du wrap ' + wy}</button>
      ${wrapReady() ? '' : `<p class="reserved">Aperçu secret : invisible pour tous jusqu'au 27 décembre à 14 h. <button type="button" class="link" id="simwrap-${id}">Simuler le 28 décembre</button></p>`}
      ${wrapOn ? `<article class="wrap">
        <p class="kicker">L'année ${wy} de</p>
        <h2 class="wrap-name">${c.name}</h2>
        <div class="wrap-big"><div><b>${ws.filled}</b><span>journées racontées</span></div>
          ${hasHot(id) && seesNights(id) ? `<div><b>${ws.nights}</b><span>nuits chaudes</span></div>` : ''}
          <div><b>${ws.trips}</b><span>voyages</span></div>
          <div><b>${doneArcs.length}</b><span>arcs bouclés</span></div></div>
        <dl class="stats-list">
          <div><dt>Ce qui l'a occupé</dt><dd>${listOf(ws.acts)}</dd></div>
          <div><dt>Là où on l'a vu</dt><dd>${listOf(ws.places)}</dd></div>
          <div><dt>Humeur de l'année</dt><dd>${listOf(ws.moods)}</dd></div>
          ${ws.hottest ? `<div><dt>Jour le plus chaud</dt><dd>${deg(ws.hottest.max)} le ${fmtDay(ws.hottest.d)}</dd></div>
          <div><dt>Jour le plus froid</dt><dd>${deg(ws.coldest.min)} le ${fmtDay(ws.coldest.d)}</dd></div>` : ''}
          ${firstSnow ? `<div><dt>Premier sol enneigé</dt><dd>${fmtDay(firstSnow)}</dd></div>` : ''}
          ${(ms => ms.length ? `<div><dt>Moments marquants</dt><dd>${ms.map(m => `${esc(m.type)}${m.with ? ' avec ' + esc(whoLabel(m.with)) : ''} (${fmtDay(new Date(...m.key.split('-').map((v, i) => i === 1 ? v - 1 : +v)))})`).join(', ')}</dd></div>` : '')(milestonesOf(id).filter(m => m.key.startsWith(wy + '-')))}
          ${doneArcs.length ? `<div><dt>Arcs bouclés</dt><dd>${doneArcs.map(a => esc(a.title)).join(', ')}</dd></div>` : ''}
        </dl>
        ${wrapExtrasHtml(c, wy)}
      </article>` : ''}
    </section>`;
  document.getElementById('view').innerHTML = `
    ${tabsHtml(id)}
    ${calFail === y + '-' + m ? '<p class="reserved cal-fail" role="status">Ce mois n\'a pas pu être chargé : vérifie ta connexion. <button type="button" class="link" id="cal-retry">Réessayer</button></p>' : ''}
    <header><p class="kicker">${t.glyph} ${c.groups.join(' · ')}</p><h1>${c.name}${c.surname ? `<small>${c.surname}</small>` : ''}</h1></header>
    <section>
      <div class="cal-head"><button type="button" class="btn" id="cal-prev" aria-label="Mois précédent">‹</button>
        <h2>${MONTHS[m]} ${y}</h2>
        <button type="button" class="btn" id="cal-next" aria-label="Mois suivant">›</button></div>
      <div class="cal" role="grid">
        ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="cal-dow">${d}</span>`).join('')}
        ${'<span></span>'.repeat(lead)}
        ${days.map(d => { const r = dayRecord(c, d), f = festivalFor(c, d, r || { real: sameDay(d, rpDay) }) || khurdanDays(c, d).length, bd = birthdaysOn(c.id, d).length, ms = milestonesOn(c.id, d).length;
          return `<button type="button" class="cal-day ${r ? 'filled' : ''} ${sameDay(d, rpDay) ? 'today' : ''} ${sel && sameDay(d, sel) ? 'sel' : ''} ${d > rpDay ? 'future' : ''}" data-day="${d.getDate()}" ${d > rpDay ? 'disabled' : ''}>
            <span class="n">${d.getDate()}</span>${r?.cond ? icon(r.cond.icon) : ''}${nightOn(c, d) ? '<i class="heart"></i>' : ''}${f ? '<i class="fest-dot"></i>' : ''}${bd ? '<i class="bday-dot"></i>' : ''}${ms ? '<i class="ms-mark">✦</i>' : ''}</button>`; }).join('')}
      </div>
      <p class="reserved cal-legend"><span class="key filled"></span> journée remplie · <i class="heart"></i> nuit chaude · <i class="fest-dot"></i> fête · <i class="bday-dot"></i> anniversaire · <i class="ms-mark">✦</i> moment marquant</p>
      ${sel ? `<div class="day-detail">
        ${milestonesOn(id, sel).map(m => `<p class="milestone">${icon('ring')}<span>${esc(msLabel(m))}</span></p>`).join('')}
        ${selRec?.rp ? `<p class="where">${icon('star')}<span>Journée jouée en RP${isChar(selRec.rp) ? ' avec ' + esc(nameOf(selRec.rp)) : ''}</span></p>` : ''}
        <h3>${fmtDay(sel)}${specialDays(c, sel, selRec || { real: sameDay(sel, rpDay) }).map(x => ' · ' + esc(x)).join('')}</h3>
        ${selRec ? `
          ${selRec.mood ? `<p class="recap-mood small">${esc(selRec.mood)}</p>` : ''}
          ${selRec.faits ? `<p class="where">${icon('star')}<span>Faits notoires : ${esc(selRec.faits)}</span></p>` : ''}
          ${selRec.cond ? `<p class="where">${icon(selRec.cond.icon)}<span>${selRec.cond.label} · ${deg(selRec.cond.tp.max)} / ${deg(selRec.cond.tp.min)}</span></p>` : ''}
          ${selRec.place ? `<p class="where">${icon('pin')}<span>${esc(selRec.place)}</span></p>` : ''}
          ${selRec.acts.length ? `<p class="where">${icon('matin')}<span>${selRec.acts.map(a => esc(a + withTxt(selRec.withActs, a))).join(' · ')}</span></p>` : ''}
          ${seesNights(id) && (selRec.nightStates?.length || selRec.nightNote || selRec.nightNotes?.['Nuit chaude']) ? `<p class="where">${icon('lips')}<span>Nuit : ${esc([nightStatesText(id, selRec.nightStates, selRec.nightNotes, selRec.calmWith), selRec.nightNote].filter(Boolean).join(' · '))}</span></p>` : ''}
          ${statesLine(id, selRec.phys, selRec.notes, 'heartbeat')}${statesLine(id, selRec.mental, selRec.notes, 'brain')}
          ${selRec.trip ? `<p class="where">${icon('route')}<span>Voyage${selRec.tripInfo?.from ? ' : ' + esc(REGIONS[selRec.tripInfo.from]?.label || '') + (selRec.tripInfo.to ? ' → ' + esc(REGIONS[selRec.tripInfo.to]?.label || '') : '') : ''}${selRec.tripInfo && tripBits(selRec.tripInfo) ? ' · ' + esc(tripBits(selRec.tripInfo)) : ''}</span></p>` : ''}
          ${seesNights(id) && selRec.hot ? `<p class="where night-line">${icon('lips')}<span>Nuit chaude${selRec.with ? ' avec ' + esc(whoLabel(selRec.with)) : ''}${selRec.nightNotes?.['Nuit chaude'] ? ' (' + esc(selRec.nightNotes['Nuit chaude']) + ')' : ''}</span></p>` : (n => n ? `<p class="where night-line">${icon('lips')}<span>Nuit chaude${n.with ? ' avec ' + esc(whoLabel(n.with)) : ''}</span></p>` : '')(nightOn(c, sel))}`
        : `<p class="reserved">Pas de fiche remplie ce jour-là.</p>${(n => n && seesNights(id) ? `<p class="where night-line">${icon('lips')}<span>Nuit chaude${n.with ? ' avec ' + esc(whoLabel(n.with)) : ''}</span></p>` : '')(nightOn(c, sel))}`}
      </div>` : '<p class="reserved">Touche un jour pour revoir sa fiche.</p>'}
    </section>

    <section class="month-recap"><h2>Récap de ${MONTHS[m]}</h2>
      <dl class="stats-list">
        <div><dt>Journées remplies</dt><dd>${st.filled} / ${st.total}</dd></div>
        <div><dt>Activités phares</dt><dd>${listOf(st.acts)}</dd></div>
        <div><dt>Lieux fréquentés</dt><dd>${listOf(st.places)}</dd></div>
        <div><dt>Humeurs dominantes</dt><dd>${listOf(st.moods)}</dd></div>
        ${st.weather.length ? `<div><dt>Météo</dt><dd>${listOf(st.weather)}</dd></div>` : ''}
        ${st.hottest ? `<div><dt>Températures</dt><dd>de ${deg(st.coldest.min)} (${fmtDay(st.coldest.d)}) à ${deg(st.hottest.max)} (${fmtDay(st.hottest.d)})</dd></div>` : ''}
        ${st.phys.length ? `<div><dt>État physique</dt><dd>${listOf(st.phys)}</dd></div>` : ''}
        ${st.mental.length ? `<div><dt>État mental</dt><dd>${listOf(st.mental)}</dd></div>` : ''}
        ${hasHot(id) && seesNights(id) ? `<div><dt>Nuits chaudes</dt><dd>${st.nights}</dd></div>` : ''}
        ${st.trips ? `<div><dt>Voyages</dt><dd>${st.trips}</dd></div>` : ''}
      </dl>
    </section>

    ${!wrapVisible() ? '' : typeof IW !== 'undefined' ? (IW.has(id) ? `<section class="iw-fiche"><button type="button" class="btn wrap-btn" data-iw-fiche="${id}">Revivre ${wy}</button>${wrapReady() ? '' : '<p class="reserved">Aperçu secret : invisible pour tous jusqu\'au 27 décembre à 14 h.</p>'}</section>` : '') : wrapSection()}`;
  bindTabs(id);
  document.getElementById('cal-retry')?.addEventListener('click', () => { calFail = null; renderChar(id); });
  document.getElementById('cal-prev').addEventListener('click', () => { cur.m--; if (cur.m < 0) { cur.m = 11; cur.y--; } s.calSel = null; renderChar(id); });
  document.getElementById('cal-next').addEventListener('click', () => { cur.m++; if (cur.m > 11) { cur.m = 0; cur.y++; } s.calSel = null; renderChar(id); });
  document.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { s.calSel = new Date(y, m, +b.dataset.day); renderChar(id); }));
  document.getElementById('wrap-' + id)?.addEventListener('click', async () => { s.wrap = !s.wrap; if (s.wrap && window.RP_SYNC) { b4wrap(); await RP_SYNC.loadYear(wrapYear()); Object.keys(hotDuoCache).forEach(k => delete hotDuoCache[k]); } renderChar(id); });
  document.getElementById('simwrap-' + id)?.addEventListener('click', async () => { simulateWrapDay = true; s.wrap = true; if (window.RP_SYNC) { b4wrap(); await RP_SYNC.loadYear(wrapYear()); Object.keys(hotDuoCache).forEach(k => delete hotDuoCache[k]); } renderChar(id); });
}

// ---------- Sections de la journée : état physique, capture, arcs ----------
// ---------- Moments marquants (mariage, naissance…) : restent dans l'historique ----------
const MILESTONE_TYPES = ['Rencontre', 'Fiançailles', 'Mariage', 'Grossesse', 'Naissance', 'Séparation', 'Deuil', 'Autre'];
const SHARED_TYPES = ['Rencontre', 'Fiançailles', 'Mariage', 'Grossesse', 'Naissance', 'Séparation'];
const MILESTONES = {};   // id → [{ key, type, note, with }]
const milestonesOf = id => (MILESTONES[id] ||= []);
const milestonesOn = (id, d) => milestonesOf(id).filter(m => m.key === keyOf(d));
const msLabel = m => `${m.type}${m.with ? ' avec ' + whoLabel(m.with) : ''}${m.note ? ' — ' + m.note : ''}`;
// Ce qui se passe aujourd'hui autour du personnage (fêtes, anniversaires, jours khurdans).
// Haut de fiche : moments marquants, événements de groupe et événements sur mesure du jour.
const headEvents = c => [
  ...milestonesOn(c.id, rpDay).map(m => ['ring', msLabel(m)]),
  ...eventsFor(c).filter(e => e.today).map(e => ['flag', e.label]),
  ...(state[c.id].dayEvents || []).map(x => ['star', x]),
].map(([ic, x]) => `<span class="fest">${icon(ic)}${esc(x)}</span>`).join('');
const dayHighlights = c => [
  ...(f => f ? [['star', f.name]] : [])(inEorzeaToday(c.id) ? festivalOn(rpDay) : null),
  ...khurdanDays(c, rpDay).map(x => [x.startsWith('Départ') ? 'route' : 'star', x]),
  ...birthdaysOn(c.id, rpDay).map(x => ['cake', x]),
].map(([ic, x]) => `<p class="where">${icon(ic)}<span>${esc(x)}</span></p>`).join('');
const milestoneSection = (id, inner) => {
  const s = state[id], today = milestonesOn(id, rpDay), p = partnerOf(id);
  return `${inner ? '' : '<section><h2>Moment marquant</h2>'}
    ${today.map((m, i) => `<p class="milestone">${icon('ring')}<span>${esc(msLabel(m))}</span><button type="button" class="link small" data-ms-del="${i}" aria-label="Retirer">×</button></p>`).join('')}
    ${s.msOpen ? `<div class="event-form">
        <div class="place-list" role="group" aria-label="Type">${MILESTONE_TYPES.map(t => `<button type="button" data-ms-type="${t}" aria-pressed="${s.msType === t}">${t}</button>`).join('')}</div>
        <input type="text" id="ms-note-${id}" placeholder="Précisions (facultatif)">
        ${p && SHARED_TYPES.includes(s.msType) ? `<label class="check-inline"><input type="checkbox" id="ms-with-${id}" checked> Avec ${nameOf(p)} (ajouté aussi sur sa fiche)</label>` : ''}
        <div class="special-row"><button type="button" class="btn" id="ms-save-${id}" ${s.msType ? '' : 'disabled'}>Enregistrer</button><button type="button" class="link ico-btn" id="ms-cancel-${id}" title="Annuler" aria-label="Annuler">${icon('cross')}</button></div>
      </div>` : `<button type="button" class="link alert-add ico-btn" id="ms-add-${id}" title="Noter un moment marquant (mariage, naissance…)" aria-label="Noter un moment marquant">${icon('plus')}${icon('ring')}</button>`}
  ${inner ? '' : '</section>'}`;
};
const bindMilestones = id => {
  const s = state[id];
  document.getElementById('ms-add-' + id)?.addEventListener('click', () => { s.msOpen = true; s.msType = null; renderChar(id); });
  document.getElementById('ms-cancel-' + id)?.addEventListener('click', () => { s.msOpen = false; renderChar(id); });
  document.querySelectorAll('[data-ms-type]').forEach(b => b.addEventListener('click', () => {
    const note = document.getElementById('ms-note-' + id)?.value || ''; s.msType = b.dataset.msType; renderChar(id);
    const el = document.getElementById('ms-note-' + id); if (el) el.value = note;
  }));
  document.getElementById('ms-save-' + id)?.addEventListener('click', () => {
    const note = document.getElementById('ms-note-' + id).value.trim(), withP = document.getElementById('ms-with-' + id)?.checked ? partnerOf(id) : null;
    const key = keyOf(rpDay);
    milestonesOf(id).push({ key, type: s.msType, note, with: withP });
    if (withP) { milestonesOf(withP).push({ key, type: s.msType, note, with: id });
      notify(id, withP, (MS_NEWS[s.msType] || ((a, b) => `Moment marquant pour ${a} et ${b} : ${s.msType.toLowerCase()}`))(nameOf(withP), nameOf(id)), 'ms:' + key + ':' + s.msType + ':' + [id, withP].sort().join('+')); }
    s.msOpen = false; renderChar(id);
  });
  document.querySelectorAll('[data-ms-del]').forEach(b => b.addEventListener('click', () => {
    const m = milestonesOn(id, rpDay)[+b.dataset.msDel];
    MILESTONES[id] = milestonesOf(id).filter(x => x !== m);
    if (m.with && isChar(m.with)) MILESTONES[m.with] = milestonesOf(m.with).filter(x => !(x.key === m.key && x.type === m.type && x.with === id));
    renderChar(id);
  }));
};
// ---------- Tableau de chasse : prises tirées au hasard (stables pour la journée) ----------
// Gibier de la steppe (liste de Nono). weight = fréquence relative ; group = seulement en chasse de groupe.
const KHURDAN_HUNT = {
    acts: { 'Chasse solo': 'solo', 'Chasse en groupe': 'group' },
    odds: { solo: .8, group: .9 },          // probabilité de rentrer avec au moins une prise
    max:  { solo: 2, group: 4 },            // nombre maximum de prises
    game: [
      // Lagomorphes et sciuridés : le quotidien du chasseur
      { name:'Lapin', weight:6 }, { name:'Lièvre', weight:6 }, { name:'Marmotte', weight:6 },
      // Oiseaux
      { name:'Perdrix', weight:4 }, { name:'Faisan', weight:3 }, { name:'Canard sauvage', weight:2.5 },
      { name:'Oie sauvage', weight:2 }, { name:'Outarde', weight:1.5 },
      // Cervidés et bovidés
      { name:'Chevreuil', weight:3.5 }, { name:'Daim', weight:2.5 }, { name:'Cerf', weight:2 }, { name:'Antilope', weight:2.5 },
      { name:'Hainag', weight:1.2 },
      // Porcins et canidés
      { name:'Sanglier', weight:1.5 }, { name:'Renard', weight:2.5 }, { name:'Loup', weight:1 },
      // Grands prédateurs et géants : surtout en groupe ; en solo, exceptionnels
      // (soloWeight : environ 0,4 % des prises en solo pour un félin, 0,1 % pour le mammouth)
      { name:'Tigre', weight:.5, soloWeight:.19 }, { name:'Lion', weight:.4, soloWeight:.19 },
      { name:'Baras', weight:.4, soloWeight:.19 }, { name:'Coeurl', weight:.35, soloWeight:.19 },
      // Mammouth en groupe : tiré puis gardé seulement une fois sur six environ (une sortie sur 450),
      // une fois sur deux avec un chasseur expérimenté dans le groupe (une sortie sur 150 environ).
      { name:'Mammouth', weight:.3, soloWeight:.047, keep: { base:.1636, expert:.4918 } },
    ],
};
// Tous les personnages de l'Iloh chassent avec la même table de prises (Chasse solo / Chasse en groupe, dans « Métier »).
const HUNTS = Object.fromEntries(C.map(c => [c.id, KHURDAN_HUNT]));
// Ankhbayar, chasseur de métier : plus doué que les autres.
HUNTS.ankhbayar = { ...KHURDAN_HUNT, odds: { solo: .9, group: .95 } };
// Chasseurs expérimentés : leur présence dans une chasse de groupe (chasseur ou personnage noté « avec ») rend le mammouth plus probable.
const EXPERT_HUNTERS = ['ankhbayar'];
// Chasseurs pris en compte pour le tirage : ceux d'origine (huntCrew, figés quand d'autres se sont joints après coup), sinon les « avec ».
const huntWith = (id, label, day) => { const e = sameDay(day, rpDay) ? state[id] : typeof HISTORY !== 'undefined' ? HISTORY[id]?.[keyOf(day)] : null;
  return e?.huntCrew?.[label] || e?.withActs?.[label] || []; };
// Tableau de chasse de l'année (wrap).
const huntYear = (c, x) => {
  const outs = x.filled.flatMap(([d, r]) => r.acts.filter(a => HUNTS[c.id]?.acts[a]).map(a => huntFor(c.id, a, d))).filter(h => h && !h.wait && !h.none);
  if (!outs.length) return null;
  const wins = outs.filter(h => h.catches.length);
  const all = wins.flatMap(h => h.catches);
  const byName = tally(all.flatMap(k => Array(k.qty).fill(k.name)));
  // Rareté : poids de l'ancienne table, sinon gibier exceptionnel > grand > petit.
  const weightOf = n => KHURDAN_HUNT.game.find(g => g.name === n)?.weight ?? (huntCat(n) === 'exc' ? .2 : huntCat(n) === 'grand' ? 2 : 5);
  const rarest = byName.map(([n]) => ({ name: n, weight: weightOf(n), solo: KHURDAN_HUNT.game.find(g => g.name === n)?.soloWeight !== undefined || huntCat(n) === 'exc' })).sort((a, b) => a.weight - b.weight)[0];
  const rarestSolo = rarest && rarest.solo && outs.some(h => h.mode === 'solo' && h.catches.some(k => k.name === rarest.name));
  return { outs: outs.length, solo: outs.filter(h => h.mode === 'solo').length, group: outs.filter(h => h.mode === 'group').length,
    wins: wins.length, empty: outs.length - wins.length, total: byName.reduce((a, [, n]) => a + n, 0), byName, rarest, rarestSolo };
};
const huntYearHtml = (c, x) => {
  const h = huntYear(c, x); if (!h) return '';
  return `<h3 class="wrap-sec">Tableau de chasse de l'année</h3>
    <div class="fx-grid">
      <div class="fx"><span class="fx-label">Prises</span><b>${h.total}</b><small>en ${h.outs} sorties (${h.solo} en solo, ${h.group} en groupe)</small></div>
      <div class="fx"><span class="fx-label">Réussite</span><b>${pct(h.wins, h.outs)} %</b><small>${h.empty} retour${h.empty > 1 ? 's' : ''} bredouille</small></div>
      ${h.rarest ? `<div class="fx"><span class="fx-label">Plus belle prise</span><b>${esc(h.rarest.name)}</b><small>${h.rarestSolo ? 'abattue en solo, exploit !' : 'prise de l\'année'}</small></div>` : ''}
    </div>
    ${h.byName.length ? `<table class="duel hunt-table"><thead><tr><th>Gibier</th><th>Nombre</th></tr></thead><tbody>${h.byName.map(([n, q]) => `<tr><th>${esc(n)}</th><td>${q}</td></tr>`).join('')}</tbody></table>` : ''}`;
};
// ==== Chasse : code commun à Journée RP et Iloh Khurdan (garder les deux copies identiques, vérifié par les tests) ====
// Depuis HUNT_START : chaque chasseur a un rang (attribué par le Maître de chasse) qui fixe ses chances ; en groupe, un seul
// tirage pour tout le groupe, avec les ratios du meilleur rang ; l'oiseau de chaque chasseur rapporte sa propre prise (selon le
// rang de son maître et sa taille). Le tirage se fait une fois le groupe indiqué ; il est figé sur la fiche à sa validation
// (huntRes). Avant HUNT_START : l'ancienne table (journées passées inchangées). huntInfo() : rangs, oiseaux, dernières prises rares.
const HUNT_START = '2026-11-30';
// Classement donné par Nono (petits, grands et exceptionnels ; tout gibier non listé ici est un grand gibier).
const HUNT_PETIT = ['Perdrix', 'Pigeon', 'Moineau', 'Lapin', 'Lièvre', 'Marmotte', 'Écureuil', 'Renard', 'Grenouille', 'Rat', 'Souris', 'Gerbille', 'Faisan'];
const HUNT_EXC = ['Mammouth', 'Bibao', 'Mahishasura', 'Manikantha', 'Vochu'];
const huntCat = n => HUNT_EXC.includes(n) ? 'exc' : HUNT_PETIT.includes(n) ? 'petit' : 'grand';
const BIRD_S = ['Moineau', 'Lapin', 'Écureuil', 'Grenouille', 'Rat', 'Souris', 'Gerbille'], BIRD_M = ['Faisan', 'Lapin', 'Lièvre', 'Perdrix', 'Pigeon'];
const BIRD_L = [...BIRD_M, 'Marmotte'], BIRD_XL = ['Renard', 'Biche', 'Chevreuil', 'Cerf', 'Antilope'];
const HUNT_TOP = ['Perdrix', 'Pigeon', 'Faisan', 'Lièvre', 'Marmotte', 'Lapin', 'Renard', 'Antilope', 'Biche', 'Gazelle', 'Chevreuil', 'Loup', 'Hainag', 'Gulo gulo', 'Gedan', 'Manzasiri', 'Yak', 'Caprin', 'Sanglier', 'Muu shuwuu', 'Cerf'];
// fail : rentrer bredouille ; simple : [part des prises simples, liste] (le reste : prises difficiles) ; rare : une fois tous les 3 mois
// (1 chance sur 10 quand elle est possible, une seule prise) ; n : chances d'avoir 1, 2, 3… prises ; multiSimple : plusieurs prises
// seulement pour les prises simples ; birds : oiseau par taille (fail, prey : [[part, liste]…], n).
const HUNT_RANKS = [
  { id: 'independant', m: 'Indépendant', f: 'Indépendante', fail: .5, simple: [.7, ['Grenouille', 'Rat', 'Souris', 'Gerbille']], hard: ['Perdrix', 'Pigeon', 'Moineau', 'Lapin', 'Marmotte', 'Écureuil'], rare: [], n: [1],
    birds: { petit: { fail: .4, prey: [[1, BIRD_S]], n: [1] } } },
  { id: 'initie', m: 'Initié', f: 'Initiée', fail: .3, simple: [.7, ['Perdrix', 'Pigeon', 'Moineau', 'Lapin', 'Écureuil', 'Rat', 'Souris', 'Gerbille', 'Marmotte']], hard: ['Faisan', 'Lièvre', 'Biche', 'Antilope', 'Renard'], rare: ['Gazelle', 'Chevreuil', 'Loup'], n: [.8, .2],
    birds: { petit: { fail: .3, prey: [[1, BIRD_S]], n: [.8, .2] } } },
  { id: 'confirme', m: 'Confirmé', f: 'Confirmée', fail: .2, simple: [.7, ['Perdrix', 'Pigeon', 'Faisan', 'Lièvre', 'Marmotte', 'Lapin', 'Renard', 'Antilope', 'Biche']], hard: ['Loup', 'Sanglier', 'Hainag', 'Gedan', 'Chevreuil', 'Gazelle'], rare: ['Manzasiri', 'Sanglier', 'Gulo gulo', 'Yak', 'Caprin'], n: [.6, .4],
    birds: { petit: { fail: .2, prey: [[1, BIRD_S]], n: [1] }, moyen: { fail: .4, prey: [[.7, BIRD_S], [.3, BIRD_M]], n: [1] } } },
  { id: 'avance', m: 'Avancé', f: 'Avancée', fail: .1, simple: [.7, ['Perdrix', 'Pigeon', 'Moineau', 'Lièvre', 'Marmotte', 'Faisan', 'Lapin', 'Renard', 'Antilope', 'Biche', 'Gazelle', 'Chevreuil', 'Loup', 'Sanglier', 'Hainag']], hard: ['Manzasiri', 'Yak', 'Caprin', 'Sanglier', 'Gulo gulo', 'Gedan'], rare: ['Ours', 'Muu shuwuu'], n: [.5, .5],
    birds: { petit: { fail: .1, prey: [[1, BIRD_S]], n: [.6, .4] }, moyen: { fail: .3, prey: [[.7, BIRD_S], [.3, BIRD_M]], n: [1] } } },
  { id: 'mentor', m: 'Mentor', f: 'Mentor', fail: .05, simple: [.8, ['Perdrix', 'Pigeon', 'Faisan', 'Lièvre', 'Marmotte', 'Lapin', 'Renard', 'Antilope', 'Biche', 'Gazelle', 'Chevreuil', 'Loup', 'Hainag', 'Gulo gulo', 'Gedan', 'Manzasiri', 'Yak']], hard: ['Sanglier', 'Muu shuwuu', 'Baras', 'Caprin'], rare: ['Ours', 'Mammouth'], rareGroup: ['Mammouth'], n: [.4, .5, .1],
    birds: { petit: { fail: .1, prey: [[1, BIRD_S]], n: [.5, .5] }, moyen: { fail: .2, prey: [[.7, BIRD_S], [.3, BIRD_M]], n: [.8, .2] } } },
  { id: 'specialiste', m: 'Spécialiste', f: 'Spécialiste', fail: .05, simple: [.9, HUNT_TOP], hard: ['Ours', 'Mammouth'], rare: ['Bibao', 'Vochu'], n: [1 / 3, 1 / 3, 1 / 3], multiSimple: true,
    birds: { petit: { fail: .1, prey: [[1, BIRD_S]], n: [1 / 3, 1 / 3, 1 / 3] }, moyen: { fail: .1, prey: [[.7, BIRD_S], [.3, BIRD_M]], n: [.6, .4] }, grand: { fail: .2, prey: [[.3, BIRD_S], [.6, BIRD_L], [.1, BIRD_XL]], n: [.6, .4] } } },
  { id: 'expert', m: 'Expert', f: 'Experte', fail: .05, simple: [.7, HUNT_TOP], hard: ['Ours', 'Mammouth', 'Vochu', 'Bibao'], rare: ['Mahishasura', 'Manikantha'], n: [.2, .5, .3], multiSimple: true,
    birds: { petit: { fail: .05, prey: [[1, BIRD_S]], n: [.1, .5, .4] }, moyen: { fail: .1, prey: [[.6, BIRD_S], [.4, BIRD_M]], n: [.3, .6, .1] }, grand: { fail: .1, prey: [[.1, BIRD_S], [.6, BIRD_L], [.3, BIRD_XL]], n: [.4, .6] } } },
  { id: 'elite', m: "Chasseur d'élite", f: "Chasseuse d'élite", fail: .01, simple: [.7, HUNT_TOP], hard: ['Ours', 'Mammouth', 'Vochu', 'Bibao'], rare: ['Mahishasura', 'Manikantha'], n: [.05, .5, .4, .05], multiSimple: true,
    birds: { petit: { fail: .03, prey: [[1, BIRD_S]], n: [.1, .4, .5] }, moyen: { fail: .05, prey: [[.5, BIRD_S], [.5, BIRD_M]], n: [.2, .6, .2] }, grand: { fail: .1, prey: [[.1, BIRD_S], [.5, BIRD_L], [.4, [...BIRD_XL, 'Loup', 'Gazelle', 'Gedan']]], n: [.3, .6, .1] } } },
];
// Rang unique de Shiruun, Maître de chasse : mêmes caractéristiques que le plus haut rang (Chasseur·euse d'élite) ; on ne l'obtient pas par passage de rang.
HUNT_RANKS.push({ ...HUNT_RANKS.at(-1), id: 'maitre', m: 'Maître de chasse', f: 'Maîtresse de chasse', unique: 'shiruun' });
const HUNT_ALL = [...new Set(HUNT_RANKS.flatMap(r => [...r.simple[1], ...r.hard, ...r.rare, ...Object.values(r.birds).flatMap(b => b.prey.flatMap(p => p[1]))]))].sort((a, b) => a.localeCompare(b, 'fr'));
const BIRD_SIZES = { petit: 'Petit', moyen: 'Moyen', grand: 'Grand' };
// Rangs et oiseaux au départ (la joueuse de Shiruun les modifie ensuite dans l'onglet « Maître de chasse »).
const HUNT_DEFAULT = {
  ranks: { reaksa: 'elite', tamachag: 'elite', ankhbayar: 'mentor', khokkutsai: 'confirme', buyan: 'confirme', altan: 'confirme', taiga: 'initie', taivan: 'initie', djokhodthai: 'independant', javkhaanhun: 'independant' },
  birds: { tamachag: { name: 'Aigle royal', traits: 'indépendant et neutre', size: 'grand' }, taiga: { name: 'Faucon crécerelle', traits: 'gracieux et rebelle', size: 'petit' },
    reaksa: { name: 'Faucon gerfaut', traits: 'gracieux et rebelle', size: 'grand' }, shiruun: { name: 'Buse féroce', traits: 'maladroit et obéissant', size: 'grand' },
    ankhbayar: { name: 'Faucon pèlerin', traits: 'habile et obéissant', size: 'moyen' }, buyan: { name: 'Épervier shikra', traits: 'indépendant et rebelle', size: 'petit' },
    altan: { name: 'Autour des palombes', traits: 'gourmand et obéissant', size: 'moyen' }, khokkutsai: { name: 'Épervier shikra', traits: 'gracieux et neutre', size: 'petit' },
    djokhodthai: { name: 'Hibou petit-duc', traits: 'fuyard et neutre', size: 'petit' }, taivan: { name: 'Busard des roseaux', traits: 'gourmand et neutre', size: 'petit' } } };
const huntRankOf = id => { const r = id === 'shiruun' ? 'maitre' : huntInfo().ranks?.[id]; return HUNT_RANKS.find(x => x.id === (typeof r === 'string' ? r : r?.rank)) || null; };
const huntRankName = (r, fem) => r ? (fem ? r.f : r.m) : '';
const huntBirdOf = id => { const b = huntInfo().birds; return (b && id in b ? b[id] : HUNT_DEFAULT.birds[id]) || null; };   // false : oiseau retiré
const huntDays = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5);
// Prise rare possible : aucune dans les 3 derniers mois (le jour même compte comme possible, pour un tirage stable).
const huntRareOk = (id, iso) => { const last = huntInfo().rare?.[id]; return !last || last >= iso || huntDays(last, iso) >= 90; };
const huntPick = (dist, r) => { let acc = 0; const i = dist.findIndex(p => (acc += p) > r); return (i < 0 ? dist.length - 1 : i) + 1; };
const huntTally = names => tally(names).map(([name, qty]) => ({ name, qty }));
const huntDraw = (rank, k, group, rareOk) => {
  if (seeded(k + 'ok') < rank.fail) return { catches: [] };
  const rares = rank.rare.filter(n => group || !(rank.rareGroup || []).includes(n));
  if (rareOk && rares.length && seeded(k + 'rare') < .1) return { catches: [{ name: rares[Math.floor(seeded(k + 'rn') * rares.length)], qty: 1 }], rare: true };
  const simple = seeded(k + 'cat') < rank.simple[0], list = simple ? rank.simple[1] : rank.hard;
  const n = !simple && rank.multiSimple ? 1 : huntPick(rank.n, seeded(k + 'n'));
  return { catches: huntTally(Array.from({ length: n }, (_, i) => list[Math.floor(seeded(k + 'g' + i) * list.length)])) };
};
// Oiseau : selon le rang de son maître ; un oiseau plus grand que ce que le rang prévoit chasse comme la plus grande taille prévue.
const huntBirdDraw = (id, k) => { const b = huntBirdOf(id), rank = huntRankOf(id); if (!b || !rank) return null;
  const sizes = Object.keys(BIRD_SIZES); let i = sizes.indexOf(b.size); while (i > 0 && !rank.birds[sizes[i]]) i--; const t = rank.birds[sizes[Math.max(0, i)]]; if (!t) return null;
  if (seeded(k + 'bok') < t.fail) return { name: b.name, catches: [] };
  const n = huntPick(t.n, seeded(k + 'bn'));
  return { name: b.name, catches: huntTally(Array.from({ length: n }, (_, j) => { const L = t.prey[huntPick(t.prey.map(p => p[0]), seeded(k + 'bl' + j)) - 1][1]; return L[Math.floor(seeded(k + 'bg' + j) * L.length)]; })) }; };
const huntEntry = (id, day) => sameDay(day, rpDay) ? state[id] : typeof HISTORY !== 'undefined' ? HISTORY[id]?.[keyOf(day)] : null;
const huntIsId = x => typeof x === 'string' && /^[a-z]+$/.test(x);
// Tirage du jour (sans ce qui est figé sur la fiche) : wait = le groupe n'est pas encore indiqué ; none = aucun chasseur classé.
const huntLive = (id, label, day, mode) => { const iso = isoDay(day), bk = 'h2:' + iso + ':' + id + ':' + mode;
  if (mode === 'solo') { const rank = huntRankOf(id); if (!rank) return { none: true, catches: [] };
    return { ...huntDraw(rank, bk, false, huntRareOk(id, iso)), rank: rank.id, lead: id, bird: huntBirdDraw(id, bk) }; }
  const crew = [...new Set([id, ...huntWith(id, label, day)])].filter(huntIsId).sort();
  if (crew.length < 2 && !huntWith(id, label, day).length && !huntEntry(id, day)?.battue) return { wait: true, catches: [] };   // personne d'indiqué (un PNJ compte)
  const bird = huntBirdDraw(id, bk);
  // Un membre du groupe a déjà validé sa fiche avec le même groupe : même tableau de chasse.
  for (const x of crew) { const f = x !== id && huntEntry(x, day)?.done ? huntEntry(x, day).huntRes?.[label] : null;
    if (f && !f.wait && !f.none && (f.crew || []).join() === crew.join()) return { catches: f.catches || [], rare: !!f.rare, rank: f.rank, lead: f.lead, crew, bird }; }
  const ranked = crew.map(x => [x, huntRankOf(x)]).filter(([, r]) => r); if (!ranked.length) return { none: true, crew, catches: [], bird };
  const [lead, rank] = ranked.sort((a, b) => HUNT_RANKS.indexOf(b[1]) - HUNT_RANKS.indexOf(a[1]) || a[0].localeCompare(b[0]))[0];
  return { ...huntDraw(rank, 'h2:' + iso + ':' + crew.join(',') + ':group', true, huntRareOk(lead, iso)), rank: rank.id, lead, crew, bird }; };
// Ancienne table (journées avant HUNT_START).
const huntLegacy = (id, label, day, mode) => { const h = HUNTS[id], k = keyOf(day) + ':' + id + ':' + label;
  if (seeded(k + 'ok') >= h.odds[mode]) return { catches: [] };
  const wOf = g => mode === 'solo' ? (g.group ? 0 : g.soloWeight ?? g.weight) : g.weight;
  const pool = h.game.filter(g => wOf(g) > 0), total = pool.reduce((a, g) => a + wOf(g), 0);
  const n = 1 + Math.floor(seeded(k + 'n') * h.max[mode]);
  const expert = mode === 'group' && [id, ...huntWith(id, label, day)].some(x => EXPERT_HUNTERS.includes(x));
  const draw = (i, from, t, salt) => { let r = seeded(k + salt + i) * t; return from.find(g => (r -= wOf(g)) < 0) || from.at(-1); };
  const catches = Array.from({ length: n }, (_, i) => { const g = draw(i, pool, total, 'g');
    if (mode !== 'group' || !g.keep || seeded(k + 'keep' + i) < (expert ? g.keep.expert : g.keep.base)) return g;
    const rest = pool.filter(x => x !== g); return draw(i, rest, rest.reduce((a, x) => a + wOf(x), 0), 're'); });
  return { catches: huntTally(catches.map(g => g.name)), legacy: true }; };
// Prise choisie à la main (ancien système, journées avant HUNT_START) : huntSet[activité] = [{ name, qty }].
const huntManual = (id, label, day) => huntEntry(id, day)?.huntSet?.[label];
const huntGame = (id, label) => HUNTS[id]?.acts[label] ? HUNT_ALL : [];
const huntFor = (id, label, day = rpDay) => {
  const h = HUNTS[id], mode = h?.acts[label]; if (!mode) return null;
  // Personnage qui s'est joint à la chasse d'un autre (« J'y participe aussi ») : pas de tirage, la prise est sur la fiche d'origine.
  const je = huntEntry(id, day); if (je?.joinedOf?.[label]) return null;
  const fz = je?.done ? je.huntRes?.[label] : null;
  const r = fz ? { ...fz } : isoDay(day) < HUNT_START ? huntLegacy(id, label, day, mode) : huntLive(id, label, day, mode);
  const man = isoDay(day) < HUNT_START ? huntManual(id, label, day) : null;   // prise à la main : seulement avant les rangs
  if (Array.isArray(man)) return { ...r, mode, manual: true, wait: false, none: false, rare: false, catches: man.map(x => ({ name: x.name, qty: Math.max(1, +x.qty || 1) })) };
  return { ...r, mode };
};
// À la validation de la fiche : le tirage du jour est figé (il ne bouge plus si les rangs ou les groupes changent ensuite).
const huntFreeze = id => { const s = state[id], out = {};
  [...s.checked].forEach(l => { const mode = HUNTS[id]?.acts[l]; if (!mode || s.joinedOf?.[l] || isoDay(rpDay) < HUNT_START) return; out[l] = huntLive(id, l, rpDay, mode); });
  if (Object.keys(out).length) s.huntRes = JSON.parse(JSON.stringify(out)); else delete s.huntRes; };
const huntCatchTxt = L => L.map(c => (c.qty > 1 ? c.qty + ' × ' : '') + c.name).join(', ');
const huntBirdTxt = b => !b ? '' : `${b.name} : ${b.catches.length ? huntCatchTxt(b.catches) : 'rien'}`;
const huntText = h => !h ? '' : h.wait ? 'tirage une fois le groupe indiqué' : h.none ? 'aucun chasseur classé' : (h.catches.length ? huntCatchTxt(h.catches) : 'bredouille') + (h.bird ? ' ; ' + huntBirdTxt(h.bird) : '');
// ==== Fin du code commun de la chasse ====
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
// ---------- Chasses de groupe de la semaine : inscriptions (shared/battues = { 'AAAA-MM-JJ:créneau': { perso: { p, at } } }) ----------
// « Chasse en groupe » ne se coche plus à la main : s'inscrire ajoute l'action sur la fiche du jour de la chasse (au bon moment de la
// journée, avec les autres inscrits) ; se désinscrire est possible jusqu'au début de la chasse. Les prises suivent le chasseur
// au rang le plus élevé du groupe (tirage commun, code de la chasse). Les personnages recopiés s'inscrivent aussi depuis Journée RP.
// Nouvelles : nouvel inscrit (aux autres joueurs inscrits) ici ; chasses de la semaine (dimanche) et rappel du jour : service du VPS.
let BATTUES = {};
const battueWho = hid => Object.keys(BATTUES[hid] || {}).filter(isChar).sort();
const battueLead = who => who.map(x => [x, huntRankOf(x)]).filter(([, r]) => r).sort((a, b) => HUNT_RANKS.indexOf(b[1]) - HUNT_RANKS.indexOf(a[1]) || a[0].localeCompare(b[0]))[0] || null;
const battueOpen = b => Date.now() < battueStart(b);
const battueLock = (id, label) => label === BATTUE_ACT && isoDay(rpDay) >= BATTUE_START && !!HUNTS[id]?.acts[BATTUE_ACT];
const battueMine = () => C.filter(c => c.player === me && c.groups.includes('Khurdans') && HUNTS[c.id]?.acts[BATTUE_ACT]);
const battueOpenAdd = new Set();   // listes « Inscrire mes personnages » dépliées (gardées au rafraîchissement)
const battueWhen = b => `${battueDayTxt(b.iso).replace(/^./, x => x.toUpperCase())} · ${b.label}`;
// Fiche du jour de la chasse : l'action suit les inscriptions (tant que la fiche n'est pas validée).
const battueApply = () => {
  const iso = isoDay(rpDay), b = battueWeek(battueMonday(iso)).find(x => x.iso === iso);
  let changed = false;
  C.filter(c => canEdit(c.id) && HUNTS[c.id]?.acts[BATTUE_ACT]).forEach(c => { const s = state[c.id]; if (!s || s.done) return;
    const who = b ? battueWho(b.hid) : [];
    if (b && who.includes(c.id)) {
      const others = who.filter(x => x !== c.id), before = JSON.stringify([s.checked.has(BATTUE_ACT), s.slots[BATTUE_ACT], s.withActs?.[BATTUE_ACT], s.battue]);
      s.checked.add(BATTUE_ACT); s.slots[BATTUE_ACT] = [b.slot]; (s.withActs ||= {})[BATTUE_ACT] = others; s.battue = b.hid;
      if (JSON.stringify([true, s.slots[BATTUE_ACT], s.withActs[BATTUE_ACT], s.battue]) !== before) changed = true;
    } else if (s.battue) {
      s.checked.delete(BATTUE_ACT); delete s.slots[BATTUE_ACT]; if (s.withActs) delete s.withActs[BATTUE_ACT]; delete s.battue; changed = true;
    } });
  if (changed) window.RP_SYNC?.save?.();
  return changed;
};
// Prises de la chasse, une fois les inscriptions closes : même tirage que sur les fiches des inscrits (huntLive), calculé depuis les
// inscriptions, car la fiche d'un autre joueur ne les suit qu'à son passage. Une fiche déjà validée avec ce groupe fait foi.
const battueCatch = b => { const crew = battueWho(b.hid); if (!crew.length || battueOpen(b)) return null;
  const day = new Date(b.iso + 'T12:00:00'), fz = x => { const e = huntEntry(x, day); return e?.done ? e.huntRes?.[BATTUE_ACT] : null; };
  const same = crew.map(fz).find(f => f && !f.wait && !f.none && (f.crew || []).join() === crew.join()), lead = battueLead(crew);
  const res = same || (lead ? huntDraw(lead[1], 'h2:' + b.iso + ':' + crew.join(',') + ':group', true, huntRareOk(lead[0], b.iso)) : { none: true, catches: [] });
  const birds = crew.map(x => [x, fz(x)?.bird || huntBirdDraw(x, 'h2:' + b.iso + ':' + x + ':' + HUNTS[x]?.acts[BATTUE_ACT])]).filter(([, o]) => o);
  return { none: !!res.none, rare: !!res.rare, catches: res.catches || [], birds }; };
const battueCatchHtml = b => { const r = battueCatch(b); if (!r) return '';
  const won = r.birds.filter(([, o]) => o.catches.length);
  return `<p class="hunt${r.catches.length ? '' : ' empty'}">${icon('target')}<span>${r.none ? 'Aucun chasseur classé dans le groupe : pas de tirage' : r.catches.length ? 'Prises : ' + esc(huntCatchTxt(r.catches)) + (r.rare ? ' <small class="hunt-rare">prise rare</small>' : '') : 'Le groupe est rentré bredouille'}</span></p>
    ${r.birds.length ? `<p class="hunt bird${won.length ? '' : ' empty'}">${icon('feather')}<span>${won.length ? 'Oiseaux : ' + won.map(([x, o]) => `${esc(huntCatchTxt(o.catches))} <small class="hunt-rank">(${esc(o.name)}, ${esc(nameOf(x))})</small>`).join(' ; ') : 'Oiseaux : rien cette fois'}</span></p>` : ''}`; };
const battueRefresh = () => { const y = window.scrollY, h = fullH();
  if (current === 'battues') renderBattues(); else if (current === 'home') renderHome(); else if (isChar(current)) renderChar(current); else return;
  holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
const battueToggle = (hid, cid, on) => {
  const b = battueOf(hid), c = C.find(x => x.id === cid); if (!b || !c || c.player !== me || !battueOpen(b)) return;
  const before = battueWho(hid);
  BATTUES = { ...BATTUES, [hid]: { ...(BATTUES[hid] || {}) } };
  if (on) BATTUES[hid][cid] = { p: me, at: Date.now() }; else delete BATTUES[hid][cid];
  window.RP_SYNC?.battue?.(hid, cid, on ? BATTUES[hid][cid] : null);
  if (on) [...new Set(before.map(x => C.find(k => k.id === x)?.player).filter(p => p && p !== me))].forEach(p =>
    window.RP_SYNC?.newsOnce?.(`battue:${hid}:${cid}:${p}`, { to: p, text: `${c.name} rejoint la chasse de groupe de ${battueDayTxt(b.iso)} (${b.label.toLowerCase()}, ${b.h} h).`, charId: cid }));
  battueApply(); battueRefresh();
};
// Onglet resté ouvert à l'heure de la chasse : les inscriptions se ferment et les prises s'affichent sans recharger.
setInterval(() => { if (current === 'battues' && battuesFrom(isoDay(rpDay)).some(b => !battueOpen(b) && !document.querySelector(`.battue[data-closed="${b.hid}"]`))) battueRefresh(); }, 30e3);
const battuesHomeHtml = () => {
  // Les chasses passées restent affichées, avec leurs prises, jusqu'à la fin de la semaine (dimanche, 5 h du matin suivant).
  const iso = isoDay(rpDay), L = [...battueWeek(battueMonday(iso)).filter(b => b.iso < iso), ...battuesFrom(iso)]; if (!L.length) return '';
  const mine = battueMine();
  return `<section class="battues">
    <p class="reserved">Trois chasses par semaine. Inscriptions jusqu'au début de la chasse ; les prises suivent le chasseur au rang le plus élevé.</p>
    <ul class="battue-list">${L.map(b => { const who = battueWho(b.hid), open = battueOpen(b), lead = battueLead(who), today = b.iso === isoDay(rpDay);
      return `<li class="battue${today ? ' today' : ''}"${open ? '' : ` data-closed="${b.hid}"`}><p class="battue-head"><b>${today ? `Aujourd'hui · ${b.label}` : esc(battueWhen(b))}</b><small>${b.h} h${open ? '' : b.iso < iso ? ' · terminée' : ' · inscriptions closes'}</small></p>
        <p class="battue-who">${who.length ? esc(who.map(nameOf).join(', ')) : 'Personne pour l\'instant'}${lead ? ` <small>· menée par ${esc(nameOf(lead[0]))} (${esc(huntRankName(lead[1], isFem(lead[0])))})</small>` : ''}</p>
        ${battueCatchHtml(b)}
        ${mine.length && open ? (n => `<details class="battue-add" data-battue-fold="${b.hid}"${battueOpenAdd.has(b.hid) ? ' open' : ''}><summary>Inscrire mes personnages${n ? ` <small>(${n} inscrit${n > 1 ? 's' : ''})</small>` : ''}</summary>
          <div class="battue-me" role="group" aria-label="Inscrire mes personnages">${mine.map(c => { const on = who.includes(c.id);
          return `<button type="button" data-battue="${b.hid}" data-battue-char="${c.id}" aria-pressed="${on}">${on ? '✓' : '+'} ${esc(c.name)}</button>`; }).join('')}</div></details>`)(mine.filter(c => who.includes(c.id)).length) : ''}</li>`; }).join('')}</ul></section>`;
};
function renderBattues() {
  root.className = 't-khurdan';
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="home">‹ Accueil</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Chasses de groupe</h1></header>
    ${battuesHomeHtml() || '<section class="battues"><p class="reserved">Aucune chasse de groupe à venir cette semaine. Celles de la semaine suivante sont annoncées le dimanche.</p></section>'}`;
}
document.addEventListener('toggle', e => { const d = e.target; if (!d?.dataset?.battueFold) return; d.open ? battueOpenAdd.add(d.dataset.battueFold) : battueOpenAdd.delete(d.dataset.battueFold); }, true);
document.addEventListener('click', e => { const b = e.target.closest?.('[data-battue]'); if (!b) return;
  battueToggle(b.dataset.battue, b.dataset.battueChar, b.getAttribute('aria-pressed') !== 'true'); });
// ---------- Maître de chasse (onglet de la fiche de Shiruun) : rangs, oiseaux, prises du mois, conditions du rang suivant ----------
// shared/chasse = { ranks: { perso: { rank, since } }, birds: { perso: { name, traits, size } }, adj: { perso: { condition: nombre } } }
// (tant qu'il n'existe pas : rangs et oiseaux de départ). shared/chasse-AAAA-MM = { perso: { jour: { o (sorties), e (bredouilles),
// c (prises), s (prises en solo), b (prises de l'oiseau), r (prise rare) } } } : registre tenu à jour par l'appli depuis les fiches
// validées (même résultat sur tous les appareils, donc sans risque de doublon). Seule la joueuse de Shiruun modifie et fait passer les rangs.
const HUNT_MASTER = 'shiruun';
let CHASSE = null;          // rempli par sync.js
const LEDGER = {};          // 'AAAA-MM' → registre du mois (null tant que pas lu)
let ledgerVer = 0, rareCache = null;
const isHuntMaster = () => playerOf(HUNT_MASTER) === me;
const huntRareDates = () => { if (rareCache?.v === ledgerVer) return rareCache.d; const d = {};
  Object.entries(LEDGER).forEach(([ym, m]) => Object.entries(m || {}).forEach(([id, days]) => Object.entries(days || {}).forEach(([dd, x]) => {
    if (!x?.r) return; const iso = `${ym}-${String(dd).padStart(2, '0')}`; if (!d[id] || iso > d[id]) d[id] = iso; })));
  rareCache = { v: ledgerVer, d }; return d; };
const huntInfo = () => ({ ranks: CHASSE?.ranks || HUNT_DEFAULT.ranks, birds: CHASSE?.birds || HUNT_DEFAULT.birds, rare: huntRareDates() });
const huntFemOf = id => C.find(c => c.id === id)?.gender === 'f';
const huntNameOf = id => isChar(id) ? nameOf(id) : id;
const huntSince = id => { const r = huntInfo().ranks?.[id]; return (typeof r === 'object' && r?.since) || HUNT_START; };
// Conditions pour obtenir chaque rang : [clé, texte, objectif, compteur automatique (registre) ou rien (à la main)], et avantages.
const HUNT_COND = {
  independant: { conds: [['age', 'Avoir 18 ans', 1], ['seul', 'Être capable de chasser seul et de se défendre seul (usage d\'une arme)', 1],
    ['petit', 'Avoir chassé 20 petits gibiers avec son Mentor en témoin', 20, 'petit'], ['rite', 'Rite de Berkoutchi passé, demandé par le·la Mentor au Maître de chasse et à la Dresseuse (capturer son futur oiseau, de petite taille uniquement)', 1]],
    perks: ['Obtention de son premier oiseau', 'Obtention du titre et du rôle officiel de Berkoutchi', 'Capacité à chasser seul sans avoir besoin d\'un·e Mentor'] },
  initie: { conds: [['petit', 'Avoir chassé 50 petits gibiers', 50, 'petit'], ['bird', 'Son oiseau doit avoir chassé 20 proies', 20, 'bird'], ['grand1', 'Avoir chassé son premier grand gibier', 1, 'grand']],
    perks: ['Chasser du grand gibier seul·e', 'Obtention d\'une ceinture de chasse avec sacoches et couteau de chasse'] },
  confirme: { conds: [['total', 'Avoir chassé 100 gibiers en tout', 100, 'total'], ['grand', 'Dont 10 grands gibiers (minimum)', 10, 'grand'], ['baras', 'Avoir chassé son premier Baras devant le Maître de chasse', 1]],
    perks: ['Pouvoir s\'inscrire aux événements de chasse de gibier commun', 'Possibilité de capturer un oiseau de taille moyenne'] },
  avance: { conds: [['grandSolo', 'Avoir chassé 50 grands gibiers (sans aide)', 50, 'grandSolo'], ['events', 'Avoir participé à 10 événements de chasse', 10], ['mammouth', 'Avoir participé à un événement de chasse pour un mammouth', 1]],
    perks: ['Pouvoir s\'inscrire aux événements de chasse de gibier commun'] },
  mentor: { conds: [['grandSolo', 'Avoir chassé 100 grands gibiers (sans aide)', 100, 'grandSolo'], ['exc', 'Avoir participé à 10 chasses de gibier exceptionnel', 10]],
    perks: ['Pouvoir former les futur·e·s chasseur·euse·s', 'Obtention d\'une selle de chasseur·euse émérite'] },
  specialiste: { conds: [['week1', 'Chasser au moins une fois par semaine', 1], ['forme', 'Avoir formé un·e futur·e chasseur·euse jusqu\'à son Rite de Berkoutchi', 1]],
    perks: ['Possibilité de capturer un grand oiseau', 'Organiser des chasses de groupe sur du gibier exceptionnel'] },
  expert: { conds: [['total', 'Avoir chassé au moins 300 gibiers (tout type confondu)', 300, 'total'], ['week2', 'Chasser au moins deux fois par semaine', 1],
    ['events', 'Avoir participé à 50 événements de chasse', 50], ['exc', 'Dont 10 de gibiers exceptionnels', 10]],
    perks: ['Pouvoir chasser des gibiers exceptionnels seul·e'] },
  elite: { conds: [['week4', 'Chasser au moins quatre fois par semaine', 1], ['vivre', 'Vivre de la chasse', 1], ['ans', 'Chasser depuis plus de 5 ans', 1],
    ['excMaitre', 'Avoir chassé un gibier exceptionnel devant le Maître de chasse (choisi par celui-ci)', 1]],
    perks: ['Obtention du titre Élite', 'Possibilité d\'aménager sa yourte dans le quartier des Honneurs'] },
  maitre: { conds: [], perks: ['Rang unique, avec les caractéristiques de Chasseur·euse d\'élite', 'Attribue les rangs et valide les passages au rang supérieur'] },
};
const huntNext = id => { const r = huntRankOf(id); const n = HUNT_RANKS[r ? HUNT_RANKS.indexOf(r) + 1 : 0]; return n && !n.unique ? n : null; };
// Registre : résumé des chasses d'une fiche validée (null : rien à noter).
const huntSum = (id, day) => { const e = huntEntry(id, day); if (!e?.done || isoDay(day) < HUNT_START) return null;
  const set = e.checked instanceof Set ? e.checked : new Set(Array.isArray(e.checked) ? e.checked : e.checked?.$set || []);
  const o = { o: 0, e: 0, c: {}, s: {}, b: {} }, add = (m, L) => L.forEach(x => { m[x.name] = (m[x.name] || 0) + x.qty; });
  [...set].forEach(l => { const h = huntFor(id, l, day); if (!h || h.wait || h.none) return;
    o.o++; if (!h.catches.length) o.e++; add(o.c, h.catches); if (h.mode === 'solo') add(o.s, h.catches); if (h.bird) add(o.b, h.bird.catches); if (h.rare) o.r = 1; });
  if (!o.o) return null; ['c', 's', 'b'].forEach(k => { if (!Object.keys(o[k]).length) delete o[k]; }); return o; };
// Firestore rend les cases dans l'ordre alphabétique : on compare sans tenir compte de l'ordre.
const sortedJ = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);
let ledgerTimer = 0;
const huntLedgerSync = () => { clearTimeout(ledgerTimer); ledgerTimer = setTimeout(() => {
  if (!window.RP_SYNC?.huntLedger) return;
  const days = [rpDay, ...Object.keys(typeof HISTORY === 'undefined' ? {} : Object.assign({}, ...Object.values(HISTORY))).map(histDate)];
  const seen = new Set();
  days.forEach(d => { const iso = isoDay(d); if (iso < HUNT_START || seen.has(iso)) return; seen.add(iso);
    const ym = iso.slice(0, 7), dd = String(d.getDate()); if (!LEDGER[ym]) return;   // registre du mois pas encore lu
    C.forEach(c => { if (!HUNTS[c.id] || !huntEntry(c.id, d)) return;   // journée non chargée ici : on n'y touche pas
      const sum = huntSum(c.id, d), cur = LEDGER[ym][c.id]?.[dd] || null;
      if (sortedJ(sum) === sortedJ(cur)) return;
      ((LEDGER[ym][c.id] ||= {}))[dd] = sum; if (!sum) delete LEDGER[ym][c.id][dd]; ledgerVer++;
      RP_SYNC.huntLedger(ym, c.id, dd, sum); }); });
}, 1500); };
// Compteurs depuis le dernier passage de rang (registre) + ajustements à la main du Maître de chasse.
const huntCounts = (id, from, to = '9999') => { const n = { petit: 0, grand: 0, grandSolo: 0, total: 0, bird: 0, exc: 0, o: 0, e: 0 }, byName = {}, bird = {};
  Object.entries(LEDGER).forEach(([ym, m]) => Object.entries(m?.[id] || {}).forEach(([dd, x]) => { const iso = `${ym}-${String(dd).padStart(2, '0')}`; if (iso < from || iso > to || !x) return;
    n.o += x.o || 0; n.e += x.e || 0;
    Object.entries(x.c || {}).forEach(([k, q]) => { n.total += q; byName[k] = (byName[k] || 0) + q; const t = huntCat(k); if (t === 'petit') n.petit += q; else { n.grand += q; if (t === 'exc') n.exc += q; } });
    Object.entries(x.s || {}).forEach(([k, q]) => { if (huntCat(k) !== 'petit') n.grandSolo += q; });
    Object.entries(x.b || {}).forEach(([k, q]) => { n.bird += q; bird[k] = (bird[k] || 0) + q; }); }));
  return { n, byName, bird }; };
const huntCondVal = (id, cond, counts) => { const adj = +(CHASSE?.adj?.[id]?.[cond[0]]) || 0; return Math.max(0, (cond[3] ? counts.n[cond[3]] : 0) + adj); };
// Écriture : la première crée le document avec les rangs et oiseaux de départ.
const huntMerge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v === null) delete a[k]; else if (v && typeof v === 'object' && !Array.isArray(v)) huntMerge(a[k] && typeof a[k] === 'object' ? a[k] : (a[k] = {}), v); else a[k] = v; } return a; };
const huntDefaultsDoc = () => ({ ranks: Object.fromEntries(Object.entries(HUNT_DEFAULT.ranks).map(([k, r]) => [k, { rank: r, since: HUNT_START }])), birds: JSON.parse(JSON.stringify(HUNT_DEFAULT.birds)), adj: {} });
const huntSave = f => { if (!CHASSE) { CHASSE = huntDefaultsDoc(); f = huntMerge(huntDefaultsDoc(), f); } huntMerge(CHASSE, JSON.parse(JSON.stringify(f))); window.RP_SYNC?.huntSet?.(f); };
const masterView = { ym: null, open: new Set(), promote: null, add: '' };
const huntMonths = () => Object.keys(LEDGER).filter(k => LEDGER[k]).sort();
const ymLabel = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); };
const huntHunters = () => C.filter(c => HUNTS[c.id] && (huntRankOf(c.id) || huntBirdOf(c.id) || Object.values(LEDGER).some(m => m?.[c.id])))
  .sort((a, b) => HUNT_RANKS.indexOf(huntRankOf(b.id)) - HUNT_RANKS.indexOf(huntRankOf(a.id)) || a.name.localeCompare(b.name, 'fr'));
const gaugeHtml = (id, cond, counts, edit) => { const v = huntCondVal(id, cond, counts), t = cond[2], done = v >= t, check = t === 1 && !cond[3];
  return `<li class="gauge${done ? ' ok' : ''}"><div class="gauge-top"><span>${esc(cond[1])}</span><b>${check ? (done ? '✓ Fait' : 'À faire') : `${Math.min(v, t)} / ${t}`}</b></div>
    ${check ? '' : `<div class="proj-bar gauge-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${Math.min(v, t)}"><i style="width:${Math.min(100, v / t * 100)}%"></i></div>`}
    ${edit ? `<span class="gauge-edit">${check ? `<button type="button" class="link small" data-g-set="${id}:${cond[0]}:${done ? 0 : 1}">${done ? 'Annuler' : 'Marquer comme fait'}</button>`
      : `<button type="button" class="link small ico-btn" data-g-add="${id}:${cond[0]}:-1" aria-label="Moins un">${icon('minus')}</button><button type="button" class="link small ico-btn" data-g-add="${id}:${cond[0]}:1" aria-label="Plus un">${icon('plus')}</button>${t >= 20 ? `<button type="button" class="link small" data-g-add="${id}:${cond[0]}:10">+10</button>` : ''}`}
      ${cond[3] ? '<small>compté depuis les fiches</small>' : ''}</span>` : ''}</li>`; };
const hunterHtml = (c, ym, edit) => { const id = c.id, rank = huntRankOf(id), next = huntNext(id), fem = c.gender === 'f', bird = huntBirdOf(id);
  const since = huntSince(id), all = huntCounts(id, since), month = huntCounts(id, ym + '-01', ym + '-31'), cond = next ? HUNT_COND[next.id] : null;
  const met = cond ? cond.conds.every(k => huntCondVal(id, k, all) >= k[2]) : false;
  return `<details class="hunter" data-hunter="${id}"${masterView.open.has(id) ? ' open' : ''}><summary><b>${esc(c.name)}</b><span class="hunter-rank">${rank ? esc(huntRankName(rank, fem)) : 'Sans rang'}</span>
      ${bird ? `<small>${icon('feather')}${esc(bird.name)}</small>` : ''}${month.n.o ? `<small class="hunter-month">${month.n.total} prise${month.n.total > 1 ? 's' : ''} ce mois</small>` : ''}</summary>
    <div class="hunter-in">
      <div class="hunter-row"><span>Rang</span>${edit && !rank?.unique ? `<select data-h-rank="${id}"><option value="">Sans rang (pas de chasse)</option>${HUNT_RANKS.filter(r => !r.unique).map(r => `<option value="${r.id}" ${rank === r ? 'selected' : ''}>${esc(huntRankName(r, fem))}</option>`).join('')}</select>`
        : `<b>${rank ? esc(huntRankName(rank, fem)) : 'Sans rang'}</b>`}${rank && !rank.unique ? `<small>depuis le ${fmtIso(since)}</small>` : ''}</div>
      <div class="hunter-row"><span>Oiseau</span>${edit ? `<input type="text" data-h-bird="${id}" data-k="name" maxlength="40" value="${esc(bird?.name || '')}" placeholder="Aucun oiseau" aria-label="Oiseau">
          <input type="text" data-h-bird="${id}" data-k="traits" maxlength="60" value="${esc(bird?.traits || '')}" placeholder="Caractère" aria-label="Caractère"><select data-h-bird="${id}" data-k="size" aria-label="Taille">${Object.entries(BIRD_SIZES).map(([k, v]) => `<option value="${k}" ${bird?.size === k ? 'selected' : ''}>${v}</option>`).join('')}</select>`
        : bird ? `<b>${esc(bird.name)}</b><small>${esc(bird.traits || '')}${bird.traits ? ' · ' : ''}${BIRD_SIZES[bird.size] || ''}</small>` : '<small>Aucun oiseau</small>'}</div>
      <div class="hunter-row hunter-catch"><span>${esc(ymLabel(ym))}</span><small>${month.n.o ? `${month.n.o} sortie${month.n.o > 1 ? 's' : ''}, ${month.n.e} bredouille${month.n.e > 1 ? 's' : ''} · ${Object.entries(month.byName).sort((a, b) => b[1] - a[1]).map(([k, q]) => `${q} × ${esc(k)}`).join(', ') || 'aucune prise'}${Object.keys(month.bird).length ? ` · oiseau : ${Object.entries(month.bird).sort((a, b) => b[1] - a[1]).map(([k, q]) => `${q} × ${esc(k)}`).join(', ')}` : ''}` : 'Aucune chasse notée ce mois-ci.'}</small></div>
      ${rank ? `<p class="hunter-perks"><span>Avantages du rang</span>${HUNT_COND[rank.id].perks.map(esc).join(' · ')}</p>` : ''}
      ${next ? `<h4>Vers le rang ${esc(huntRankName(next, fem))}</h4><ul class="gauges">${cond.conds.map(k => gaugeHtml(id, k, all, edit)).join('')}</ul>
        ${edit ? masterView.promote === id ? `<p class="proj-confirm"><span>${met ? '' : 'Toutes les conditions ne sont pas remplies. '}${esc(c.name)} devient ${esc(huntRankName(next, fem))} ?</span><button type="button" class="btn" data-h-up-ok="${id}">Valider</button><button type="button" class="link small" data-h-up-no>Annuler</button></p>`
          : `<button type="button" class="join-btn${met ? ' ready' : ''}" data-h-up="${id}">${icon('star')}Valider le passage au rang ${esc(huntRankName(next, fem))}</button>` : met ? '<p class="reserved">Toutes les conditions sont remplies : au Maître de chasse de valider.</p>' : ''}`
        : `<p class="reserved">${rank?.unique ? 'Rang unique.' : 'Rang le plus haut atteint.'}</p>`}
    </div></details>`; };
function renderMaster() {
  root.className = 't-khurdan';
  const months = huntMonths(), cur = isoDay(rpDay).slice(0, 7), ym = months.includes(masterView.ym) ? masterView.ym : months.includes(cur) ? cur : months.at(-1) || cur;
  const edit = isHuntMaster(), H = huntHunters(), rows = H.map(c => [c, huntCounts(c.id, ym + '-01', ym + '-31')]).filter(([, x]) => x.n.o);
  const tot = {}; rows.forEach(([, x]) => Object.entries(x.byName).forEach(([k, q]) => { tot[k] = (tot[k] || 0) + q; }));
  const others = C.filter(c => HUNTS[c.id] && !H.includes(c)), i = months.indexOf(ym);
  document.getElementById('view').innerHTML = `
    <p class="ev-back"><button type="button" class="link" data-go="${HUNT_MASTER}">‹ Fiche de ${esc(nameOf(HUNT_MASTER))}</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Le Maître de chasse</h1></header>
    <section class="logi master">
      <h2>${icon('target')}Prises du mois</h2>
      <div class="master-nav"><button type="button" class="link ico-btn" data-h-ym="${months[i - 1] || ''}" ${i > 0 ? '' : 'disabled'} aria-label="Mois précédent">‹</button><b>${esc(ymLabel(ym))}</b><button type="button" class="link ico-btn" data-h-ym="${months[i + 1] || ''}" ${i >= 0 && i < months.length - 1 ? '' : 'disabled'} aria-label="Mois suivant">›</button></div>
      ${rows.length ? `<div class="table-wrap"><table class="duel master-table"><thead><tr><th>Chasseur</th><th>Sorties</th><th>Bredouille</th><th>Prises</th><th>Oiseau</th></tr></thead>
        <tbody>${rows.map(([c, x]) => `<tr><th>${esc(c.name)}</th><td>${x.n.o}</td><td>${x.n.e}</td><td>${x.n.total}</td><td>${x.n.bird}</td></tr>`).join('')}</tbody></table></div>
        <p class="master-tot">${Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, q]) => `<span>${q} × ${esc(k)}</span>`).join('')}</p>`
        : '<p class="reserved">Aucune chasse notée sur une fiche validée ce mois-ci.</p>'}
      <h2>${icon('users')}Les chasseurs</h2>
      <div class="hunters">${H.map(c => hunterHtml(c, ym, edit)).join('')}</div>
      ${edit && others.length ? `<div class="pot-add"><select id="h-add" aria-label="Personnage"><option value="">Donner un rang à…</option>${others.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
        <button type="button" class="btn" id="h-add-ok">Ajouter</button></div>` : ''}
      <p class="reserved">${edit ? 'Toi seule modifies les rangs, les oiseaux et les jauges, et valides le passage au rang supérieur.' : `Seule la joueuse de ${esc(nameOf(HUNT_MASTER))} modifie ces informations.`}
        Les prises sont comptées depuis les fiches validées ; les jauges repartent de zéro à chaque nouveau rang.</p>
    </section>`;
}
const masterRefresh = () => { if (current !== 'chasse') return; const y = window.scrollY, h = fullH(); renderMaster(); holdHeight(h); window.scrollTo({ top: y }); holdPlace(null, y); };
document.addEventListener('toggle', e => { const d = e.target; if (!d.dataset?.hunter) return; d.open ? masterView.open.add(d.dataset.hunter) : masterView.open.delete(d.dataset.hunter); }, true);
document.addEventListener('change', e => { const t = e.target; if (current !== 'chasse' || !isHuntMaster()) return;
  if (t.matches('[data-h-rank]')) { const id = t.dataset.hRank; huntSave({ ranks: { [id]: t.value ? { rank: t.value, since: isoDay(rpDay) } : null }, adj: { [id]: null } }); return masterRefresh(); }
  if (t.matches('[data-h-bird]')) { const id = t.dataset.hBird, k = t.dataset.k, v = t.value.trim();
    if (k === 'name' && !v) huntSave({ birds: { [id]: false } }); else huntSave({ birds: { [id]: { ...(huntBirdOf(id) || { size: 'petit' }), [k]: v } } }); return masterRefresh(); } });
document.addEventListener('click', e => { if (current !== 'chasse') return; const q = s => e.target.closest(s); let b;
  if ((b = q('[data-h-ym]')) && b.dataset.hYm) { masterView.ym = b.dataset.hYm; return masterRefresh(); }
  if (!isHuntMaster()) return;
  if ((b = q('[data-g-add]'))) { const [id, k, d] = b.dataset.gAdd.split(':'); huntSave({ adj: { [id]: { [k]: (+(CHASSE?.adj?.[id]?.[k]) || 0) + +d } } }); return masterRefresh(); }
  if ((b = q('[data-g-set]'))) { const [id, k, v] = b.dataset.gSet.split(':'); huntSave({ adj: { [id]: { [k]: +v } } }); return masterRefresh(); }
  if ((b = q('[data-h-up]'))) { masterView.promote = b.dataset.hUp; return masterRefresh(); }
  if (q('[data-h-up-no]')) { masterView.promote = null; return masterRefresh(); }
  if ((b = q('[data-h-up-ok]'))) { const id = b.dataset.hUpOk, next = huntNext(id); masterView.promote = null; if (!next) return masterRefresh();
    huntSave({ ranks: { [id]: { rank: next.id, since: isoDay(rpDay) } }, adj: { [id]: null } });
    const to = playerOf(id), n = { to, text: `${nameOf(id)} devient ${huntRankName(next, huntFemOf(id))} ! Passage de rang validé par le Maître de chasse.`, charId: id };
    if (to && to !== me) { if (window.RP_SYNC?.newsOnce) RP_SYNC.newsOnce('rank:' + id + ':' + next.id, n); else NEWS.unshift({ ...n, key: 'rank:' + id + ':' + next.id, read: false, at: Date.now() }); }
    return masterRefresh(); }
  if (q('#h-add-ok')) { const id = document.getElementById('h-add').value; if (!id) return; huntSave({ ranks: { [id]: { rank: 'independant', since: isoDay(rpDay) } } }); masterView.open.add(id); return masterRefresh(); }
});

// Même présentation que « Nuit chaude » : cases à cocher avec une petite icône.
// « Avec qui ? » pour la nuit calme : mêmes choix que pour la nuit chaude (partenaire, amants), plus tout personnage.
const calmWithPicker = (id, scope) => {
  const cur = scope === 'next' ? calmWithOf(id) : prevEntry(id)?.calmWith || null;
  const chips = [...new Set([partnerOf(id), ...loversOf(id)].filter(Boolean))];
  const others = C.filter(x => x.id !== id && !chips.includes(x.id));
  return `<div class="place-list calm-with" role="group" aria-label="Avec qui ?">
      ${chips.map(w => `<button type="button" data-calm-with="${esc(w)}" data-calm-scope="${scope}" aria-pressed="${cur === w}">${esc(whoLabel(w))}</button>`).join('')}
      <button type="button" data-calm-with="" data-calm-scope="${scope}" aria-pressed="${!cur}">Seul·e</button>
      <select data-calm-select="${scope}" aria-label="Autre personnage"><option value="">Autre…</option>${others.map(x => `<option value="${x.id}" ${cur === x.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select>
    </div>
    ${scope === 'next' && cur && isChar(cur) ? `<p class="reserved">Cochée aussi sur la fiche ${deName(nameOf(cur))}.</p>` : ''}`;
};
// Repliées par défaut pour gagner de la place ; le titre rappelle ce qui est coché. État gardé sur l'appareil.
const NIGHT_OPEN = (() => { try { return new Set(JSON.parse(localStorage.getItem('rp-night-open') || '[]')); } catch { return new Set(); } })();
const setNightOpen = (k, on) => { on ? NIGHT_OPEN.add(k) : NIGHT_OPEN.delete(k); try { localStorage.setItem('rp-night-open', JSON.stringify([...NIGHT_OPEN])); } catch {} };
const nightChips = (id, set, attr, hotHtml = '', question = 'Comment s\'est passée la nuit ?', hotSum = '', noteHtml = '', notes = {}) => { const k = id + ':' + attr, scope = attr === 'data-prev-night' ? 'prev' : 'next';
  const on = [hotSum, ...NIGHT_STATES.filter(x => set.has(x)).map(x => x === 'Nuit calme' ? calmLabel(id, scope === 'next' ? calmWithOf(id) : prevEntry(id)?.calmWith) : physLabel(id, x))].filter(Boolean);
  return `<details class="night-more" data-night-fold="${k}" ${NIGHT_OPEN.has(k) ? 'open' : ''}>
    <summary>${icon('nuit')}<span>${question}${on.length ? ` <small>· ${esc(on.join(', '))}</small>` : ''}</span></summary>
    <div class="night-kind"><h4 class="chrono-sub">Type de nuit</h4>
      ${(([hotLabel, hotOpts = '']) => `<div class="night-kind-pick">${hotLabel}<label class="act night"><input type="checkbox" ${attr}="Nuit calme" ${set.has('Nuit calme') ? 'checked' : ''}>${icon(NIGHT_ICON['Nuit calme'])}<span>${esc(physLabel(id, 'Nuit calme'))}</span></label></div>
      ${hotOpts}${set.has('Nuit calme') ? nightNoteInput(id, scope, 'Nuit calme', notes['Nuit calme']) + calmWithPicker(id, scope) : ''}`)(hotHtml.split('<!--hot-opts-->'))}</div>
    <div class="night-extra"><h4 class="chrono-sub">Et aussi… <small>(cumulables)</small></h4>
      ${NIGHT_STATES.filter(x => x !== 'Nuit calme').map(x => `<label class="act night"><input type="checkbox" ${attr}="${esc(x)}" ${set.has(x) ? 'checked' : ''}>${icon(NIGHT_ICON[x])}<span>${esc(physLabel(id, x))}</span></label>${set.has(x) ? nightNoteInput(id, scope, x, notes[x]) : ''}${x === 'Nuit calme' && set.has(x) ? calmWithPicker(id, scope) : ''}`).join('')}</div>
    ${noteHtml}
  </details>`; };
const prevNightBlock = id => {
  const s = state[id], n = prevNight(id), e = prevEntry(id), c = C.find(x => x.id === id);
  const filled = n.hot || n.states.length || n.note || Object.values(n.notes).some(Boolean);
  const head = `<h3 class="chrono-h">Nuit précédente <small>${fmtDay(prevDay())}</small></h3>`;
  if (filled && !s.prevEdit) return `<div class="chrono-part">${head}${prevNightLine(id).replace('Nuit précédente : ', '')}
    <p class="reserved">Reprise de la nuit à venir de la veille. <button type="button" class="link small ico-btn" id="prev-edit-${id}" title="Modifier" aria-label="Modifier">${icon('pencil')}</button></p></div>`;
  const hotOwn = !!e?.night?.hot, w = e?.night?.with || '';
  const opts = [...new Set([partnerOf(id), ...loversOf(id)].filter(Boolean))];
  const hotHtml = !hasHot(id) ? '' : n.hot && !n.hot.own ? `<!--hot-opts--><p class="where">${icon('lips')}<span>Nuit chaude avec ${esc(whoLabel(n.hot.with))} <small>(indiquée sur la fiche ${deName(nameOf(n.hot.with))})</small></span></p>`
      : `<label class="act night"><input type="checkbox" id="prev-hot-${id}" ${hotOwn ? 'checked' : ''}>${icon('lips')}<span>Nuit chaude</span></label><!--hot-opts-->
      ${hotOwn ? `<label class="check-inline">avec <select id="prev-with-${id}"><option value="">—</option>${opts.map(o => `<option value="${esc(o)}" ${o === w ? 'selected' : ''}>${esc(whoLabel(o))}</option>`).join('')}</select></label>` : ''}`;
  const hotNote = n.hot ? nightNoteInput(id, 'prev', 'Nuit chaude', n.notes['Nuit chaude']) : '';
  return `<div class="chrono-part">${head}
    ${nightChips(id, new Set(n.states), 'data-prev-night', hotHtml + hotNote, 'Comment s\'est passée la nuit ?', n.hot ? 'Nuit chaude' + (n.hot.with ? ' avec ' + whoLabel(n.hot.with) : '') : '', '', n.notes)}
    ${filled ? `<button type="button" class="link small ico-btn" id="prev-done-${id}" title="Terminé" aria-label="Terminé">${icon('check')}</button>` : ''}</div>`;
};
const statesBlock = id => { const s = state[id]; s.phys ||= new Set(); s.mental ||= new Set(); s.stateNotes ||= {};
  const group = (title, list, set, attr) => `<h3 class="state-h">${icon(title === 'État physique' ? 'heartbeat' : 'brain')}${title}</h3>
    <div class="place-list" role="group" aria-label="${title}">${list.map(p => `<button type="button" ${attr}="${p}" aria-pressed="${set.has(p)}">${esc(physLabel(id, p))}</button>`).join('')}</div>
    ${list.filter(p => set.has(p)).map(p => `<input type="text" class="state-note" data-state-note="${p}" placeholder="${esc(physLabel(id, p))} : ${STATE_HINT[p] ? `à préciser (ex. : ${STATE_HINT[p]})` : 'précision (facultatif)'}" value="${esc(s.stateNotes[p] || '')}">`).join('')}`;
  return group('État physique', PHYS, s.phys, 'data-phys') + group('État mental', MENTAL, s.mental, 'data-mental'); };
const shotSection = id => { const s = state[id];
  return `<section><h2>Capture du jour</h2>
    ${shotOf(id) ? `<figure class="shot"><img src="${shotOf(id)}" alt="Capture du jour de ${esc(C.find(x => x.id === id).name)}"><figcaption><button type="button" class="link ico-btn" id="shot-off-${id}" title="Retirer la capture" aria-label="Retirer la capture">${icon('minus')}</button></figcaption></figure>`
      : `<label class="btn file-btn">${icon('camera')}Joindre une capture<input type="file" id="shot-${id}" accept="image/*" hidden></label>`}
  </section>`; };
const arcsSection = id => {
  const s = state[id], list = arcsOf(id), open = list.filter(a => !a.done), done = list.filter(a => a.done);
  const arcHtml = a => `<div class="arc ${a.done ? 'done' : ''}">
      <div class="arc-head">
        ${s.arcEdit === a.id ? `<input type="text" id="arc-title-${a.id}" value="${esc(a.title)}"><button type="button" class="btn" data-arc-save="${a.id}">OK</button>`
          : `<label class="check-inline arc-title"><input type="checkbox" data-arc-done="${a.id}" ${a.done ? 'checked' : ''}><b>${esc(a.title)}</b></label>
             <span class="arc-progress">${a.steps.filter(x => x.done).length}/${a.steps.length}</span>
             <button type="button" class="link ico-btn" data-arc-edit="${a.id}" title="Modifier" aria-label="Modifier">${icon('pencil')}</button>
             ${s.arcDel === a.id ? `<button type="button" class="link danger" data-arc-del-ok="${a.id}">Confirmer la suppression</button>` : `<button type="button" class="link ico-btn" data-arc-del="${a.id}" title="Supprimer" aria-label="Supprimer">${icon('trash')}</button>`}`}
      </div>
      <ul class="arc-steps">${a.steps.map((st, i) => `<li><label class="check-inline"><input type="checkbox" data-step="${a.id}:${i}" ${st.done ? 'checked' : ''}> ${esc(st.t)}</label>
        <button type="button" class="link small" data-step-del="${a.id}:${i}" aria-label="Retirer l'étape">×</button></li>`).join('')}</ul>
      ${a.done ? '' : `<div class="special-row"><input type="text" id="step-new-${a.id}" placeholder="Nouvelle étape"><button type="button" class="btn" data-step-add="${a.id}">+</button></div>`}
    </div>`;
  return `<section><h2>Arcs narratifs</h2>
    ${open.length ? open.map(arcHtml).join('') : '<p class="reserved">Aucun arc en cours.</p>'}
    <div class="special-row"><input type="text" id="arc-new-${id}" placeholder="Nouvel arc (ex. : Retrouver la lame de Bator)"><button type="button" class="btn" id="arc-add-${id}">Créer</button></div>
    ${done.length ? `<details class="arcs-done"><summary>Arcs terminés (${done.length})</summary>${done.map(arcHtml).join('')}</details>` : ''}
  </section>`;
};
const bindDaySections = id => {
  const s = state[id], list = arcsOf(id), find = aid => list.find(a => a.id === aid);
  document.querySelectorAll('[data-phys]').forEach(b => b.addEventListener('click', () => {
    const p = b.dataset.phys;
    if (s.phys.has(p)) { s.phys.delete(p); delete s.stateNotes[p]; }
    else { if (p === 'En forme') [...s.phys].forEach(x => { s.phys.delete(x); delete s.stateNotes[x]; }); else s.phys.delete('En forme'); s.phys.add(p); }
    renderChar(id);
  }));
  document.querySelectorAll('[data-mental]').forEach(b => b.addEventListener('click', () => {
    const p = b.dataset.mental;
    if (s.mental.has(p)) { s.mental.delete(p); delete s.stateNotes[p]; }
    else { MENTAL_EXCL.filter(g => g.includes(p)).flat().forEach(x => { s.mental.delete(x); delete s.stateNotes[x]; }); s.mental.add(p); }
    renderChar(id);
  }));
  document.querySelectorAll('[data-state-note]').forEach(i => i.addEventListener('input', () => { s.stateNotes[i.dataset.stateNote] = i.value.trim(); }));
  document.getElementById('shot-' + id)?.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    compressShot(f).then(img => { SHOTS[id] = img; window.RP_SYNC?.saveShot?.(id, img); renderChar(id); }, () => alert("Image illisible : essaie une capture en JPEG ou PNG."));
  });
  document.getElementById('shot-off-' + id)?.addEventListener('click', () => { SHOTS[id] = null; window.RP_SYNC?.saveShot?.(id, null); renderChar(id); });
  document.getElementById('arc-add-' + id)?.addEventListener('click', () => {
    const v = document.getElementById('arc-new-' + id).value.trim(); if (!v) return;
    list.push({ id:'arc-' + (arcSeq++), title:v, done:false, steps:[] }); renderChar(id);
  });
  document.querySelectorAll('[data-arc-done]').forEach(cb => cb.addEventListener('change', e => { find(cb.dataset.arcDone).done = e.target.checked; renderChar(id); }));
  document.querySelectorAll('[data-arc-edit]').forEach(b => b.addEventListener('click', () => { s.arcEdit = b.dataset.arcEdit; renderChar(id); }));
  document.querySelectorAll('[data-arc-save]').forEach(b => b.addEventListener('click', () => {
    const v = document.getElementById('arc-title-' + b.dataset.arcSave).value.trim(); if (v) find(b.dataset.arcSave).title = v;
    s.arcEdit = null; renderChar(id);
  }));
  document.querySelectorAll('[data-arc-del]').forEach(b => b.addEventListener('click', () => { s.arcDel = b.dataset.arcDel; renderChar(id); }));
  document.querySelectorAll('[data-arc-del-ok]').forEach(b => b.addEventListener('click', () => {
    list.splice(list.findIndex(a => a.id === b.dataset.arcDelOk), 1); s.arcDel = null; renderChar(id);
  }));
  document.querySelectorAll('[data-step]').forEach(cb => cb.addEventListener('change', e => {
    const [aid, i] = cb.dataset.step.split(':'); find(aid).steps[+i].done = e.target.checked; renderChar(id);
  }));
  document.querySelectorAll('[data-step-del]').forEach(b => b.addEventListener('click', () => {
    const [aid, i] = b.dataset.stepDel.split(':'); find(aid).steps.splice(+i, 1); renderChar(id);
  }));
  document.querySelectorAll('[data-step-add]').forEach(b => b.addEventListener('click', () => {
    const aid = b.dataset.stepAdd, v = document.getElementById('step-new-' + aid).value.trim(); if (!v) return;
    find(aid).steps.push({ t:v, done:false }); renderChar(id);
  }));
};

let navCentered = null;   // page pour laquelle la liste a déjà été centrée
function renderNav() {
  const list = document.getElementById('navList');
  const visible = C.filter(shown);
  let html = `<li><button type="button" class="chip" id="nav-home" style="${vars(THEMES.khurdan)}" data-go="home" ${current==='home'?'aria-current="true"':''}>Accueil</button></li>`;
  const seen = new Set();
  GROUPS.forEach(g => {
    const members = visible.filter(c => c.groups.includes(g));
    if (!members.length) return;
    html += `<li class="nav-group">${g}</li>`;
    members.forEach(c => {
      const t = THEMES[c.theme], dup = seen.has(c.id); seen.add(c.id);
      html += `<li class="${dup?'dup':''}"><button type="button" class="chip" id="nav-${c.id}-${g}" style="${vars(t)}" data-go="${c.id}" ${current===c.id?'aria-current="true"':''}><span class="g" aria-hidden="true">${t.glyph}</span>${c.name}${myNews().some(n => !n.read && n.charId === c.id) ? '<span class="news-dot" aria-label="nouvelle"></span>' : ''}<span class="dot ${state[c.id].done || rpPlayed[c.id] ? 'done' : ''}" aria-label="${state[c.id].done ? 'terminé' : rpPlayed[c.id] ? 'jouée en RP' : 'à faire'}"></span></button></li>`;
    });
  });
  list.innerHTML = html;
  // Centre le personnage actif dans la barre de puces, en ne faisant défiler QUE la barre (jamais la page).
  // Seulement quand on change de page : un simple réaffichage (données reçues, envoi Discord…) ne touche pas
  // à la position de la liste, que l'on peut faire défiler librement.
  if (navCentered === current) return;
  navCentered = current;
  const cur = list.querySelector('[aria-current="true"]');
  for (let el = cur?.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    const st = getComputedStyle(el), r = el.getBoundingClientRect(), cr = cur.getBoundingClientRect();
    if (/(auto|scroll)/.test(st.overflowX) && el.scrollWidth > el.clientWidth) el.scrollLeft += (cr.left + cr.width / 2) - (r.left + r.width / 2);
    if (/(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight) el.scrollTop += (cr.top + cr.height / 2) - (r.top + r.height / 2);
  }
}


// ---------- Animation météo de l'accueil ----------
// Météo de Khurdan Iloh pour tous. Particules dessinées dans un canvas placé derrière le contenu de l'accueil :
// elles ne prennent aucune place (pas de saut de page), ne captent aucun clic, restent sous 40, s'arrêtent quand l'appli
// n'est pas à l'écran ou quand on quitte l'accueil, et sont coupées si l'appareil demande moins d'animations.
const FX_CITY = PLACE_CLIMATE['Khurdan Iloh'];
const fxKind = () => {
  if (window.FX_FORCE !== undefined) return window.FX_FORCE;   // tests : forcer un temps
  const w = cityWeather(FX_CITY, tempAt(FX_CITY, rpDay)), k = Object.keys(W).find(x => W[x] === w);
  const h = new Date().getHours(), night = h >= 21 || h < 6;
  return { snow:'snow', blizzard:'blizzard', rain:'rain', thunder:'storm', wind:'wind', gales:'wind', fog:'fog' }[k] || (night && (k === 'clear' || k === 'fair') ? 'fireflies' : null);
};
const FX_PREF = 'rp-anim-meteo';
const fxWanted = () => { try { return localStorage.getItem(FX_PREF) !== 'off'; } catch { return true; } };
const fxReduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const FX = { canvas: null, ctx: null, parts: [], kind: null, raf: 0, last: 0, flash: 0, nextBolt: 0 };
const rnd = (a, b) => a + Math.random() * (b - a);
const FX_COUNT = { snow: 32, blizzard: 40, rain: 38, storm: 40, wind: 14, fog: 6, fireflies: 14 };
const fxSpawn = (k, w, h, anywhere) => {
  const y0 = anywhere ? rnd(0, h) : -20;
  if (k === 'snow') return { x: rnd(0, w), y: y0, r: rnd(1.2, 2.8), vy: rnd(12, 26), drift: rnd(0, 6.3), sway: rnd(8, 20), a: rnd(.35, .7) };
  if (k === 'blizzard') return { x: anywhere ? rnd(0, w) : rnd(-w * .3, w), y: y0, r: rnd(1, 2.4), vy: rnd(70, 120), vx: rnd(90, 160), a: rnd(.35, .75) };
  if (k === 'rain' || k === 'storm') return { x: anywhere ? rnd(0, w) : rnd(-w * .2, w), y: y0, len: rnd(9, 16), vy: rnd(260, 380), vx: 55, a: rnd(.18, .35) };
  if (k === 'wind') return { x: anywhere ? rnd(0, w) : -30, y: rnd(0, h), len: rnd(6, 14), vx: rnd(90, 170), wob: rnd(0, 6.3), rot: rnd(-.5, .5), a: rnd(.25, .5), grass: Math.random() < .5 };
  if (k === 'fog') return { x: anywhere ? rnd(-w * .3, w) : -w * .6, y: rnd(h * .1, h * .9), rx: rnd(w * .35, w * .7), ry: rnd(50, 110), vx: rnd(6, 14), a: rnd(.1, .16) };
  if (k === 'fireflies') return { x: rnd(0, w), y: rnd(h * .2, h), r: rnd(1.4, 2.4), t: rnd(0, 6.3), sp: rnd(.6, 1.4), vx: rnd(-8, 8), vy: rnd(-6, 6) };
};
const fxView = () => document.getElementById('view');
const fxStop = () => { cancelAnimationFrame(FX.raf); FX.raf = 0; };
const fxOff = () => { fxStop(); FX.canvas?.remove(); fxView()?.classList.remove('fx-on'); };
const fxFrame = now => {
  const view = fxView(), cv = FX.canvas;
  if (!cv || !cv.isConnected || current !== 'home' || document.hidden) { FX.raf = 0; return; }
  // Le canvas suit la partie visible de l'accueil (déplacement par transform : rien ne bouge dans la page).
  const r = view.getBoundingClientRect(), top = Math.max(0, -r.top), w = Math.round(r.width), h = Math.max(0, Math.round(Math.min(innerHeight, r.bottom) - Math.max(0, r.top)));
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  cv.style.transform = `translateY(${top}px)`;
  const dt = Math.min(.05, (now - (FX.last || now)) / 1000); FX.last = now;
  const c = FX.ctx, k = FX.kind; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  while (FX.parts.length < FX_COUNT[k]) FX.parts.push(fxSpawn(k, w, h, true));
  const gold = '201,174,143', cream = '236,227,214', ember = '185,120,90';
  for (let i = 0; i < FX.parts.length; i++) {
    const p = FX.parts[i]; let gone = false;
    if (k === 'snow') { p.y += p.vy * dt; p.drift += dt * .8; const x = p.x + Math.sin(p.drift) * p.sway;
      c.fillStyle = `rgba(${cream},${p.a})`; c.beginPath(); c.arc(x, p.y, p.r, 0, 6.3); c.fill(); gone = p.y > h + 10; }
    else if (k === 'blizzard') { p.y += p.vy * dt; p.x += p.vx * dt;
      c.fillStyle = `rgba(${cream},${p.a})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.3); c.fill(); gone = p.y > h + 10 || p.x > w + 10; }
    else if (k === 'rain' || k === 'storm') { p.y += p.vy * dt; p.x += p.vx * dt;
      c.strokeStyle = `rgba(${gold},${p.a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.len * .2, p.y - p.len); c.stroke(); gone = p.y - p.len > h; }
    else if (k === 'wind') { p.x += p.vx * dt; p.wob += dt * 3; const y = p.y + Math.sin(p.wob) * 4;
      c.strokeStyle = `rgba(${p.grass ? ember : gold},${p.a})`; c.lineWidth = p.grass ? 1.2 : 1.6; c.lineCap = 'round';
      c.beginPath(); if (p.grass) { c.moveTo(p.x, y); c.quadraticCurveTo(p.x + p.len * .5, y - 3 + p.rot * 6, p.x + p.len, y + p.rot * 4); } else { c.moveTo(p.x, y); c.lineTo(p.x + 1.5, y); } c.stroke(); gone = p.x > w + 30; }
    else if (k === 'fog') { p.x += p.vx * dt;
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.rx); g.addColorStop(0, `rgba(${cream},${p.a})`); g.addColorStop(1, `rgba(${cream},0)`);
      c.fillStyle = g; c.save(); c.translate(p.x, p.y); c.scale(1, p.ry / p.rx); c.translate(-p.x, -p.y); c.beginPath(); c.arc(p.x, p.y, p.rx, 0, 6.3); c.fill(); c.restore(); gone = p.x - p.rx > w; }
    else if (k === 'fireflies') { p.t += dt * p.sp; p.x += (p.vx + Math.sin(p.t * 1.3) * 6) * dt; p.y += (p.vy + Math.cos(p.t) * 5) * dt;
      const a = .25 + .55 * Math.max(0, Math.sin(p.t * 2)); const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, `rgba(232,200,122,${a})`); g.addColorStop(1, 'rgba(232,200,122,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r * 5, 0, 6.3); c.fill();
      c.fillStyle = `rgba(250,226,160,${Math.min(1, a + .25)})`; c.beginPath(); c.arc(p.x, p.y, p.r * .7, 0, 6.3); c.fill();
      gone = p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20; }
    if (gone) FX.parts[i] = fxSpawn(k, w, h, k === 'fireflies');
  }
  // Orage : un éclair discret de temps en temps (léger voile clair, jamais de flash vif).
  if (k === 'storm') {
    if (now > FX.nextBolt) { FX.flash = .5; FX.nextBolt = now + rnd(7000, 16000); }
    if (FX.flash > 0) { c.fillStyle = `rgba(${cream},${.09 * FX.flash})`; c.fillRect(0, 0, w, h); FX.flash = Math.max(0, FX.flash - dt * 2.5); }
  }
  FX.raf = requestAnimationFrame(fxFrame);
};
const fxStart = () => {
  const view = fxView();
  if (current !== 'home' || !view || !fxWanted() || fxReduced()) return fxOff();
  const k = fxKind(); if (!k) return fxOff();
  if (!FX.canvas) { FX.canvas = document.createElement('canvas'); FX.canvas.className = 'wx-fx'; FX.canvas.setAttribute('aria-hidden', 'true'); FX.ctx = FX.canvas.getContext('2d'); }
  if (FX.kind !== k) { FX.kind = k; FX.parts = []; FX.nextBolt = performance.now() + rnd(3000, 8000); }
  view.classList.add('fx-on'); view.prepend(FX.canvas);
  if (!FX.raf && !document.hidden) { FX.last = 0; FX.raf = requestAnimationFrame(fxFrame); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) fxStop(); else if (current === 'home') fxStart(); });
try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => current === 'home' ? fxStart() : fxOff()); } catch {}
document.addEventListener('change', e => { if (e.target.id !== 'fx-toggle') return;
  try { localStorage.setItem(FX_PREF, e.target.checked ? 'on' : 'off'); } catch {} fxStart(); });
const fxToggleHtml = () => `<label class="check-inline fx-toggle"><input type="checkbox" id="fx-toggle" ${fxWanted() ? 'checked' : ''} ${fxReduced() ? 'disabled' : ''}> Animation de la météo${fxReduced() ? ' <small>(coupée : l\'appareil demande moins d\'animations)</small>' : ''}</label>`;

// ---------- Compte à rebours de l'Iloh (accueil) : un nombre de jours qui baisse de 1 à chaque journée RP ----------
// shared/countdown = { text, end (AAAA-MM-JJ, le jour où il arrive à 0), at, by } ou { off: true } une fois retiré par l'admin.
// Tant que rien n'est enregistré, celui du 24 novembre 2026 s'affiche (23 jours → 0 le 17 décembre).
const COUNTDOWN_START = { text: 'avant que la tribu ne manque de ressources', end: '2026-12-17', done: 'La tribu manque de ressources.' };
// 22 décembre 2026 : nouvelle annonce, une phrase complète, avec en dessous le nombre de jours avant Tsagaan Sar (7 février 2027).
// Elle remplace tout compte enregistré avant elle ; l'admin peut ensuite la retirer ou en lancer une autre, comme avant.
const COUNTDOWN_TSAGAAN = { full: true, text: 'Grâce à l\'aide de Tsewang et aux efforts Khurdans, la tribu dispose de ressources jusqu\'à Tsagaan Sar.',
  until: 'avant Tsagaan Sar', end: '2027-02-07', done: 'Tsagaan Sar est arrivé.', at: Date.parse('2026-12-22T17:00:00+01:00') };
let COUNTDOWN = null;   // null : rien d'enregistré (compte de départ)
const cdView = { del: false, form: false };
const cdNow = () => { const c = !COUNTDOWN || (COUNTDOWN.at || 0) < COUNTDOWN_TSAGAAN.at ? COUNTDOWN_TSAGAAN : COUNTDOWN; return c.off ? null : c; };
const cdLeft = c => Math.round((new Date(c.end + 'T12:00:00') - new Date(isoDay(rpDay) + 'T12:00:00')) / 864e5);
const countdownHtml = () => { const c = cdNow(), adm = isAdminMe();
  if (!c) return adm ? (cdView.form ? `<div class="cd-form"><input type="number" id="cd-days" min="1" max="999" value="23" aria-label="Nombre de jours">
      <input type="text" id="cd-text" maxlength="120" value="avant que la tribu ne manque de ressources" aria-label="Texte">
      <button type="button" class="btn small" id="cd-start">Lancer le compte à rebours</button><button type="button" class="link small" data-cd-form="0">Annuler</button></div>`
    : `<p class="cd-admin"><button type="button" class="link small" data-cd-form="1">${icon('plus')}Compte à rebours</button></p>`) : '';
  const n = cdLeft(c);
  return `<section class="countdown${n <= 3 ? ' urgent' : ''}" aria-live="polite">${icon('hourglass')}
    ${c.full ? `<div class="cd-full"><p>${esc(c.text)}</p>${n > 0 ? `<p class="cd-sub"><b>${n}</b> jour${n > 1 ? 's' : ''} ${esc(c.until || '')}</p>` : `<p class="cd-sub cd-done">${esc(c.done || '')}</p>`}</div>`
      : `<p>${n > 0 ? `<b>${n}</b> <span>jour${n > 1 ? 's' : ''} ${esc(c.text)}</span>` : `<span class="cd-done">${esc(c.done || 'Le compte à rebours est terminé.')}</span>`}</p>`}
    ${adm ? `<span class="cd-tools">${cdView.del ? `<button type="button" class="link small danger" id="cd-off">Retirer le compte à rebours</button> <button type="button" class="link small" data-cd-del="0">Annuler</button>`
      : `<button type="button" class="link small" data-cd-del="1" title="Retirer le compte à rebours">Retirer</button>`}</span>` : ''}</section>`; };
document.addEventListener('click', e => { const t = e.target; if (current !== 'home') return;
  const d = t.closest('[data-cd-del]'); if (d) { cdView.del = d.dataset.cdDel === '1'; return evRefresh(); }
  const f = t.closest('[data-cd-form]'); if (f) { cdView.form = f.dataset.cdForm === '1'; return evRefresh(); }
  if (t.closest('#cd-off') && isAdminMe()) { COUNTDOWN = { off: true, at: Date.now(), by: me }; cdView.del = false; window.RP_SYNC?.setCountdown?.(COUNTDOWN); return evRefresh(); }
  if (t.closest('#cd-start') && isAdminMe()) { const n = Math.max(1, Math.min(999, parseInt(document.getElementById('cd-days').value, 10) || 0)), txt = document.getElementById('cd-text').value.trim().replace(/\s+/g, ' ');
    if (!txt) return document.getElementById('cd-text').focus();
    const end = new Date(rpDay); end.setDate(end.getDate() + n);
    COUNTDOWN = { text: txt, end: isoDay(end), at: Date.now(), by: me }; cdView.form = false; window.RP_SYNC?.setCountdown?.(COUNTDOWN); return evRefresh(); }
});
// ---------- Capture du jour : enregistrée (compressée) à côté de la fiche, dans days/{perso}/months/{AAAA-MM-JJ}~shot ----------
// Fiches recopiées : la capture vient de Journée RP (recopiée par le service du VPS) ; fiches de l'Iloh : enregistrée ici.
const SHOTS = {};
const shotOf = id => SHOTS[id] || null;
// Plus grand côté 1400 px, JPEG ; on réduit jusqu'à rester sous ~600 Ko (une fiche Firestore est limitée à 1 Mo).
const compressShot = (file, side0 = 1400, max = 600e3) => new Promise((ok, ko) => { const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => { URL.revokeObjectURL(url); let side = side0, q = .8, out = '';
    for (let i = 0; i < 8; i++) { const k = Math.min(1, side / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      out = cv.toDataURL('image/jpeg', q); if (out.length < max) break; side *= .8; q = Math.max(.55, q - .07); }
    ok(out); };
  im.onerror = () => { URL.revokeObjectURL(url); ko(new Error('image')); }; im.src = url; });
function renderHome() {
  setTimeout(birthdayNews, 0);
  root.className = 't-khurdan';
  const visible = C.filter(shown);
  document.getElementById('view').innerHTML = `
    <p class="session">Connecté : ${PLAYER_NAME[me]} · <button type="button" class="link" id="signout">Se déconnecter</button></p>
    <header><p class="kicker">${APP_NAME}</p><h1>Aujourd'hui</h1><p class="date">${today}<br>${eorzeaDate}</p>
      <p class="home-links"><button type="button" class="chip-link" data-go="iloh">${icon('map')}Carte de l'Iloh</button>
        <button type="button" class="chip-link" data-go="projets">${icon('target')}Projets</button>
        <button type="button" class="chip-link" data-go="tableau">${icon('pin')}Tableau</button>
        <button type="button" class="chip-link" data-go="battues">${icon('target')}Chasses de groupe</button>
        <button type="button" class="chip-link" data-go="steppe">${icon('flag')}Nouvelles de la steppe</button>
        <button type="button" class="chip-link" data-open-page="search">${icon('search')}Rechercher</button></p>${(f => f ? `<p class="fest home-fest">${icon('star')}En Eorzea : ${f.name}</p>` : '')(festivalOn(rpDay))}</header>
    ${steppeBandHtml()}
    ${countdownHtml()}
    ${((unread, day) => `<section class="news"><h2>${icon('bell')}Nouvelles${unread.length ? ` <span class="badge">${unread.length}</span>` : ''}</h2>
      ${unread.length ? `<ul>${unread.slice(0, 8).map(n => `<li class="unread ${newsKind(n)}">${newsLink(n, esc(n.text))}</li>`).join('')}</ul>
      <button type="button" class="link ico-btn" id="news-read" title="Tout marquer comme lu" aria-label="Tout marquer comme lu">${icon('checks')}</button>` : '<p class="reserved">Rien de nouveau pour l\'instant.</p>'}
      <details class="news-day"${newsDayOpen ? ' open' : ''}><summary>Nouvelles du jour (${day.length})</summary>
        ${day.length ? `<ul>${day.map(n => `<li class="${n.read ? '' : 'unread'} ${newsKind(n)}">${newsLink(n, `<small>${newsHour(n)}</small> ${esc(n.text)}`)}</li>`).join('')}</ul>` : '<p class="reserved">Aucune nouvelle depuis 5 h ce matin.</p>'}</details>
      </section>`)(myNews().filter(n => !n.read), newsOfToday())}
    ${groupEventsHtml()}
    ${homeMailHtml()}
    ${homeProjectsHtml()}
    ${typeof IW !== 'undefined' ? IW.giftHtml() : wrapBanner(`<div class="wrap-open">${C.filter(c => c.player === me).map(c => `<button type="button" class="btn" data-wrap-open="${c.id}">${c.name}</button>`).join('')}</div>`)}
    <div class="grid">
      ${visible.map(c => { const t = THEMES[c.theme]; const s = state[c.id];
        return `<button type="button" class="card" id="card-${c.id}" style="${vars(t)}" data-go="${c.id}">
          <span class="grp">${t.glyph} ${c.groups.join(' · ')}</span><span class="name">${c.name}</span>
          ${(w => w ? `<span class="wx">${icon(w.icon)}${w.label}</span>` : '')(weatherFor(c.id))}
          ${alerts[c.id] ? `<span class="card-alert">${icon('warn')}${esc(alerts[c.id])}</span>` : ''}
          <span class="state ${s.done || rpPlayed[c.id] ? 'done' : ''}">${s.done ? '✓ Terminé' : rpPlayed[c.id] ? '✓ Jouée en RP' : (s.mood || s.checked.size || s.trip ? 'En cours' : 'À remplir')}</span></button>`; }).join('')}
    </div>
    ${fxToggleHtml()}
    ${window.RP_PUSH ? RP_PUSH.html() : ''}
    ${isAdminMe() && window.RP_DISCORD ? RP_DISCORD.settingsHtml() : ''}
    ${window.RP_ADMIN_UI ? RP_ADMIN_UI.html() : ''}`;
  fxStart();
}

// Réaffichage sans saut de page : la hauteur est gardée pendant le remplacement, et l'élément touché
// (case, bouton…) reste au même endroit de l'écran.
const anchorSel = el => !el || el === document.body ? null : el.id ? '#' + CSS.escape(el.id)
  : [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') || null;
let lastPage = null;   // page affichée (personnage + vue) : la hauteur n'est gardée que sur la même page
// Dernier élément touché : Safari (iPhone, Mac) ne donne pas le focus aux cases ni aux boutons, donc on le note
// au moment du toucher. Il sert de repère pendant quelques secondes (réaffichages qui suivent l'enregistrement).
let touched = null;
document.addEventListener('pointerdown', e => {
  let el = e.target.closest?.('input, button, select, summary, textarea, label'); if (!el) return;
  if (el.tagName === 'LABEL') el = el.querySelector('input, select') || el;
  const sel = anchorSel(el); if (sel) touched = { sel, at: Date.now() };
}, true);
// ---------- Listes déroulantes ----------
// Les <select> restent la source (valeur, événements « input » et « change ») : seule la liste ouverte est remplacée, parce que
// celle du navigateur ne se met pas aux couleurs de l'appli. Le focus passe sur la liste (#lst, voir isTyping dans persist.js),
// jamais sur le <select> au doigt : sur iPhone, cela ouvrirait aussi le menu du téléphone.
const LST = { touch: false, close: () => {} };
(() => {
  let cur = null, tap = null, typed = '', typedAt = 0;
  const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const usable = s => s && !s.disabled && !s.multiple && s.options.length;
  // La page a pu être réaffichée entre-temps : on retrouve la même liste.
  const live = () => { if (!cur.sel.isConnected) { const q = anchorSel(cur.sel), n = q && document.querySelector('select' + q); if (n) { cur.sel = n; n.classList.add('lst-on'); } } return cur.sel.isConnected; };
  // Sous le champ, ou au-dessus s'il y a plus de place ; toujours entre « top » et « bot ».
  const fit = (el, b, top, bot, most) => {
    const r = el.getBoundingClientRect(), M = 8, vw = document.documentElement.clientWidth;
    b.style.minWidth = Math.min(r.width, vw - 2 * M) + 'px'; b.style.maxWidth = Math.min(vw - 2 * M, Math.max(r.width, 420)) + 'px';
    b.style.maxHeight = 'none'; const full = b.scrollHeight + 2, below = bot - r.bottom - 4, above = r.top - 4 - top;
    const up = full > below && above > below, h = Math.min(full, Math.max(120, Math.min(up ? above : below, most)));
    b.style.maxHeight = h + 'px';
    b.style.top = Math.max(top, Math.min(up ? r.top - 4 - h : r.bottom + 4, bot - h)) + 'px';
    b.style.left = Math.max(M, Math.min(r.left, vw - M - b.offsetWidth)) + 'px';
  };
  const place = () => {
    if (!cur) return; if (!live()) return close();
    const pad = getComputedStyle(cur.back);
    fit(cur.sel, cur.box, 8 + parseFloat(pad.paddingTop), innerHeight - 8 - parseFloat(pad.paddingBottom), 460);
  };
  const mark = (i, scroll = true) => {
    const els = cur.box.children; els[cur.i]?.classList.remove('on'); cur.i = i; const el = els[i];
    if (!el) return cur.box.removeAttribute('aria-activedescendant');
    el.classList.add('on'); cur.box.setAttribute('aria-activedescendant', el.id);
    if (scroll) { const b = cur.box; if (el.offsetTop < b.scrollTop) b.scrollTop = el.offsetTop - 5; else if (el.offsetTop + el.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = el.offsetTop + el.offsetHeight - b.clientHeight + 5; }
  };
  const move = (i, d) => { const o = cur.sel.options; i = Math.max(0, Math.min(o.length - 1, i)); while (o[i]?.disabled) i += d; if (o[i]) mark(i); };
  const close = LST.close = (back = false) => {
    if (!cur) return; const { sel, box, back: bk } = cur; cur = null;
    sel.classList.remove('lst-on'); if (back && !LST.touch && sel.isConnected) sel.focus({ preventScroll: true });
    box.remove(); bk.remove();
  };
  const pick = i => {
    if (!live()) return close();
    const sel = cur.sel, o = sel.options[i]; if (!o || o.disabled) return;
    const changed = sel.selectedIndex !== i; close(true); if (!changed) return;
    const a = anchorSel(sel); if (a) touched = { sel: a, at: Date.now() };
    sel.selectedIndex = i;
    sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const open = sel => {
    close(); if (!usable(sel)) return;
    const back = Object.assign(document.createElement('div'), { className: 'lst-back' });
    const box = Object.assign(document.createElement('div'), { className: 'lst', id: 'lst', tabIndex: -1 });
    box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', sel.getAttribute('aria-label') || sel.labels?.[0]?.querySelector('span')?.textContent || 'Choix');
    [...sel.options].forEach((o, i) => {
      const d = Object.assign(document.createElement('div'), { className: 'lst-o' + (o.value ? '' : ' vide'), id: 'lst-' + i, textContent: o.text });
      d.setAttribute('role', 'option'); d.setAttribute('aria-selected', i === sel.selectedIndex); if (o.disabled) d.setAttribute('aria-disabled', 'true');
      box.append(d); });
    // Rien ne remonte aux écoutes de la page : un choix dans la liste n'est pas un clic sur ce qu'elle recouvre.
    [back, box].forEach(x => ['click', 'mousedown', 'keydown'].forEach(t => x.addEventListener(t, e => e.stopPropagation())));
    back.addEventListener('mousedown', e => e.preventDefault()); back.addEventListener('click', () => close(true));
    box.addEventListener('click', e => { const o = e.target.closest('.lst-o'); if (o) pick([...box.children].indexOf(o)); });
    box.addEventListener('pointermove', e => { const o = e.pointerType === 'mouse' && e.target.closest('.lst-o'); if (o && !o.hasAttribute('aria-disabled')) { const i = [...box.children].indexOf(o); if (i !== cur?.i) mark(i, false); } });
    box.addEventListener('keydown', keys);
    box.addEventListener('blur', () => setTimeout(() => { if (cur?.box === box && document.hasFocus() && document.activeElement !== box) close(); }, 0));
    document.body.append(back, box); cur = { sel, box, back, i: -1 }; sel.classList.add('lst-on');
    typed = ''; place(); box.focus({ preventScroll: true }); if (sel.selectedIndex >= 0) mark(sel.selectedIndex);
  };
  const keys = e => {
    const n = cur.sel.options.length, k = e.key;
    if (e.ctrlKey || e.metaKey) return;
    if (k === 'Tab') return close(true);   // le navigateur passe ensuite au champ suivant
    if (k === 'Escape' || (e.altKey && k === 'ArrowUp')) { e.preventDefault(); return close(true); }
    if (k === 'Enter' || (k === ' ' && !(typed && Date.now() - typedAt < 800))) { e.preventDefault(); return pick(cur.i); }
    const to = { ArrowDown: [cur.i + 1, 1], ArrowUp: [cur.i - 1, -1], Home: [0, 1], End: [n - 1, -1], PageDown: [cur.i + 8, -1], PageUp: [cur.i - 8, 1] }[k];
    if (to) { e.preventDefault(); return move(...to); }
    if (k.length !== 1) return;
    // Premières lettres du nom, comme dans une liste du navigateur ; la même lettre répétée passe au suivant.
    e.preventDefault(); const now = Date.now(); typed = (now - typedAt < 800 ? typed : '') + plain(k); typedAt = now;
    const q = [...typed].every(c => c === typed[0]) ? typed[0] : typed, from = q.length === 1 ? cur.i + 1 : Math.max(0, cur.i);
    for (let j = 0; j < n; j++) { const i = (from + j) % n, o = cur.sel.options[i]; if (!o.disabled && plain(o.text).startsWith(q)) return mark(i); }
  };
  const selAt = e => { const s = e.target.closest?.('select'); return usable(s) ? s : null; };
  document.addEventListener('pointerdown', e => { LST.touch = e.pointerType !== 'mouse'; }, true);
  document.addEventListener('mousedown', e => { const s = e.button === 0 && selAt(e); if (s) { e.preventDefault(); open(s); } });
  // Au doigt : un toucher bref ouvre la liste, un glissement fait défiler la page.
  document.addEventListener('touchstart', e => { const t = e.touches[0]; tap = e.touches.length === 1 && selAt(e) ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  document.addEventListener('touchmove', e => { const t = e.touches[0]; if (tap && Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 10) tap = null; }, { passive: true });
  document.addEventListener('touchcancel', () => { tap = null; });
  document.addEventListener('touchend', e => { const s = tap && selAt(e); tap = null; if (s && e.cancelable) { e.preventDefault(); open(s); } }, { passive: false });
  // Toucher l'intitulé d'une liste l'ouvre aussi (sinon l'iPhone ouvrirait la sienne).
  document.addEventListener('click', e => { const l = LST.touch && e.target.closest?.('label'); if (l && l.control?.tagName === 'SELECT' && !e.target.closest('select, button, a, input') && usable(l.control)) { e.preventDefault(); open(l.control); } });
  document.addEventListener('keydown', e => { const s = selAt(e); if (!s || e.ctrlKey || e.metaKey) return;
    if ([' ', 'Enter', 'F4', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); LST.touch = false; open(s); } });
  addEventListener('scroll', e => { if (cur && e.target !== cur.box) place(); }, true); addEventListener('resize', place);

  // ---------- Champs à suggestions : attribut data-list (id d'un datalist) ----------
  // « data-list » et pas « list » : le navigateur ouvrirait sinon son propre menu. Le champ garde le focus, la saisie reste libre.
  let sug = null, filling = false;
  const sugClose = () => { if (!sug) return; sug.el.removeAttribute('aria-activedescendant'); sug.el.setAttribute('aria-expanded', 'false'); sug.box.remove(); sug = null; };
  const sugPlace = () => { if (!sug) return; if (!sug.el.isConnected) return sugClose();
    const v = window.visualViewport, top = v ? v.offsetTop : 0; fit(sug.el, sug.box, top + 8, top + (v ? v.height : innerHeight) - 8, 264); };   // au-dessus du clavier du téléphone
  const sugMark = i => { const L = sug.box.children; L[sug.i]?.classList.remove('on'); sug.i = i; const o = L[i];
    if (!o) return sug.el.removeAttribute('aria-activedescendant');
    o.classList.add('on'); o.scrollIntoView({ block: 'nearest' }); sug.el.setAttribute('aria-activedescendant', o.id); };
  const sugPick = i => { const { el, box } = sug, v = box.children[i].textContent; sugClose(); el.value = v; filling = true; el.dispatchEvent(new Event('input', { bubbles: true })); filling = false; };
  const sugOpen = el => {
    sugClose(); const q = plain(el.value);
    const L = [...document.getElementById(el.dataset.list)?.options || []].map(o => o.value).filter(v => plain(v).includes(q)); if (!L.length || (L.length === 1 && plain(L[0]) === q)) return;
    const box = Object.assign(document.createElement('div'), { className: 'lst', id: 'lst-sug' }); box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'Suggestions');
    L.forEach((v, i) => { const d = Object.assign(document.createElement('div'), { className: 'lst-o', id: 'lst-sug-' + i, textContent: v }); d.setAttribute('role', 'option'); box.append(d); });
    box.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); });   // le champ garde le focus
    box.addEventListener('click', e => { e.stopPropagation(); const o = e.target.closest('.lst-o'); if (o) sugPick([...box.children].indexOf(o)); });
    document.body.append(box); sug = { el, box, i: -1 };
    el.setAttribute('role', 'combobox'); el.setAttribute('aria-autocomplete', 'list'); el.setAttribute('aria-controls', 'lst-sug'); el.setAttribute('aria-expanded', 'true'); sugPlace();
  };
  const sugField = e => e.target.closest?.('input[data-list]');
  document.addEventListener('click', e => { const f = sugField(e); if (f && sug?.el !== f) sugOpen(f); });
  document.addEventListener('input', e => { const f = sugField(e); if (f && !filling) sugOpen(f); });
  document.addEventListener('pointerdown', e => { if (sug && !sug.box.contains(e.target) && e.target !== sug.el) sugClose(); }, true);
  document.addEventListener('focusout', e => { if (sug?.el === e.target && document.hasFocus()) sugClose(); });
  document.addEventListener('keydown', e => { const f = sugField(e); if (!f || e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (sug?.el !== f) sugOpen(f); if (sug) { const n = sug.box.children.length, d = e.key === 'ArrowDown' ? 1 : -1; sugMark(sug.i < 0 ? (d > 0 ? 0 : n - 1) : (sug.i + d + n) % n); } return; }
    if (!sug) return;
    if (e.key === 'Enter' && sug.i >= 0) { e.preventDefault(); e.stopPropagation(); return sugPick(sug.i); }   // prend la suggestion ; un second Entrée valide
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); }
    if (['Escape', 'Enter', 'Tab'].includes(e.key)) sugClose(); }, true);
  addEventListener('scroll', e => { if (sug && e.target !== sug.box) sugPlace(); }, true); addEventListener('resize', sugPlace); window.visualViewport?.addEventListener('resize', sugPlace);
})();
const anchorNow = () => (touched && Date.now() - touched.at < 6000 ? touched.sel : null) || anchorSel(document.activeElement);
// Cale placée sous la fiche : compense ce qui disparaît (bloc replié, options masquées) pour que le navigateur
// ne remonte pas la page. Une cale plutôt qu'une hauteur minimale : la fiche est une grille, qui s'étirerait.
const spacer = () => { let s = document.getElementById('view-spacer');
  if (!s) { s = document.createElement('div'); s.id = 'view-spacer'; s.setAttribute('aria-hidden', 'true'); document.getElementById('view').after(s); }
  return s; };
const fullH = () => document.getElementById('view').offsetHeight + spacer().offsetHeight;
const holdHeight = h => { const sp = spacer(); sp.style.height = '0px'; sp.style.height = Math.max(0, h - document.getElementById('view').offsetHeight) + 'px'; };
const resetSpacer = () => { spacer().style.height = '0px'; };
// Blocs repliables (catégories, nuits…) : même compensation quand on les replie.
let toggleH = null;
document.addEventListener('click', e => { if (e.target.closest('#view summary')) toggleH = fullH(); }, true);
document.addEventListener('toggle', e => { if (toggleH != null && e.target.closest?.('#view')) { holdHeight(toggleH); toggleH = null; } }, true);
const pageKey = id => { const s = state[id]; return id + ':' + (s.view === 'history' || s.view === 'liens' ? s.view : s.view === 'fiche' ? (fpEdit.has(id) ? 'fiche-saisie' : 'fiche') : s.done || !canEdit(id) ? 'recap' : 'form'); };
function renderChar(id) {
  const view = document.getElementById('view');
  if (lastPage !== pageKey(id)) {   // autre fiche ou autre vue (récap, historique…) : affichage neuf
    resetSpacer(); renderCharNow(id); lastPage = pageKey(id); return;
  }
  const sel = anchorNow();
  const before = sel && view.querySelector(sel)?.getBoundingClientRect().top, y = window.scrollY, h = fullH();
  try { renderCharNow(id); holdHeight(h); }
  finally {
    if (lastPage !== pageKey(id)) { resetSpacer(); lastPage = pageKey(id); }   // la vue a changé pendant l'affichage
    // La hauteur ne diminue pas tant qu'on reste sur la fiche (sinon le navigateur remonte la page quand
    // un bloc se replie en bas) ; elle est libérée en changeant de page.
    const el = sel && view.querySelector(sel);
    if (el && before != null) { if (!(LST.touch && el.tagName === 'SELECT')) try { el.focus({ preventScroll: true }); } catch {} window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - before }); holdPlace(sel, before); }
    else { window.scrollTo({ top: y }); holdPlace(null, y); }
  }
}
// Garde-fou (Firefox notamment) : le navigateur peut encore déplacer la page juste après le réaffichage
// (focus perdu, case remplacée…). Pendant un court instant, on remet l'élément touché à sa place ;
// le moindre geste de l'utilisateur (molette, toucher, clavier) arrête aussitôt la correction.
let placeGuard = null;
const holdPlace = (sel, pos) => {
  placeGuard?.stop();
  const view = document.getElementById('view'), until = Date.now() + 700;
  const fix = () => {
    if (Date.now() > until) return stop();
    const el = sel && view.querySelector(sel);
    if (el) { const d = el.getBoundingClientRect().top - pos; if (Math.abs(d) > 2) window.scrollTo({ top: window.scrollY + d }); }
    else if (!sel && Math.abs(window.scrollY - pos) > 2) window.scrollTo({ top: pos });
  };
  let raf = 0; const loop = () => { fix(); if (Date.now() <= until) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); removeEventListener('scroll', fix); ['wheel', 'touchstart', 'keydown'].forEach(e => removeEventListener(e, stop, true)); placeGuard = null; };
  addEventListener('scroll', fix); ['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, stop, true));
  raf = requestAnimationFrame(loop); placeGuard = { stop };
};
function renderCharNow(id) {
  const c = C.find(x => x.id === id), t = THEMES[c.theme], s = state[id];
  if (s.view === 'history') return renderHistory(id);
  if (s.view === 'fiche') return renderFiche(id);
  if (s.view === 'liens') return renderLiens(id);
  const loverMsg = s.loverMsg; s.loverMsg = null;
  root.className = t.cls;
  // Activités retirées de la liste (ex. : Inkaraa arrête de tatouer) : masquées, l'historique est conservé.
  const removed = c.removedActs ||= new Set();
  const live = k => (c.acts[k] || []).filter(a => !removed.has(a));
  const cats = catsOf(c).filter(k => live(k).length || (s.manageActs && !CATS[k]));
  [...s.checked].forEach(l => { if (!actAvailable(id, l)) s.checked.delete(l); });
  if (s.checked.delete('Voyage')) delete s.slots['Voyage'];
  s.nightStates ||= new Set(); if (nightOf(id).hot) s.nightStates.delete('Nuit calme');
  if (activeContract(id) && !s.contractOff) s.checked.add(CONTRACT_ACT);
  if (!activeContract(id)) s.checked.delete(CONTRACT_ACT);
  const actRow = (label, special) => {
    const on = s.checked.has(label);
    const k = activeContract(id) || {};
    const contract = on && label === CONTRACT_ACT ? `<div class="contract">
        <p class="wide contract-day">${icon('target')}<span>${k.n ? (k.n > 1 ? `Contrat en cours : ${contractDay(k)}` : `Nouveau contrat : ${contractDay(k)}`) : ''}</span></p>
        <label><span>Début</span><input type="date" data-contract="start" value="${k.start || isoDay(rpDay)}" max="${isoDay(rpDay)}"></label>
        <label><span>Rang</span><select data-contract="rank"><option value="">—</option>${RANKS.map(r => `<option ${k.rank === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
        <label><span>Durée (jours)</span><input type="number" min="1" max="60" inputmode="numeric" data-contract="days" value="${k.days || ''}"></label>
        <label class="wide"><span>Monstre chassé</span><input type="text" data-contract="monster" value="${esc(k.monster || '')}" placeholder="Ex. : Béhémoth"></label>
        <label class="wide"><span>Lieu de la chasse</span><input type="text" data-contract="place" value="${esc(k.place || '')}" placeholder="Ex. : Mor Dhona"></label>
        ${k.days && k.n < k.days ? `<button type="button" class="link small wide" id="contract-end-${id}">Contrat terminé plus tôt (aujourd'hui)</button>` : ''}
      </div>` : '';
    const drawn = on && RANDOM_ACTS[label] ? `<p class="act-detail drawn">${icon('star')}<span>${esc(s.details?.[label] || '…')}</span> <button type="button" class="link small ico-btn" data-redraw="${esc(label)}" title="Autre tirage" aria-label="Autre tirage">${icon('dice')}</button></p>` : '';
    const detail = on && DETAIL_ACTS[label] ? `<input type="text" class="act-detail" data-detail="${esc(label)}" value="${esc(s.details?.[label] || '')}" placeholder="${DETAIL_ACTS[label]}">` : '';
    const slots = on ? `<div class="slots" role="group" aria-label="Moment de la journée">${SLOTS.map(sl => `<button type="button" data-slot="${sl.id}" data-for="${esc(label)}" aria-pressed="${(s.slots[label] || []).includes(sl.id)}" title="${sl.hint}">${icon(sl.icon)}${sl.label}</button>`).join('')}</div>` : '';
    const regionOpts = sel => c.regions.map(r => `<option value="${r}" ${sel === r ? 'selected' : ''}>${REGIONS[r].label}</option>`).join('');
    const trip = label === 'Voyage' && on && s.trip ? `<p class="act-detail">${icon('route')}<span>${(b => b ? esc(b) : 'Détails dans la section « Voyage », plus bas')(tripBits(s.trip))}</span></p>` : '';
    const hunt = on ? huntFor(id, label) : null;
    const huntRank = hunt && !hunt.legacy && hunt.rank ? HUNT_RANKS.find(r => r.id === hunt.rank) : null;
    const huntRow = hunt?.wait ? `<p class="hunt wait">${icon('users')}<span>Indique avec qui se déroule la chasse : le tirage se fait ensuite, le même pour tout le groupe.</span></p>`
      : hunt?.none ? `<p class="hunt empty">${icon('target')}<span>${hunt.mode === 'solo' ? `${esc(nameOf(id))} n'a pas encore de rang de chasse` : 'Aucun chasseur classé dans le groupe'} : pas de tirage (le Maître de chasse attribue les rangs).</span></p>`
      : hunt ? `<p class="hunt ${hunt.catches.length ? '' : 'empty'}">${icon('target')}<span>${hunt.catches.length ? 'Prises : ' + esc(huntCatchTxt(hunt.catches)) + (hunt.rare ? ' <small class="hunt-rare">prise rare</small>' : '') : (isFem(id) ? 'Rentrée bredouille' : 'Rentré bredouille')}${huntRank && !hunt.manual ? ` <small class="hunt-rank">· ratios ${hunt.mode === 'group' ? 'du groupe : ' : ''}${esc(huntRankName(huntRank, huntFemOf(hunt.lead || id)))}${hunt.mode === 'group' && hunt.lead ? ` (${esc(huntNameOf(hunt.lead))})` : ''}</small>` : ''}</span></p>
      ${hunt.bird ? `<p class="hunt bird ${hunt.bird.catches.length ? '' : 'empty'}">${icon('feather')}<span>${esc(hunt.bird.name)} : ${hunt.bird.catches.length ? esc(huntCatchTxt(hunt.bird.catches)) : 'rien cette fois'}</span></p>` : ''}
` : '';
    const withRow = battueLock(id, label) ? (b => `<p class="hunt wait">${icon('users')}<span>${b ? `Chasse de groupe ${b.label === 'Nuit' ? 'de nuit' : b.label === 'Matin' ? 'du matin' : "de l'après-midi"} (${b.h} h)${(w => w.length ? ' avec ' + esc(w.map(nameOf).join(', ')) : ', seul' + (isFem(id) ? 'e' : '') + ' inscrit' + (isFem(id) ? 'e' : ''))(battueWho(b.hid).filter(x => x !== id))}. Inscription dans « Chasses de groupe », sur l\'accueil.` : 'Sur inscription : voir « Chasses de groupe », sur l\'accueil.'}</span></p>`)(s.battue ? battueOf(s.battue) : null)
      : on && canShareAct(label) ? withPickHtml(id, label) : '';
    return `<div class="act-wrap"><label class="act ${special?'special':''}"><input type="checkbox" data-act="${esc(label)}" ${on?'checked':''}${battueLock(id, label) ? ' disabled' : ''}><span>${label === 'Voyage' ? icon('route') : ''}${esc(label)}</span></label>${huntRow}${drawn}${detail}${contract}${trip}${slots}${withRow}</div>`;
  };
  const dispLabel = l => dispBase(l) + withTxt(s.withActs, l);
  const dispBase = l => l === CONTRACT_ACT && activeContract(id) ? l + contractText(activeContract(id)) : s.details?.[l] && (DETAIL_ACTS[l] || RANDOM_ACTS[l]) ? `${l} : ${s.details[l]}` : huntFor(id, l) ? `${l} (${huntText(huntFor(id, l))})` : l === 'Voyage' && s.trip ? `Voyage${s.trip.modes?.size ? ` (${[...s.trip.modes].join(', ').toLowerCase()})` : ''} : ${legLabel(s.trip.from)} → ${legLabel(s.trip.to)}` : l;
  const picked = [...s.checked];
  const byKey = {};
  // Une activité sur plusieurs périodes apparaît dans chacune (plus de période combinée « Aube → Matin »).
  picked.forEach(l => { const ids = (s.slots[l] || []).filter(x => SLOTS.some(sl => sl.id === x)); (ids.length ? ids.map(x => spanOf([x])) : [spanOf([])]).forEach(sp => (byKey[sp.key] ||= { sl:sp, items:[] }).items.push(l)); });
  const groups = Object.values(byKey).sort((a, b) => a.sl.order - b.sl.order || a.sl.key.length - b.sl.key.length);
  const regLabel = s.region ? REGIONS[s.region].label : '';
  // Sélecteur Région → (Zone) → Lieux, pour la journée ou pour une étape de voyage.
  const picker = (T, leg) => {
    const L = leg ? ` data-leg="${leg}"` : '', reg = T.region && REGIONS[T.region];
    let html = `<div class="place-list regions" role="group" aria-label="Région">${c.regions.map(r => `<button type="button"${L} data-region="${r}" aria-pressed="${T.region === r}">${icon('globe')}${REGIONS[r].label}${!leg && c.added?.has(r) ? '<small class="added">ajoutée</small>' : ''}</button>`).join('')}</div>`;
    if (!reg) return html;
    if (reg.zones) html += `<div class="place-list subs zones" role="group" aria-label="Zone">${Object.entries(reg.zones).filter(([z]) => !(HIDDEN_ZONES[id] || []).includes(z)).map(([z, zone]) => `<button type="button"${L} data-zone="${z}" aria-pressed="${T.zone === z}">${icon('zone')}${zone.label}</button>`).join('')}</div>`;
    const elsewhere = !leg && reg.zones && MULTI_ZONE.includes(T.region) ? [...T.places].filter(pl => ZONE_OF[pl] && ZONE_OF[pl] !== T.zone) : [];
    if (elsewhere.length) html += `<p class="reserved other-zones">Aussi aujourd'hui : ${elsewhere.map(pl => `<button type="button" class="link small" data-place="${esc(pl)}" title="Retirer ce lieu">${esc(pl)} <small>(${esc(reg.zones[ZONE_OF[pl]]?.label || '')})</small> ×</button>`).join(' ')}</p>`;
    if (reg.zones && !T.zone) return html;
    const base = reg.zones ? reg.zones[T.zone].places : reg.places;
    const own = c.places.filter(pl => PLACE_REGION[pl] === T.region && (!reg.zones || ZONE_OF[pl] === T.zone));
    const subs = [...new Set([...base, ...own])].filter(pl => canSee(id, pl));
    if (subs.length) html += `<div class="place-list subs ${reg.zones ? 'deep' : ''}" role="group" aria-label="Lieux">${subs.map(pl => `<button type="button"${L} data-place="${esc(pl)}" aria-pressed="${T.places.has(pl)}">${icon('pin')}${esc(pl)}</button>`).join('')}</div>`;
    return html;
  };
  const pathOf = T => {
    if (!T.region) return '…';
    const R = REGIONS[T.region], by = {};
    [...T.places].forEach(pl => (by[ZONE_OF[pl] || ''] ||= []).push(pl));
    const zs = Object.keys(by);
    if (R.zones && MULTI_ZONE.includes(T.region) && (zs.length > 1 || (zs[0] && zs[0] !== T.zone)))   // plusieurs zones : « Zone : lieux · Zone : lieux »
      return R.label + ' — ' + zs.map(z => (R.zones[z]?.label ? R.zones[z].label + ' : ' : '') + by[z].join(', ')).join(' · ');
    return [R.label, zoneOf(T)?.label, [...T.places].join(', ')].filter(Boolean).join(' — ');
  };
  const placesLine = s.trip ? `<p class="where">${icon('route')}<span>${esc(pathOf(s.trip.from))} → ${esc(pathOf(s.trip.to))}${tripBits(s.trip) ? '<small> · ' + esc(tripBits(s.trip)) + '</small>' : ''}</span></p>` : (s.region || s.places.size) ? `<p class="where">${icon('pin')}<span>${esc(pathOf(s))}</span></p>` : '';
  const timeline = (groups.length || s.places.size || s.region || s.trip) ? `<section><h2>Déroulé du jour</h2>${placesLine}<div class="timeline">${groups.map(({ sl, items }) => `
    <div class="period"><p class="period-head">${sl.icon ? icon(sl.icon) : ''}<span>${sl.label}</span>${sl.hint ? `<small>${sl.hint}</small>` : ''}</p>
    <ul>${items.map(l => `<li>${esc(dispLabel(l))}</li>`).join('')}</ul></div>`).join('')}</div></section>` : '';
  const chipsHead = `${c.groups.includes('Khurdans') ? `<span class="moon"><svg class="moon-ico" viewBox="0 0 24 24" aria-hidden="true">${MOON_ICONS[khurdanMoon[0]]}</svg>${khurdanMoon[1]}</span>` : ''}
        ${conditionsFor(id).map(w => `<span class="wx">${icon(w.icon)}${w.label}${w.tp ? ` · ${deg(w.tp.max)}<small>/ ${deg(w.tp.min)}</small>` : ''}${w.where ? `<small>${w.where}</small>` : ''}</span>`).join('')}
        ${snowCoverOn(TEMP_CITY(id), rpDay) ? `<span class="snowcover">${icon('ground')}${SNOW[TEMP_CITY(id)].eternal ? 'Neiges éternelles' : 'Sol enneigé'}</span>` : ''}`;
  const chips = `${c.groups.includes('Khurdans') ? `<span class="moon"><svg class="moon-ico" viewBox="0 0 24 24" aria-hidden="true">${MOON_ICONS[khurdanMoon[0]]}</svg>${khurdanMoon[1]}</span>` : ''}
        ${conditionsFor(id).map(w => `<span class="wx">${icon(w.icon)}${w.label}${w.tp ? ` · ${deg(w.tp.max)}<small>/ ${deg(w.tp.min)}</small>` : ''}${w.where ? `<small>${w.where}</small>` : ''}</span>`).join('')}
        ${(f => f ? `<span class="fest">${icon('star')}${f.name}</span>` : '')(inEorzeaToday(id) ? festivalOn(rpDay) : null)}
        ${khurdanDays(c, rpDay).map(x => `<span class="fest">${icon(x.startsWith('Départ') ? 'route' : 'star')}${x}</span>`).join('')}
        ${birthdaysOn(id, rpDay).map(x => `<span class="fest">${icon('cake')}${esc(x)}</span>`).join('')}
        ${snowCoverOn(TEMP_CITY(id), rpDay) ? `<span class="snowcover">${icon('ground')}${SNOW[TEMP_CITY(id)].eternal ? 'Neiges éternelles' : 'Sol enneigé'}</span>` : ''}`;

  // Journée validée, ou fiche de l'autre joueur : visuel synthétique, sans les options de saisie.
  const readOnly = !canEdit(id);
  if (s.done || readOnly) {
    document.getElementById('view').innerHTML = `
    ${tabsHtml(id)}
    ${sharedActsHtml(id, canComplete(id))}
    ${shagaiFicheHtml(id)}
    ${joinsFicheHtml(id)}
    ${canComplete(id) ? projFicheHtml(id) : ''}
    ${complementHtml(id)}
    ${readOnly ? `<p class="readonly-note">${icon('eye')}${isMirror(id) ? `Fiche tenue par ${PLAYER_NAME[c.player]} dans Journée RP, recopiée ici : lecture seule.` : `Fiche de ${PLAYER_NAME[c.player]} : lecture seule.`}</p>` : ''}
    <article class="recap">
      ${alertBlock(id, false)}
      <header class="recap-head">
        <p class="kicker">${t.glyph} ${c.groups.join(' · ')}</p>
        <h1>${c.name}${c.surname ? `<small>${c.surname}</small>` : ''}</h1>
        <p class="date">${today} · ${eorzeaDate}</p>
        <div class="day-info">${chips}</div>
      </header>
      ${rpPlayed[id] ? `<p class="where">${icon('star')}<span>${esc(rpLabel(id))}</span></p>` : ''}
      ${!s.done && !s.mood && !s.checked.size && !rpPlayed[id] ? `<p class="reserved">${c.name} n'a pas encore rempli sa journée.</p>` : s.mood ? `<blockquote class="recap-mood">${esc(s.mood)}</blockquote>` : '<p class="reserved">Pas de mood renseigné.</p>'}
      ${placesLine}
      ${eventsBlock(c, false)}
      ${(s.dayEvents || []).map(x => `<p class="where">${icon('star')}<span>${esc(x)}</span></p>`).join('')}
      ${milestonesOn(id, rpDay).map(m => `<p class="milestone">${icon('ring')}<span>${esc(msLabel(m))}</span></p>`).join('')}
      ${statesLine(id, [...(s.phys || [])], s.stateNotes, 'heartbeat').replace('</span></p>', s.physNote ? ' — ' + esc(s.physNote) + '</span></p>' : '</span></p>')}
      ${statesLine(id, [...(s.mental || [])], s.stateNotes, 'brain')}
      ${isKhurdan(id) && s.violet ? `<p class="where">${icon('cloth')}<span>A porté du violet</span></p>` : ''}
      ${seesNights(id) ? prevNightLine(id) : ''}
      ${seesNights(id) ? nightLine(id) : ''}
      ${groups.length ? `<ul class="recap-list">${groups.map(({ sl, items }) => `<li>
        <span class="recap-when">${sl.icon ? icon(sl.icon) : ''}${sl.label}</span>
        <span class="recap-what">${items.map(l => esc(dispLabel(l))).join(' · ')}</span></li>`).join('')}</ul>` : ''}
      ${s.faits?.trim() ? `<div class="recap-infos"><span>Faits notoires</span><p>${esc(s.faits.trim())}</p></div>` : ''}
      ${s.infos?.trim() ? `<div class="recap-infos"><span>Informations</span><p>${esc(s.infos.trim())}</p></div>` : ''}
      ${shotOf(id) ? `<img class="recap-shot" src="${shotOf(id)}" alt="Capture du jour">` : ''}
      ${readOnly ? `<footer class="recap-foot"><span>${s.done ? '✓ Journée terminée' : 'Journée en cours'}</span></footer>` : `<footer class="recap-foot"><span>✓ Journée validée${window.RP_DISCORD ? RP_DISCORD.status(id) : ''}</span>
        <span class="foot-btns"><button type="button" class="btn" id="png-${id}">${icon('camera')}Image du récap</button>
        <button type="button" class="btn" id="edit-${id}">Modifier la journée</button></span></footer>`}
    </article>
    <div id="png-out-${id}" class="png-out" aria-live="polite"></div>`;
    document.getElementById('png-'+id)?.addEventListener('click', () => recapPng(id));
    document.getElementById('edit-'+id)?.addEventListener('click', () => { s.done = false; renderNav(); renderChar(id); });
    document.querySelectorAll('#view [data-join-from]').forEach(b => b.addEventListener('click', () => { joinAct(id, b.dataset.joinFrom, b.dataset.joinAct); renderChar(id); }));
    bindTabs(id);
    return;
  }

  document.getElementById('view').innerHTML = `
    ${tabsHtml(id)}
    ${alertBlock(id, true)}
    <header><p class="kicker">${t.glyph} ${c.groups.join(' · ')}</p><h1>${c.name}${c.surname ? `<small>${c.surname}</small>` : ''}</h1>
      <p class="date">${today}<br>${eorzeaDate}</p>
      <div class="day-info">${chips}${headEvents(c)}</div>
      ${HOMES[HOME_OF[id]]?.optIn ? `<label class="check-inline wx-toggle"><input type="checkbox" id="wx-${id}" ${weatherOn[HOME_OF[id]]?'checked':''}> Météo du jour</label>` : ''}
      </header>
    <section class="rp-played"><label class="act"><input type="checkbox" id="rp-${id}" ${rpPlayed[id] ? 'checked' : ''}>${icon('star')}<span>Journée jouée en RP</span></label>
      ${rpPlayed[id] ? `<label class="check-inline">avec <select id="rp-with-${id}"><option value="pnj">personne d'autre (seul·e ou PNJ)</option>
        ${C.filter(x => x.id !== id).map(x => `<option value="${x.id}" ${rpPlayed[id] === x.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
      <p class="reserved">La fiche compte comme remplie${isChar(rpPlayed[id]) ? `, et celle ${deName(nameOf(rpPlayed[id]))} aussi` : ''}, même sans activités cochées.</p>` : ''}</section>
    <section><h2>Mood du jour</h2>
      <textarea id="mood-${id}" placeholder="Comment se sent ${c.name} aujourd'hui ?">${esc(s.mood)}</textarea>
      ${statesBlock(id)}</section>
    <section><h2>Lieux du jour</h2>
      ${s.trip ? `<p class="reserved">${icon('route')} Journée de voyage : le départ et l'arrivée se renseignent dans la section « Voyage », après les activités.</p>` : `
      ${picker(s, '')}
      ${s.region ? `
        ${c.added?.has(s.region) ? `<button type="button" class="link ico-btn" id="rmregion-${id}" title="Retirer ${REGIONS[s.region].label} de la fiche ${deName(c.name)}" aria-label="Retirer ${REGIONS[s.region].label} de la fiche">${icon('minus')}${icon('globe')}</button>` : ''}
        ${(more => s.region === 'autres' && more.length ? `<div class="more-regions"><p class="reserved">Ajouter une région existante à la fiche ${deName(c.name)} :</p>
          <div class="place-list">${more.map(r => `<button type="button" data-addregion="${r}">+ ${REGIONS[r].label}</button>`).join('')}</div></div>` : '')(REGION_ORDER.filter(r => !c.regions.includes(r)))}
        ${!REGIONS[s.region].zones || s.zone ? `<div class="special-row"><input type="text" id="place-${id}" placeholder="Autre lieu en ${zoneOf(s)?.label || REGIONS[s.region].label}"><button type="button" class="btn" id="addplace-${id}">Ajouter</button></div>` : ''}`
      : `<p class="reserved">Choisis d'abord la région du jour pour voir ses lieux.</p>`}`}
    </section>
    <section class="chrono"><h2>Chronologie du jour</h2>
    ${prevNightBlock(id)}
    <div class="chrono-part"><h3 class="chrono-h">Activités</h3>
      ${sharedActsHtml(id, true)}
      ${shagaiFicheHtml(id)}
      ${joinsFicheHtml(id)}
      ${cats.length ? '' : `<p class="reserved">Liste d'activités à définir. En attendant, utilise le champ « Activité spéciale » et coche « L'ajouter aussi à la liste ».</p>`}
      ${!s.manageActs && cats.length > 1 ? `<div class="fold-all"><button type="button" class="link small ico-btn" data-fold-all="1" title="Tout replier" aria-label="Tout replier">${icon('foldall')}</button><button type="button" class="link small ico-btn" data-fold-all="0" title="Tout déplier" aria-label="Tout déplier">${icon('unfoldall')}</button></div>` : ''}
      ${s.manageActs ? '' : projFicheHtml(id)}
      ${cats.map(k => !s.manageActs ? (list => `<details class="cat fold" data-fold="${k}" ${isFolded(id, k) ? '' : 'open'}>
        <summary><h3>${esc(catLabel(c, k))}<small>${list.filter(a => s.checked.has(a)).length ? ` · ${list.filter(a => s.checked.has(a)).length} cochée${list.filter(a => s.checked.has(a)).length > 1 ? 's' : ''}` : ''}</small></h3></summary>
        ${list.map(a => actRow(a)).join('')}</details>`)(live(k).filter(a => actAvailable(id, a)))
      : `<div class="cat">${s.manageActs && s.renaming === k
        ? `<div class="special-row"><input type="text" id="rename-${id}" value="${esc(catLabel(c, k))}" aria-label="Nouveau nom"><button type="button" class="btn" data-rename-ok="${k}">OK</button><button type="button" class="link small ico-btn" data-rename-cancel title="Annuler" aria-label="Annuler">${icon('cross')}</button></div>`
        : `<h3>${esc(catLabel(c, k))}${s.manageActs ? ` <button type="button" class="link small ico-btn" data-rename="${k}" title="Renommer" aria-label="Renommer">${icon('pencil')}</button>` : ''}</h3>`}${s.manageActs
        ? (live(k).length ? live(k).map(a => `<div class="act manage"><span>${esc(a)}</span>
            <select class="cat-move" data-act-cat="${esc(a)}" aria-label="Catégorie de ${esc(a)}">${catsOf(c).map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${esc(catLabel(c, x))}</option>`).join('')}</select>
            ${s.actDel === a ? `<button type="button" class="link small danger" data-act-remove="${esc(a)}">Confirmer la suppression</button>` : `<button type="button" class="link small ico-btn" data-act-del="${esc(a)}" title="Supprimer" aria-label="Supprimer">${icon('trash')}</button>`}</div>`).join('')
          : `<p class="reserved">Catégorie vide : déplace-y des activités. <button type="button" class="link small ico-btn" data-cat-del="${k}" title="Supprimer la catégorie" aria-label="Supprimer la catégorie">${icon('trash')}</button></p>`)
        : live(k).filter(a => actAvailable(id, a)).map(a => actRow(a)).join('')}</div>`).join('')}
      ${s.manageActs ? `<div class="special-row new-cat"><input type="text" id="newcat-${id}" placeholder="Nouvelle catégorie (ex. : Loisirs)">
        <button type="button" class="btn" id="newcat-add-${id}">Créer</button></div>` : ''}
      ${canEdit(id) ? `<button type="button" class="link small manage-toggle ico-btn" id="manage-acts-${id}" title="${s.manageActs ? 'Terminer' : 'Gérer la liste d\'activités et les catégories'}" aria-label="${s.manageActs ? 'Terminer' : 'Gérer la liste d\'activités et les catégories'}">${icon(s.manageActs ? 'check' : 'gear')}</button>` : ''}
      ${s.specials.length ? `<div class="cat"><h3>Spéciales du jour</h3>${s.manageActs
        ? s.specials.map(a => `<div class="act manage"><span>${esc(a)}</span>${s.actDel === 'spe:' + a ? `<button type="button" class="link small danger" data-special-remove="${esc(a)}">Confirmer la suppression</button>` : `<button type="button" class="link small ico-btn" data-act-del="spe:${esc(a)}" title="Supprimer" aria-label="Supprimer">${icon('trash')}</button>`}</div>`).join('')
        : s.specials.map(a => actRow(a, true)).join('')}</div>` : ''}
      <h4 class="chrono-sub">Activité spéciale</h4>
      <div class="special-row"><input type="text" id="special-${id}" placeholder="Ex. : réception à l'ambassade">
        <button type="button" class="btn" id="add-${id}">Ajouter</button></div>
      <label class="check-inline"><input type="checkbox" id="keep-${id}"> L'ajouter aussi à la liste ${deName(c.name)}</label>
    </div>
    ${(n => `<div class="chrono-part"><h3 class="chrono-h">Nuit à venir</h3>
      ${isKhurdan(id) ? `<label class="act"><input type="checkbox" id="violet-${id}" ${s.violet ? 'checked' : ''}>${icon('cloth')}<span>A porté du violet</span></label>` : ''}
      ${nightChips(id, s.nightStates, 'data-next-night', !hasHot(id) ? '' : `
      <label class="act night"><input type="checkbox" id="hot-${id}" ${n.hot ? 'checked' : ''}>${icon('lips')}<span>Nuit chaude</span></label><!--hot-opts-->
      ${n.hot ? nightNoteInput(id, 'next', 'Nuit chaude', s.nightNotes?.['Nuit chaude']) : ''}
      ${blockedWith(id, n.partner) ? `<p class="reserved">${nameOf(n.partner)} travaille ce soir (jour de travail récurrent).</p>` : ''}
      ${n.partnerAway ? `<p class="reserved">${nameOf(n.partner)} était avec ${esc(whoLabel(n.partnerAway))} cette nuit.</p>` : ''}
      ${n.hot ? `<div class="place-list" role="group" aria-label="Avec qui ?">
          ${[...new Set([n.partner, ...loversOf(id)].filter(Boolean))].map(w => `<span class="with-chip"><button type="button" data-with="${esc(w)}" aria-pressed="${n.with === w}" ${blockedWith(id, w) ? `disabled title="${esc(whoLabel(w))} travaille ce soir"` : ''}>${icon('lips')}${esc(whoLabel(w))}</button>${loversOf(id).includes(w) ? `<button type="button" class="link small" data-lover-del="${esc(w)}" aria-label="Retirer ${esc(whoLabel(w))}">×</button>` : ''}</span>`).join('')}
        </div>
        <div class="special-row"><input type="text" id="lover-new-${id}" enterkeyhint="done" autocapitalize="words" placeholder="Nom d'un personnage ou d'un PNJ"><button type="button" class="btn" id="lover-add-${id}">Ajouter</button></div>
        ${loverMsg ? `<p class="reserved lover-msg">${esc(loverMsg)}</p>` : ''}
        ${isKhurdan(id) ? `<label class="check-inline"><input type="checkbox" id="shell-${id}" ${s.shell ? 'checked' : ''}>${icon('shell')}A offert un coquillage</label>` : ''}
        ${gotShell(id) ? `<p class="check-inline info">${icon('shell')}A reçu un coquillage au réveil <small>(offert par ${esc(nameOf(n.with))})</small></p>` : ''}
        ${n.with && isChar(n.with) ? `<p class="reserved">Cochée aussi sur la fiche ${deName(nameOf(n.with))}.</p>` : ''}
        ${n.isMan ? `<label class="check-inline"><input type="checkbox" id="protect-${id}" ${state[id].protect ? 'checked' : ''}>${icon('shield')}Monsieur se protège</label>`
          : n.with && isChar(n.with) && !isFem(n.with)
            ? `<p class="check-inline info">${icon('shield')}${nameOf(n.with)} ${state[n.with].protect ? 'se protège' : 'ne se protège pas'} <small>(indiqué sur sa fiche)</small></p>`
            : n.with && !isChar(n.with) ? `<label class="check-inline"><input type="checkbox" id="protect-pnj-${id}" ${pnjProtect(id, n.with) ? 'checked' : ''}>${icon('shield')}${esc(n.with)} se protège</label>` : ''}` : ''}
      `, 'Comment va se passer la nuit ?', n.hot ? 'Nuit chaude' + (n.with ? ' avec ' + whoLabel(n.with) : '') : '', '', s.nightNotes || {})}
    </div>`)(nightOf(id))}
    </section>
    <section class="trip-sec"><h2>Voyage</h2>
      <label class="act"><input type="checkbox" id="trip-${id}" ${s.trip ? 'checked' : ''}>${icon('route')}<span>${c.name} a voyagé aujourd'hui</span></label>
      ${s.trip ? `${['from', 'to'].map(leg => `<div class="leg"><h3>${leg === 'from' ? 'Départ' : 'Arrivée'}</h3>${picker(s.trip[leg], leg)}</div>`).join('')}
      <h3>Durée du voyage</h3>
      <div class="trip-row dur"><label><input type="number" min="0" max="240" inputmode="numeric" id="trip-h-${id}" value="${Math.floor((s.trip.minutes || 0) / 60) || ''}" placeholder="0"> h</label>
        <label><input type="number" min="0" max="59" step="5" inputmode="numeric" id="trip-m-${id}" value="${(s.trip.minutes || 0) % 60 || ''}" placeholder="0"> min</label></div>
      <h3>Mode de déplacement</h3>
      <div class="trip-row modes" role="group" aria-label="Mode de déplacement">${TRAVEL_MODES.map(m => `<label class="check-inline"><input type="checkbox" data-mode="${m}" ${s.trip.modes?.has(m) ? 'checked' : ''}> ${m}</label>`).join('')}</div>
      <h3>Motif du voyage</h3>
      <input type="text" id="trip-reason-${id}" placeholder="Ex. : affaires de la tribu, rendre visite à un ami…" value="${esc(s.trip.reason || '')}">` : ''}
    </section>
    ${workdaysBlock(id)}
    <section class="faits"><h2>Faits notoires</h2>
      <textarea id="faits-${id}" placeholder="Ce qui a marqué la journée ${deName(c.name)}…">${esc(s.faits || '')}</textarea></section>
    <section class="events-sec"><h2>Événements importants</h2>
      <p class="where">${icon('cake')}<span>${today} · ${eorzeaDate}</span></p>
      ${dayHighlights(c)}
      ${eventsBlock(c, true)}
    ${s.eventEdit ? `<div class="event-form">
        <h3>Nouvel événement</h3>
        <input type="text" id="ev-label-${id}" placeholder="Ex. : Fête de la Lune de la mésange">
        <label class="check-inline">Pour la catégorie
          <select id="ev-group-${id}">${c.groups.map(g => `<option value="${esc(g)}" ${g === s.eventGroup ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
        ${(members => members.length > 1 ? `<p class="reserved">Personnages non concernés (exil, absence…) :</p>
          <div class="place-list">${members.map(m => `<label class="check-inline"><input type="checkbox" data-ev-except="${m.id}"> ${m.name}</label>`).join('')}</div>` : '')(C.filter(m => m.groups.includes(s.eventGroup || c.groups[0])))}
        <div class="special-row"><button type="button" class="btn" id="ev-create-${id}">Créer l'événement</button><button type="button" class="link ico-btn" id="ev-cancel-${id}" title="Annuler" aria-label="Annuler">${icon('cross')}</button></div>
      </div>` : `<button type="button" class="link alert-add ico-btn" id="ev-add-${id}" title="Ajouter un événement de groupe" aria-label="Ajouter un événement de groupe">${icon('plus')}${icon('flag')}</button>`}
      ${(s.dayEvents || []).map((x, i) => `<p class="where">${icon('star')}<span>${esc(x)}</span><button type="button" class="link small" data-dayev-del="${i}" aria-label="Retirer">×</button></p>`).join('')}
      <div class="special-row"><input type="text" id="dayev-${id}" placeholder="Événement sur mesure (ex. : arrivée d'une caravane au Ralliement)"><button type="button" class="btn" id="dayev-add-${id}">Ajouter</button></div>
      <h3 class="chrono-sub">Moment marquant</h3>
      ${milestoneSection(id, true)}
    </section>
    ${arcsSection(id)}
    <section class="infos-sec"><h2>Informations supplémentaires</h2>
      <textarea id="infos-${id}" placeholder="Facultatif — utile pour les autres : un cheval libre à l'adoption chez les Khurdans, une annonce affichée…">${esc(s.infos || '')}</textarea></section>
    ${shotSection(id)}
    ${timeline}
    <button type="button" class="btn primary" id="done-${id}" ${s.done?'disabled':''}>${s.done ? '✓ Journée validée' : "J'ai terminé"}</button>
`;

  document.getElementById('mood-'+id).addEventListener('input', e => s.mood = e.target.value);
  document.getElementById('infos-'+id)?.addEventListener('input', e => s.infos = e.target.value);
  document.getElementById('faits-'+id)?.addEventListener('input', e => s.faits = e.target.value);
  document.getElementById('dayev-add-'+id)?.addEventListener('click', () => { const v = document.getElementById('dayev-'+id).value.trim(); if (!v) return; (s.dayEvents ||= []).push(v); renderChar(id); });
  document.querySelectorAll('[data-dayev-del]').forEach(b => b.addEventListener('click', () => { s.dayEvents.splice(+b.dataset.dayevDel, 1); renderChar(id); }));
  bindTabs(id); bindDaySections(id); bindMilestones(id);
  document.getElementById('alert-add-'+id)?.addEventListener('click', () => { s.alertEdit = true; renderChar(id); });
  document.getElementById('alert-save-'+id)?.addEventListener('click', () => {
    const v = document.getElementById('alert-text-'+id).value.trim(); if (!v) return;
    alerts[id] = v; s.alertEdit = false; renderChar(id);
  });
  document.getElementById('alert-off-'+id)?.addEventListener('click', () => { delete alerts[id]; renderChar(id); });
  document.querySelectorAll('[data-event]').forEach(cb => cb.addEventListener('change', e => { EVENTS.find(x => x.id === cb.dataset.event).today = e.target.checked; }));
  document.querySelectorAll('[data-event-end]').forEach(b => b.addEventListener('click', () => { EVENTS.find(x => x.id === b.dataset.eventEnd).active = false; renderChar(id); }));
  document.getElementById('ev-add-'+id)?.addEventListener('click', () => { s.eventEdit = true; s.eventGroup = c.groups[0]; renderChar(id); });
  document.getElementById('ev-cancel-'+id)?.addEventListener('click', () => { s.eventEdit = false; renderChar(id); });
  document.getElementById('ev-group-'+id)?.addEventListener('change', e => {
    const label = document.getElementById('ev-label-'+id).value; s.eventGroup = e.target.value; renderChar(id);
    document.getElementById('ev-label-'+id).value = label;
  });
  document.getElementById('ev-create-'+id)?.addEventListener('click', () => {
    const label = document.getElementById('ev-label-'+id).value.trim(); if (!label) return;
    const except = [...document.querySelectorAll('[data-ev-except]')].filter(x => x.checked).map(x => x.dataset.evExcept);
    EVENTS.push({ id:'ev-' + Date.now(), label, group: s.eventGroup || c.groups[0], except, active:true, today:true });
    s.eventEdit = false; renderChar(id);
  });
  // Mode voyage : partagé entre la section Lieux et l'activité « Voyage ».
  const setTrip = on => {
    if (on && !s.trip) {
      s.trip = { from:{ region: s.region || homeRegion(id), places: new Set(s.places) }, to:{ region:null, places: new Set() }, modes: new Set() };
    } else if (!on && s.trip) {
      s.trip = null;
    }
    renderChar(id);
  };
  document.querySelectorAll('[data-addregion]').forEach(b => b.addEventListener('click', () => {
    const r = b.dataset.addregion;
    c.regions = REGION_ORDER.filter(x => x === r || c.regions.includes(x));   // garde l'ordre habituel
    (c.added ||= new Set()).add(r);
    s.region = r; s.places = new Set(); renderChar(id);
  }));
  document.getElementById('rmregion-'+id)?.addEventListener('click', () => {
    const r = s.region;
    c.regions = c.regions.filter(x => x !== r); c.added.delete(r);
    s.region = null; s.places = new Set(); renderChar(id);
  });
  document.querySelectorAll('[data-mode]').forEach(cb => cb.addEventListener('change', e => {
    const m = cb.dataset.mode; (s.trip.modes ||= new Set()); e.target.checked ? s.trip.modes.add(m) : s.trip.modes.delete(m);
  }));
  document.getElementById('trip-'+id)?.addEventListener('change', e => setTrip(e.target.checked));
  const setDur = () => { const h = Math.max(0, +document.getElementById('trip-h-'+id).value || 0), m = Math.max(0, Math.min(59, +document.getElementById('trip-m-'+id).value || 0)); s.trip.minutes = h * 60 + m; };
  document.getElementById('trip-h-'+id)?.addEventListener('input', setDur);
  document.getElementById('trip-m-'+id)?.addEventListener('input', setDur);
  document.getElementById('trip-reason-'+id)?.addEventListener('input', e => { s.trip.reason = e.target.value.trim(); });
  const setLegRegion = (leg, r) => { const L = s.trip[leg]; L.region = r || null; L.zone = null; L.places = new Set(); renderChar(id); };
  document.getElementById('tripfrom-'+id)?.addEventListener('change', e => setLegRegion('from', e.target.value));
  document.getElementById('tripto-'+id)?.addEventListener('change', e => setLegRegion('to', e.target.value));
  document.querySelectorAll('[data-region]').forEach(b => b.addEventListener('click', () => {
    const r = b.dataset.region, leg = b.dataset.leg;
    if (leg) return setLegRegion(leg, s.trip[leg].region === r ? null : r);
    s.region = s.region === r ? null : r; s.zone = null;
    s.places = new Set([...s.places].filter(pl => PLACE_REGION[pl] === s.region && !ZONE_OF[pl]));
    renderChar(id);
  }));
  document.querySelectorAll('[data-zone]').forEach(b => b.addEventListener('click', () => {
    const T = b.dataset.leg ? s.trip[b.dataset.leg] : s, z = b.dataset.zone;
    T.zone = T.zone === z ? null : z;
    // Eorzea : les lieux déjà cochés dans les autres zones restent ; ailleurs, une seule zone par jour.
    if (!(T === s && MULTI_ZONE.includes(T.region))) T.places = new Set([...T.places].filter(pl => ZONE_OF[pl] === T.zone));
    renderChar(id);
  }));
  document.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => {
    const pl = b.dataset.place, set = b.dataset.leg ? s.trip[b.dataset.leg].places : s.places;
    set.has(pl) ? set.delete(pl) : set.add(pl); renderChar(id);
  }));
  document.querySelectorAll('[data-contract]').forEach(i => i.addEventListener('change', () => {
    const f = i.dataset.contract, v = i.value.trim(), k = CONTRACTS[id] ||= { start: isoDay(rpDay) };
    if (f === 'days') k.days = v ? Math.max(1, Math.min(60, Math.round(+v))) : null;
    else if (f === 'start') k.start = v && v <= isoDay(rpDay) ? v : isoDay(rpDay);
    else k[f] = v;
    if (!activeContract(id)) k.days = dayIndex(k);   // un début trop ancien prolonge la durée jusqu'à aujourd'hui
    renderChar(id); }));
  document.getElementById('contract-end-'+id)?.addEventListener('click', () => { CONTRACTS[id].days = dayIndex(CONTRACTS[id]); renderChar(id); });
  document.querySelectorAll('[data-redraw]').forEach(b => b.addEventListener('click', () => { const l = b.dataset.redraw; (s.details ||= {})[l] = drawFor(l, s.details[l]); renderChar(id); }));
  document.querySelectorAll('[data-detail]').forEach(i => i.addEventListener('change', () => { (s.details ||= {})[i.dataset.detail] = i.value.trim(); renderChar(id); }));
  document.getElementById('hot-'+id)?.addEventListener('change', e => { setNight(id, e.target.checked); if (!e.target.checked && s.nightNotes) delete s.nightNotes['Nuit chaude']; if (e.target.checked && calmBy[id]) setCalm(id, false); renderChar(id); });
  document.querySelectorAll('[data-next-night]').forEach(b => b.addEventListener('change', () => {
    const x = b.dataset.nextNight;
    if (x === 'Nuit calme') { setCalm(id, !(calmBy[id] || s.nightStates.has(x))); return renderChar(id); }
    if (s.nightStates.has(x)) { s.nightStates.delete(x); if (s.nightNotes) delete s.nightNotes[x]; }
    else { NIGHT_EXCL.filter(g => g.includes(x)).flat().forEach(y => s.nightStates.delete(y)); s.nightStates.add(x); }
    renderChar(id);
  }));
  // Nuit précédente : enregistrée sur la journée d'hier (même nuit)
  const prevStates = () => new Set(prevNight(id).states);
  document.querySelectorAll('[data-night-note][data-night-scope="next"]').forEach(i => i.addEventListener('input', () => { (s.nightNotes ||= {})[i.dataset.nightNote] = i.value.trim(); }));
  document.querySelectorAll('[data-night-note][data-night-scope="prev"]').forEach(i => i.addEventListener('change', () => {
    s.prevEdit = true; setPrev(id, { nightNotes: { ...prevNight(id).notes, [i.dataset.nightNote]: i.value.trim() } }); }));
  document.getElementById('prev-edit-'+id)?.addEventListener('click', () => { s.prevEdit = true; renderChar(id); });
  document.getElementById('prev-done-'+id)?.addEventListener('click', () => { s.prevEdit = false; renderChar(id); });
  document.getElementById('prev-hot-'+id)?.addEventListener('change', e => {
    const st = prevStates(); if (e.target.checked) st.delete('Nuit calme');
    s.prevEdit = true; setPrev(id, { night: { hot: e.target.checked, with: e.target.checked ? (partnerOf(id) || null) : null }, nightStates: [...st] }); renderChar(id);
  });
  document.getElementById('prev-with-'+id)?.addEventListener('change', e => { setPrev(id, { night: { hot: true, with: e.target.value || null } }); renderChar(id); });
  document.querySelectorAll('[data-prev-night]').forEach(b => b.addEventListener('change', () => {
    const x = b.dataset.prevNight, st = prevStates(), patch = {};
    if (st.has(x)) { st.delete(x); const nn = { ...prevNight(id).notes }; if (nn[x]) { delete nn[x]; patch.nightNotes = nn; } if (x === 'Nuit calme') patch.calmWith = null; }
    else { NIGHT_EXCL.filter(g => g.includes(x)).flat().forEach(y => st.delete(y)); st.add(x); if (x === 'Nuit calme') { patch.calmWith = partnerOf(id) || null; if (prevEntry(id)?.night?.hot) patch.night = { hot: false, with: null }; } }
    s.prevEdit = true; setPrev(id, { ...patch, nightStates: [...st] }); renderChar(id);
  }));
  document.querySelectorAll('[data-workday]').forEach(b => b.addEventListener('click', () => { const d = +b.dataset.workday, w = WORKDAYS[id]; w.has(d) ? w.delete(d) : w.add(d); renderChar(id); }));
  document.querySelectorAll('[data-with]').forEach(b => b.addEventListener('click', () => { setNight(id, true, b.dataset.with); renderChar(id); }));
  const pickCalm = (scope, w) => {
    if (scope === 'next') setCalm(id, true, w);
    else { s.prevEdit = true; setPrev(id, { calmWith: w || null }); }
    renderChar(id);
  };
  document.querySelectorAll('[data-calm-with]').forEach(b => b.addEventListener('click', () => pickCalm(b.dataset.calmScope, b.dataset.calmWith)));
  document.querySelectorAll('[data-calm-select]').forEach(sel => sel.addEventListener('change', () => { if (sel.value) pickCalm(sel.dataset.calmSelect, sel.value); }));
  // Ajout d'un amant : bouton « Ajouter » ou touche Entrée du clavier (téléphone compris).
  const addLover = (raw, alsoTonight) => {
    const v = (raw || '').trim(); if (!v) return;
    const who = charByName(v) || v;
    // Une nuit chaude ne se coche qu'avec son ou sa partenaire, ou avec un PNJ : jamais avec un autre personnage du groupe.
    if (isChar(who) && who !== partnerOf(id)) { state[id].loversOpen = true; state[id].loverMsg = `${nameOf(who)} est un personnage du groupe : seul un PNJ peut être ajouté ici.`; renderChar(id); return; }
    if (who !== id && !loversOf(id).includes(who) && who !== partnerOf(id)) loversOf(id).push(who);
    if (alsoTonight) setNight(id, true, who);
    state[id].loversOpen = true; state[id].loverMsg = `${whoLabel(who)} ajouté${isChar(who) && isFem(who) ? 'e' : ''}${alsoTonight ? ' et choisi' + (isChar(who) && isFem(who) ? 'e' : '') + ' pour cette nuit' : ''}.`;
    renderChar(id);
  };
  const onEnter = (el, fn) => el?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fn(); } });
  const loverEl = document.getElementById('lover-new-'+id);
  document.getElementById('lover-add-'+id)?.addEventListener('click', () => addLover(loverEl.value, false));
  onEnter(loverEl, () => addLover(loverEl.value, false));
  document.querySelector('.lovers')?.addEventListener('toggle', e => { state[id].loversOpen = e.target.open; });
  document.querySelectorAll('[data-lover-del]').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.loverDel; LOVERS[id] = loversOf(id).filter(x => x !== l);
    if (isChar(l)) LOVERS[l] = loversOf(l).filter(x => x !== id);
    state[id].loversOpen = true; renderChar(id);
  }));
  document.getElementById('violet-'+id)?.addEventListener('change', e => { s.violet = e.target.checked; renderChar(id); });
  document.getElementById('rp-'+id)?.addEventListener('change', e => { setRp(id, e.target.checked, partnerOf(id)); renderNav(); renderChar(id); });
  document.getElementById('rp-with-'+id)?.addEventListener('change', e => { setRp(id, true, e.target.value); renderNav(); renderChar(id); });
  document.getElementById('shell-'+id)?.addEventListener('change', e => { s.shell = e.target.checked; renderChar(id); });
  document.getElementById('protect-'+id)?.addEventListener('change', e => setProtect(id, e.target.checked));
  document.getElementById('protect-pnj-'+id)?.addEventListener('change', e => { lastProtect['pnj:' + id + ':' + nightOf(id).with] = e.target.checked; if (e.target.checked) dropNews(pairKeys(id, nightOf(id).with).slice(1)); checkRisk(id); });
  document.getElementById('addplace-'+id)?.addEventListener('click', () => {
    const v = document.getElementById('place-'+id).value.trim(); if (!v || !s.region) return;
    PLACE_REGION[v] ||= s.region; if (s.zone) ZONE_OF[v] ||= s.zone;
    if (!c.places.includes(v)) { c.places.push(v); (c.customPlaces ||= []).push({ name: v, region: s.region, zone: s.zone || null }); }
    s.places.add(v); renderChar(id);
  });
  document.getElementById('wx-'+id)?.addEventListener('change', e => { weatherOn[HOME_OF[id]] = e.target.checked; renderChar(id); });
  document.querySelectorAll('[data-hunt-mode]').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.huntMode; s.huntSet ||= {};
    if (b.dataset.v === 'draw') delete s.huntSet[l];
    else if (!Array.isArray(s.huntSet[l])) s.huntSet[l] = (huntFor(id, l)?.catches || []).map(x => ({ ...x }));   // part du tirage, à modifier
    renderChar(id);
  }));
  document.querySelectorAll('[data-hunt-add]').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.huntAdd, row = b.closest('.special-row');
    const name = row.querySelector('[data-hunt-name]').value.trim(), qty = Math.max(1, +row.querySelector('[data-hunt-qty]').value || 1); if (!name) return;
    const list = (s.huntSet ||= {})[l] ||= [], same = list.find(x => x.name.toLowerCase() === name.toLowerCase());
    same ? same.qty += qty : list.push({ name, qty }); renderChar(id);
  }));
  document.querySelectorAll('[data-hunt-del]').forEach(b => b.addEventListener('click', () => { s.huntSet[b.dataset.huntDel].splice(+b.dataset.i, 1); renderChar(id); }));
  document.querySelectorAll('[data-act]').forEach(cb => cb.addEventListener('change', e => {
    const l = e.target.dataset.act;
    if (l === 'Voyage') return setTrip(e.target.checked);
    if (l === CONTRACT_ACT) { s.contractOff = !e.target.checked;
      if (e.target.checked && !activeContract(id)) CONTRACTS[id] = { start: isoDay(rpDay) };
      if (!e.target.checked && CONTRACTS[id]?.start === isoDay(rpDay)) delete CONTRACTS[id]; }   // contrat créé par erreur aujourd'hui
    if (e.target.checked) { s.checked.add(l); if (!s.slots[l] && guessSlot(l)) s.slots[l] = [...guessSlot(l)]; if (RANDOM_ACTS[l] && !s.details?.[l]) (s.details ||= {})[l] = drawFor(l); }
    else { s.checked.delete(l); projUncheck(id, l); delete s.slots[l]; clearWith(id, l); if (RANDOM_ACTS[l] && s.details) delete s.details[l]; if (s.huntSet) delete s.huntSet[l]; }
    renderChar(id);
  }));
  document.querySelectorAll('[data-join-from]').forEach(b => b.addEventListener('click', () => { joinAct(id, b.dataset.joinFrom, b.dataset.joinAct); renderChar(id); }));
  document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', () => {
    setWith(id, b.dataset.shareAct, b.dataset.share, b.getAttribute('aria-pressed') !== 'true'); renderChar(id);
  }));
  document.querySelectorAll('details[data-with-fold]').forEach(d => d.addEventListener('toggle', () => { const k = id + ':' + d.dataset.withFold; d.open ? withOpen.add(k) : withOpen.delete(k); }));
  document.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.for;
    const cur = new Set(s.slots[l] || []), id2 = b.dataset.slot;
    cur.has(id2) ? cur.delete(id2) : cur.add(id2);
    s.slots[l] = SLOTS.map(x => x.id).filter(x => cur.has(x));
    if (s.slots[l].length) lastSlot[l] = s.slots[l]; else delete s.slots[l];
    renderChar(id);
  }));
  document.getElementById('manage-acts-'+id)?.addEventListener('click', () => { s.manageActs = !s.manageActs; s.renaming = null; renderChar(id); });
  document.querySelectorAll('details[data-night-fold]').forEach(d => d.addEventListener('toggle', () => setNightOpen(d.dataset.nightFold, d.open)));
  document.querySelectorAll('details[data-fold]').forEach(d => d.addEventListener('toggle', () => setFolded(id, d.dataset.fold, !d.open)));
  document.querySelectorAll('[data-fold-all]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('details[data-fold]').forEach(d => { setFolded(id, d.dataset.fold, b.dataset.foldAll === '1'); d.open = b.dataset.foldAll !== '1'; });
  }));
  document.querySelectorAll('[data-act-cat]').forEach(sel => sel.addEventListener('change', () => { moveAct(c, sel.dataset.actCat, sel.value); renderChar(id); }));
  document.querySelectorAll('[data-rename]').forEach(b => b.addEventListener('click', () => { s.renaming = b.dataset.rename; renderChar(id); document.getElementById('rename-'+id)?.focus(); }));
  document.querySelectorAll('[data-rename-cancel]').forEach(b => b.addEventListener('click', () => { s.renaming = null; renderChar(id); }));
  const renameOk = k => {
    const v = document.getElementById('rename-'+id).value.trim(); if (!v) return;
    if (catsOf(c).some(x => x !== k && catLabel(c, x).toLowerCase() === v.toLowerCase())) return;
    renameCat(c, k, v); s.renaming = null; renderChar(id);
  };
  document.querySelectorAll('[data-rename-ok]').forEach(b => b.addEventListener('click', () => renameOk(b.dataset.renameOk)));
  document.getElementById('rename-'+id)?.addEventListener('keydown', e => { if (e.key === 'Enter') renameOk(s.renaming); });
  document.querySelectorAll('[data-cat-del]').forEach(b => b.addEventListener('click', () => { c.customCats = (c.customCats || []).filter(x => x.key !== b.dataset.catDel); renderChar(id); }));
  document.getElementById('newcat-add-'+id)?.addEventListener('click', () => {
    const v = document.getElementById('newcat-'+id).value.trim(); if (!v) return;
    if (catsOf(c).some(k => catLabel(c, k).toLowerCase() === v.toLowerCase())) return;
    (c.customCats ||= []).push({ key: 'cat-' + Date.now().toString(36), label: v }); renderChar(id);
  });
  document.querySelectorAll('[data-act-remove]').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.actRemove; s.actDel = null;
    // Définitif : retirée de la liste (et des activités ajoutées) ; masquée pour de bon si elle vient de la fiche de base.
    c.removedActs.add(l); pullAct(c, l); c.addedActs = (c.addedActs || []).filter(x => x !== l); if (c.actCat) delete c.actCat[l];
    s.checked.delete(l); delete s.slots[l]; renderChar(id); }));
  document.querySelectorAll('[data-special-remove]').forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.specialRemove; s.actDel = null; s.specials = s.specials.filter(x => x !== l); s.checked.delete(l); delete s.slots[l]; renderChar(id); }));
  document.querySelectorAll('[data-act-del]').forEach(b => b.addEventListener('click', () => { s.actDel = b.dataset.actDel; renderChar(id); }));
  document.getElementById('add-'+id).addEventListener('click', () => {
    const inp = document.getElementById('special-'+id), v = inp.value.trim(); if (!v) return;
    if (document.getElementById('keep-'+id).checked) { c.removedActs?.delete(v); (c.acts.quotidien ||= []).push(v); (c.addedActs ||= []).push(v); }
    else s.specials.push(v);
    s.checked.add(v); renderChar(id);
  });
  document.getElementById('done-'+id).addEventListener('click', () => { s.done = true; s.doneAt ??= Date.now(); huntFreeze(id); huntLedgerSync(); renderNav(); renderChar(id); window.RP_SYNC?.saveNow(); window.RP_DISCORD?.send(id); });
}

function go(id) { resetSpacer(); lastPage = null; current = id; renderNav(); if (id !== 'home') fxOff(); id === 'home' ? renderHome() : id === 'events' ? renderEvents() : id === 'iloh' ? renderIloh() : id === 'search' ? renderSearch() : id === 'projets' ? renderProjects() : id === 'tableau' ? renderBoard() : id === 'evjour' ? renderEvDay() : id === 'shagai' ? renderShagai() : id === 'logistique' ? renderLogi() : id === 'potions' ? renderPotions() : id === 'chasse' ? renderMaster() : id === 'steppe' ? renderSteppe() : id === 'battues' ? renderBattues() : renderChar(id); window.scrollTo({ top:0 }); if (joinRepostIds.has(id)) joinRepost(id); }
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-wrap-open]'); if (!b) return;
  const id = b.dataset.wrapOpen; Object.assign(state[id], { view: 'history', wrap: true });
  b.disabled = true;
  if (window.RP_SYNC) { await RP_SYNC.loadYear(wrapYear()); Object.keys(hotDuoCache).forEach(k => delete hotDuoCache[k]); }
  go(id);
});
document.addEventListener('click', e => { if (e.target.closest('#signout')) window.RP_SYNC?.signOut(); });
document.addEventListener('click', e => {
  const sm = e.target.closest('.news-day summary'); if (sm) { newsDayOpen = !sm.parentElement.open; return; }
  if (e.target.closest('#news-read')) { myNews().forEach(n => n.read = true); go(current); return; }
  const b = e.target.closest('.news [data-go]'); if (b) myNews().filter(n => n.charId === b.dataset.go).forEach(n => n.read = true);
});
document.getElementById('nav-players').innerHTML = [['all', 'Tous'], ...PLAYERS.filter(p => C.some(c => c.player === p.id)).map(p => [p.id, p.name])]
  .map(([k, n]) => `<button type="button" id="f-${k}" data-f="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join('');
document.getElementById('nav-groups').innerHTML = [['all', 'Tous'], ...GROUPS.filter(g => C.some(c => c.groups.includes(g))).map(g => [g, g])]
  .map(([k, n]) => `<button type="button" id="g-${k === 'all' ? 'all' : k.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase()}" data-g="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join('');
document.querySelectorAll('.nav-filter button').forEach(b => b.addEventListener('click', () => {
  const row = b.dataset.f ? '[data-f]' : '[data-g]';
  if (b.dataset.f) filter = b.dataset.f; else groupFilter = b.dataset.g;
  document.querySelectorAll('.nav-filter button' + row).forEach(x => x.setAttribute('aria-pressed', x === b));
  if (!['home', 'events', 'iloh', 'search', 'projets', 'tableau', 'evjour', 'shagai', 'logistique', 'potions', 'chasse', 'steppe', 'battues'].includes(current) && !C.some(c => c.id === current && shown(c))) current = 'home';
  go(current);
}));
initPlaces();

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
const dayOf = () => enc({ calm: calmBy, weather: weatherOn, rp: rpPlayed });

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
  if ('weather' in d) replaceObj(weatherOn, d.weather);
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
  applyShot: (id, img) => { SHOTS[id] = img || null; },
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
  applyNews: list => {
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

// ---------- Discord : un embed par journée validée, avec l'image du récap ----------
// L'adresse du webhook n'est pas dans le code public : elle est rangée dans Firestore (shared/discord),
// lisible par les joueurs et réglée par l'admin. Un seul salon commun pour tout le groupe.
// Un message par personnage et par jour ; revalider le même jour met à jour le message existant.
const APP_URL = 'https://nonomisu.github.io/khurdan/';
const TEXT_GLYPH = {};   // glyphes dessinés (SVG) : équivalent texte pour Discord
const glyphText = t => TEXT_GLYPH[Object.keys(THEMES).find(k => THEMES[k] === t)] || (String(t.glyph).startsWith('<') ? '◆' : t.glyph);
const discordState = {};   // id → 'sending' | 'sent' | 'error'
const SLOT_ORDER = ['aube', 'matin', 'midi', 'aprem', 'soir', 'nuit'];
const clip = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

// Embed : le nom du personnage et la date en titre (lien vers la fiche), puis l'image du récap.
// Bande de couleur : celle du joueur (config PLAYERS).
const PLAYER_COLOR = Object.fromEntries(PLAYERS.map(p => [p.id, parseInt(p.color.slice(1), 16)]));
const embedFor = id => {
  const c = C.find(x => x.id === id), t = THEMES[c.theme];
  return {
    title: `${glyphText(t)} ${c.name}${c.surname ? ' ' + c.surname : ''} — ${today}`,
    url: `${APP_URL}?fiche=${id}&jour=${isoDay(rpDay)}`,
    color: PLAYER_COLOR[c.player],
    image: { url: 'attachment://recap.png' },
  };
};
// Libellé d'activité avec ses précisions (chasse, contrat, visite…), comme dans le résumé.
const dispLabelOf = (id, l) => {
  const s = state[id];
  if (l === CONTRACT_ACT && activeContract(id)) return l + contractText(activeContract(id));
  if (s.details?.[l] && (DETAIL_ACTS[l] || RANDOM_ACTS[l])) return `${l} : ${s.details[l]}`;
  const h = huntFor(id, l); if (h) return `${l} (${huntText(h)})`;
  return l;
};

const recapBlob = async (pixelRatio = 2, card = document.querySelector('#view .recap')) => {
  if (!card) throw new Error('récap introuvable');
  const h2i = await loadH2I(); await document.fonts.ready;
  const bg = getComputedStyle(card).getPropertyValue('--bg').trim() || '#111';
  card.classList.add('capturing');
  try { return await h2i.toBlob(card, { pixelRatio, backgroundColor: bg, cacheBust: true }); }
  finally { card.classList.remove('capturing'); }
};

// Salon commun : shared/discord → webhook.
const hookFor = () => window.RP_DISCORD.webhook || null;
const anyHook = () => !!window.RP_DISCORD.webhook;
// Envoi (ou mise à jour, si le message existe déjà) du récap d'un personnage sur le salon commun.
const postRecap = async (c, blob, prev) => {
  const hook = hookFor();
  const payload = { username: `${c.name} · Iloh Khurdan`, avatar_url: APP_URL + 'icon-512.png', embeds: [embedFor(c.id)],
    attachments: [{ id: 0, filename: 'recap.png' }] };
  const form = () => { const f = new FormData(); f.append('payload_json', JSON.stringify(payload)); f.append('files[0]', blob, 'recap.png'); return f; };
  let res = prev ? await fetch(`${hook}/messages/${prev}`, { method: 'PATCH', body: form() }) : null;
  // Nouveau message seulement s'il n'y en a pas encore, ou si l'ancien a été supprimé (404). Une autre erreur
  // (Discord surchargé, réseau coupé…) ne doit jamais créer un doublon : on réessaiera plus tard.
  if (res && !res.ok && res.status !== 404) throw new Error('Discord ' + res.status);
  if (!res || !res.ok) res = await fetch(`${hook}?wait=true`, { method: 'POST', body: form() });
  if (!res.ok) throw new Error('Discord ' + res.status);
  return (await res.json().catch(() => null))?.id || null;
};
// Récap d'une fiche dessiné hors de l'écran, en vue publique (sans nuit chaude) : l'image est toujours celle du personnage
// validé, même si le joueur ouvre une autre page pendant l'envoi. Couleurs du personnage recopiées sur le cadre caché.
const recapAside = id => {
  const view = document.getElementById('view'), s = state[id], old = { cls: root.className, view: s.view, pub: publicView };
  const host = document.createElement('div'), tmp = document.createElement('div'); host.setAttribute('aria-hidden', 'true'); host.inert = true;
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${view.offsetWidth}px;pointer-events:none`;
  tmp.className = view.className; host.append(tmp); view.before(host);
  view.removeAttribute('id'); tmp.id = 'view';
  try {
    publicView = true; s.view = 'day'; renderCharNow(id);
    const names = new Set(), walk = rules => { for (const r of rules) { if (r.style) for (const n of r.style) if (n.startsWith('--')) names.add(n); if (r.cssRules?.length) walk(r.cssRules); } };
    for (const sh of document.styleSheets) try { walk(sh.cssRules); } catch {}   // feuilles d'un autre site : illisibles
    const css = getComputedStyle(root); names.forEach(n => { const v = css.getPropertyValue(n); if (v) host.style.setProperty(n, v); });
    host.style.color = 'var(--text)';
  } finally { tmp.removeAttribute('id'); view.id = 'view'; publicView = old.pub; s.view = old.view; root.className = old.cls; }
  tmp.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  return { card: tmp.querySelector('.recap'), end: () => host.remove() };
};
const sendDiscord = async id => {
  if (window.RP_TEST_COPY) return;   // copie de test : rien n'est envoyé
  const hook = hookFor(C.find(x => x.id === id)?.player);
  if (!hook || !owns(id) || !state[id].done) return;
  discordState[id] = 'sending'; if (current === id) rerender();
  let aside = null;
  try {
    aside = recapAside(id);
    await new Promise(r => setTimeout(r, 300));          // laisse les images du récap se charger
    const c = C.find(x => x.id === id);
    const blob = await recapBlob(2, aside.card);
    const msgId = await postRecap(c, blob, state[id].discordMsg);
    if (msgId) state[id].discordMsg = msgId;
    discordState[id] = 'sent';
    window.RP_SYNC?.save();
  } catch (e) { console.error(e); discordState[id] = 'error'; }
  finally { aside?.end(); }
  if (current === id) rerender();
};

window.RP_DISCORD = {
  webhook: null,
  send: id => sendDiscord(id),
  status: id => !hookFor(C.find(x => x.id === id)?.player) ? '' : ({
    sending: ' · Envoi sur Discord…',
    sent: ' · Envoyé sur Discord',
    error: ' · Échec de l\'envoi sur Discord <button type="button" class="link" data-discord-retry="' + id + '">Réessayer</button>',
  })[discordState[id]] || (state[id].discordMsg ? ' · Envoyé sur Discord' : ''),
  // Réglage (admin uniquement) : le webhook du salon commun.
  settingsHtml: () => `<details class="discord-set"><summary>${icon('bell')}Discord ${anyHook() ? '· relié ✓' : '· à relier'}</summary>
    <p class="reserved">Adresse du webhook du salon commun (Paramètres du salon → Intégrations → Webhooks → Copier l'URL du webhook).</p>
    <label class="hook-row"><span>Salon des fiches${anyHook() ? ' ✓' : ''}</span>
    <div class="special-row"><input type="url" id="discord-hook-commun" placeholder="https://discord.com/api/webhooks/…" value="${anyHook() ? '••••••••' : ''}">
    <button type="button" class="btn" data-discord-save="commun">Enregistrer</button></div></label>
    <p class="reserved" id="discord-msg"></p></details>`,
};
document.addEventListener('click', async e => {
  const r = e.target.closest('[data-discord-retry]'); if (r) return sendDiscord(r.dataset.discordRetry);
  const sv = e.target.closest('[data-discord-save]'); if (!sv) return;
  const pl = sv.dataset.discordSave, v = document.getElementById('discord-hook-' + pl).value.trim(), msg = document.getElementById('discord-msg');
  if (!/^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(v)) { msg.textContent = 'Cette adresse ne ressemble pas à un webhook Discord.'; return; }
  try {
    const t = await fetch(v); if (!t.ok) throw new Error();
    await window.RP_SYNC.setWebhook(v); window.RP_DISCORD.webhook = v;
    msg.textContent = 'Webhook enregistré : les prochaines fiches partiront sur ce salon.';
  } catch { msg.textContent = 'Discord ne reconnaît pas ce webhook. Vérifie l\'adresse copiée.'; }
});

// Lien direct depuis Discord : ?fiche=tamachag&jour=AAAA-MM-JJ
const openFromLink = () => {
  try {
    const q = new URLSearchParams(location.search), id = q.get('fiche'), jour = q.get('jour');
    // Notification d'un événement : ?evenements=AAAA-MM-JJ ouvre le calendrier des événements sur ce jour.
    // Notification d'un projet : ?projets ouvre la page des projets.
    if (q.has('tableau')) { go('tableau'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('projets')) { go('projets'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('steppe')) { go('steppe'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('chasse')) { go('chasse'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('potions')) { go('potions'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('logistique')) { go('logistique'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('shagai')) { shView.focus = q.get('shagai') || null; go('shagai'); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('evenement')) { openEvDay(q.get('evenement')); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (q.has('evenements')) { openEventsOn(q.get('evenements')); history.replaceState(null, '', location.pathname + location.hash); return true; }
    if (!id || !C.some(c => c.id === id)) return false;
    if (jour && jour !== isoDay(rpDay)) {
      const [y, m, d] = jour.split('-').map(Number);
      Object.assign(state[id], { view: 'history', cal: { y, m: m - 1 }, calSel: new Date(y, m - 1, d) });
    }
    history.replaceState(null, '', location.pathname + location.hash);
    go(id); return true;
  } catch { return false; }
};

// ---------- Wraps de l'année : envoyés une seule fois, à la première ouverture de l'appli à partir du 28 décembre ----------
// Chaque wrap est affiché comme dans l'onglet Historique, converti en image et posté sur le webhook du salon.
// Un verrou dans Firestore (shared/wraps-AAAA) empêche plusieurs appareils de les envoyer en double ;
// s'il est interrompu (appli fermée), le prochain lancement reprend où il s'était arrêté, 10 minutes plus tard.
// Test : avec l'aperçu secret (#apercu-wrap), l'admin peut les envoyer sur un autre salon, sans toucher au verrou.
const wrapDayReal = () => wrapOpenNow();
const pause = ms => new Promise(r => setTimeout(r, ms));
const secretPreview = () => { try { return location.hash === '#apercu-wrap'; } catch { return false; } };
const HOOK_RE = /^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

// Écran affiché pendant l'envoi (les fiches défilent derrière pour être photographiées).
const wrapOverlay = txt => {
  let o = document.getElementById('wrap-sending');
  if (txt == null) { o?.remove(); return; }
  if (!o) {
    o = document.createElement('div'); o.id = 'wrap-sending';
    o.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:2rem;text-align:center;background:#14161c;color:#d4af6a;font:500 1.05rem/1.5 Georgia,serif';
    document.body.appendChild(o);
  }
  o.textContent = txt;
};
const wrapBlob = async ratio => {
  const card = document.querySelector('#view article.wrap'); if (!card) throw new Error('wrap introuvable');
  const h2i = await loadH2I(); await document.fonts.ready;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#111';
  return h2i.toBlob(card, { pixelRatio: ratio, backgroundColor: bg, cacheBust: true });
};
// Envoi d'un message avec image ; respecte la limite de débit de Discord (code 429).
const postHook = async (hook, payload, blob, name) => {
  for (let i = 0; i < 5; i++) {
    const f = new FormData(); f.append('payload_json', JSON.stringify(payload)); f.append('files[0]', blob, name);
    const res = await fetch(`${hook}?wait=true`, { method: 'POST', body: f });
    if (res.status === 429) { const j = await res.json().catch(() => ({})); await pause((j.retry_after || 2) * 1000 + 300); continue; }
    if (!res.ok) throw new Error('Discord ' + res.status);
    return (await res.json().catch(() => null))?.id || 'ok';
  }
  throw new Error('Discord : trop de requêtes');
};

// Wraps de l'Iloh : d'abord l'année de la tribu, puis le wrap de chaque Khurdan (images figées, sans quiz ni rien d'intime).
const sendWraps = async ({ hook, sent = {}, test = false }) => {
  const y = wrapYear(), sim = simulateWrapDay;
  const label = test ? 'Test des wraps' : `Les wraps ${y} partent sur Discord`;
  wrapOverlay(label + '…');
  try {
    if (window.RP_SYNC) await RP_SYNC.loadYear(y);
    simulateWrapDay = true;                                     // le test peut avoir lieu avant le 28 décembre
    const list = ['tribe', ...IW.tribe().filter(c => IW.has(c.id)).map(c => c.id)];
    let n = 0;
    for (const k of list) {
      n++;
      if (sent[k]) continue;
      wrapOverlay(`${label}… ${n} / ${list.length}`);
      let blob = await IW.shot(k, 2);
      if (blob.size > 9.5e6) blob = await IW.shot(k, 1.2);        // limite de Discord : 10 Mo par fichier
      if (blob.size > 9.5e6) blob = await IW.shot(k, .8);
      const c = k !== 'tribe' && C.find(x => x.id === k);
      const payload = { username: c ? `${c.name} · Iloh Khurdan` : 'Iloh Khurdan', avatar_url: APP_URL + 'icon-512.png',
        embeds: [{ title: `${test ? '[Test] ' : ''}${c ? `${glyphText(THEMES[c.theme])} ${c.name}${c.surname ? ' ' + c.surname : ''} — L'année ${y}` : `▼ L'année ${y} de l'Iloh`}`,
          url: c ? `${APP_URL}?fiche=${c.id}` : APP_URL, color: c ? PLAYER_COLOR[c.player] : 0xb9785a, image: { url: 'attachment://wrap.png' } }],
        attachments: [{ id: 0, filename: 'wrap.png' }] };
      const msg = await postHook(test ? hook : hookFor(), payload, blob, 'wrap.png');
      if (!test) await RP_SYNC.wrapSent(y, k, msg);
      await pause(1200);
    }
    return list.length;
  } finally {
    simulateWrapDay = sim; wrapOverlay(null);
  }
};

let wrapsRunning = false;
// Décembre 2026 : plus d'envoi des wraps sur Discord (décision de Nono) ; le wrap se découvre seulement dans l'appli.
const WRAPS_TO_DISCORD = false;
const autoWraps = async () => {
  if (!WRAPS_TO_DISCORD || window.RP_TEST_COPY) return;
  if (wrapsRunning || !anyHook() || !wrapDayReal() || !window.RP_SYNC?.wrapClaim) return;
  wrapsRunning = true;
  try {
    const y = wrapYear(), sent = await RP_SYNC.wrapClaim(y);
    if (!sent) { wrapsChecked = true; return; }   // déjà envoyés, ou envoi en cours sur l'autre appareil
    await sendWraps({ sent });
    await RP_SYNC.wrapDone(y); wrapsChecked = true;
  } catch (e) { console.error('Wraps :', e); }
  finally { wrapsRunning = false; }
};
window.RP_DISCORD.autoWraps = autoWraps;
// Ouverture à l'heure dite : une page déjà ouverte affiche le wrap et lance l'envoi Discord sans être rechargée
// (vérifié toutes les 30 secondes ; une fois l'envoi fait ou pris par un autre appareil, plus rien).
let wrapsChecked = false, wrapWasOpen = wrapOpenNow();
setInterval(() => { const r = wrapOpenNow(); if (r !== wrapWasOpen) { wrapWasOpen = r; rerender(); }
  if (r && WRAPS_TO_DISCORD && !wrapsChecked && !window.RP_TEST_COPY) autoWraps(); }, 30000);

// ---------- Fiches recopiées de Journée RP ----------
// Validées dans Journée RP, elles n'ont pas de bouton « J'ai terminé » ici. Au lancement d'Iloh (et quand la recopie
// apporte une fiche nouvelle ou modifiée), l'appli affiche « Mise à jour des fiches » et envoie TOUTES les fiches
// recopiées du jour en un seul message Discord (une seule notification), en vue publique (sans nuit chaude).
// Un seul message par journée : une fiche nouvelle → nouveau message (et l'ancien est supprimé) ; une fiche seulement
// modifiée → le message est mis à jour sans nouvelle notification. Verrou et suivi : shared/recaps-AAAA-MM-JJ.
let mirrorBusy = false;
const mirrorDone = {};   // id → signature déjà envoyée (ou vérifiée) pour cette fiche
const updateScreen = (names, i) => {
  let o = document.getElementById('mirror-update');
  if (names == null) { o?.remove(); return; }
  if (!o) {
    o = document.createElement('div'); o.id = 'mirror-update'; o.setAttribute('role', 'status');
    o.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:2rem;text-align:center;background:radial-gradient(ellipse at 50% 20%,#1c2a42,#0b111c 70%);color:#ece3d6;font:400 1rem/1.5 "Spectral",Georgia,serif';
    document.body.appendChild(o);
  }
  o.innerHTML = `<div style="display:grid;gap:.9rem;justify-items:center;max-width:22rem">
    <img src="logo.png" alt="" width="96" height="96" style="width:6rem;height:6rem">
    <p style="margin:0;font:700 1.5rem/1.2 'Alegreya SC',Georgia,serif;letter-spacing:.05em">Mise à jour des fiches</p>
    <p style="margin:0;color:#a2988c;font-style:italic">${i < names.length ? `Fiche ${deName(esc(names[i]))} (${i + 1} / ${names.length})…` : 'Envoi sur Discord…'}</p></div>`;
};
// Fiches recopiées de Journée RP (et leurs compléments Iloh) : un message par fiche, envoyé une seule fois ;
// une fiche modifiée remplace l'image de SON message (les autres ne bougent pas).
const updateMirrors = async () => {
  if (window.RP_TEST_COPY) return;
  if (mirrorBusy || !hookFor() || !window.RP_SYNC || isTyping(document.activeElement) || document.getElementById('wrap-sending')) return;
  const todo = C.filter(x => x.mirror && state[x.id].done).map(c => ({ c, sig: RP_SYNC.entrySig(c.id) })).filter(x => mirrorDone[x.c.id] !== x.sig);
  if (!todo.length) return;
  mirrorBusy = true;
  const back = { current, views: Object.fromEntries(todo.map(x => [x.c.id, state[x.c.id].view])) };
  let batch = null, shown = false;
  try {
    // Chaque fiche est réservée avant envoi : deux appareils ne l'envoient jamais en double.
    const claimed = [];
    for (const x of todo) {
      const claim = await RP_SYNC.recapClaim(x.c.id, x.sig).catch(e => { console.error(e); return null; });
      if (claim === 'done') mirrorDone[x.c.id] = x.sig;
      else if (claim) { claimed.push({ ...x, prev: claim.msg }); batch ||= claim.batch; }
    }
    const names = claimed.map(x => x.c.name);
    publicView = true;
    for (let i = 0; i < claimed.length; i++) {
      const { c, sig, prev } = claimed[i];
      try {
        updateScreen(names, i); shown = true;
        state[c.id].view = 'day'; go(c.id); await pause(350);
        const blob = await recapBlob(2);
        const chk = await RP_SYNC.recapRecheck(c.id);
        if (chk.lost) continue;                                   // un autre appareil s'en occupe
        const msg = await postRecap(c, blob, chk.msg || prev);
        await RP_SYNC.recapSent(c.id, sig, msg); mirrorDone[c.id] = sig;
      } catch (e) { console.error(e); await RP_SYNC.recapFailed(c.id).catch(() => {}); }
    }
    // Ancien message groupé (version précédente de l'appli) : remplacé par les messages fiche par fiche.
    if (batch && claimed.length && claimed.every(x => mirrorDone[x.c.id] === x.sig)) {
      await fetch(`${hookFor()}/messages/${batch}`, { method: 'DELETE' }).catch(() => {});
      await RP_SYNC.recapBatchGone().catch(() => {});
    }
  } finally {
    publicView = false;
    Object.entries(back.views).forEach(([id, v]) => { state[id].view = v; });
    if (shown || document.getElementById('mirror-update')) { go(back.current); updateScreen(null); }
    mirrorBusy = false;
  }
};
let mirrorTimer = null;
window.RP_DISCORD.updateMirrors = updateMirrors;
// Tableau de l'iloh : un seul message sur le salon commun, mis à jour (PATCH) à chaque changement ; une note par champ.
window.RP_DISCORD.postBoard = async notes => {
  const hook = hookFor(); if (!hook) return;
  const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
  // Discord refuse un cadre de plus de 6 000 caractères (et de plus de 25 annonces) : les plus récentes d'abord, raccourcies
  // s'il le faut ; les autres sont signalées en bas (« + 3 autres annonces… »).
  const title = '🪧 Tableau de l\'iloh — tenu par Javkhaanhun', fields = []; let used = title.length + 120, hidden = 0;
  for (const [, n] of notes) {
    const name = cut(`📌 ${n.sign || 'Anonyme'} · ${new Date(n.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`, 250), room = 5800 - used - name.length;
    if (fields.length >= 25 || room < 120) { hidden++; continue; }
    const value = cut(String(n.text || '…'), Math.min(1000, room)); fields.push({ name, value }); used += name.length + value.length;
  }
  const embed = { title, color: 0xc9a35a, fields };
  if (!notes.length) embed.description = 'Aucune annonce pour le moment.';
  if (hidden) embed.footer = { text: `+ ${hidden} autre${hidden > 1 ? 's' : ''} annonce${hidden > 1 ? 's' : ''} à lire sur le tableau, dans l'appli Iloh Khurdan` };
  const body = JSON.stringify({ embeds: [embed] });
  const prev = BOARD.discordMsg, opt = { method: prev ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body };
  try {
    let res = await fetch(prev ? `${hook}/messages/${prev}` : `${hook}?wait=true`, opt);
    if (prev && res.status === 404) res = await fetch(`${hook}?wait=true`, { ...opt, method: 'POST' });
    if (!res.ok) { console.warn('Tableau Discord : refusé (' + res.status + ')', await res.text().catch(() => '')); return; }
    const j = await res.json().catch(() => null);
    if (j?.id && j.id !== prev) { BOARD.discordMsg = j.id; window.RP_SYNC?.setBoardMsg?.(j.id); }
  } catch (e) { console.warn('Tableau Discord :', e.message || e); }
};
window.RP_DISCORD.sendMirrors = () => { clearTimeout(mirrorTimer); mirrorTimer = setTimeout(updateMirrors, 1500); };
setInterval(() => window.RP_DISCORD.sendMirrors(), 120e3);   // reprise si un envoi a été remis (saisie en cours, échec)

// ---------- Notifications push (iPhone/iPad : appli ouverte depuis l'écran d'accueil, iOS 16.4 ou plus) ----------
// L'abonnement de l'appareil est rangé dans Firestore (pushSubs/{joueur}/subs) par sync.js. Le service du VPS
// envoie une notification pour chaque nouvelle destinée à ce joueur, et une de bienvenue à l'activation.
// Si les notifications étaient actives sur cet appareil et ont disparu sans qu'on les coupe (iOS le fait parfois),
// l'appli tente de les rétablir seule à l'ouverture ; si elle n'y arrive pas, un bandeau en haut de l'accueil le signale.
const pushView = { st: null, busy: false, msg: '' };
const PUSH_FLAG = 'rp-push-on';
const pushFlag = v => { try { if (v === undefined) return localStorage.getItem(PUSH_FLAG) === '1'; v ? localStorage.setItem(PUSH_FLAG, '1') : localStorage.removeItem(PUSH_FLAG); } catch { return false; } };
let pushHealAt = 0;
const refreshPush = async (heal) => {
  if (heal && window.RP_SYNC?.pushHeal && Date.now() - pushHealAt > 60e3) { pushHealAt = Date.now(); try { await RP_SYNC.pushHeal(); } catch {} }
  try { pushView.st = window.RP_SYNC?.pushState ? await RP_SYNC.pushState() : 'unsupported'; } catch { pushView.st = 'unsupported'; }
  if (pushView.st === 'on') pushFlag(true);
  if (current === 'home') go('home');
};
const pushLost = () => pushView.st === 'off' && pushFlag();
// Bandeau en haut de l'accueil quand les notifications se sont coupées toutes seules.
new MutationObserver(() => {
  const v = document.getElementById('view'); if (!v || current !== 'home' || !pushLost() || document.getElementById('push-lost')) return;
  const h = v.querySelector('header'); if (!h) return;
  h.insertAdjacentHTML('afterend', `<p class="push-lost" id="push-lost">${icon('bell')}<span>Les notifications se sont coupées sur cet appareil (cela arrive parfois tout seul sur iPhone).</span><button type="button" class="btn" id="push-on">Les réactiver</button></p>`);
}).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshPush(true); });
window.RP_PUSH = {
  refresh: refreshPush,
  html: () => {
    const st = pushView.st; if (!st) return '';
    const body = {
      unsupported: `<p class="reserved">Notifications : sur iPhone ou iPad, ouvre Iloh Khurdan depuis son icône sur l'écran d'accueil (iOS 16.4 ou plus) pour pouvoir les activer.</p>`,
      denied: `<p class="reserved">Notifications refusées sur cet appareil. Pour les réactiver : Réglages › Notifications › Iloh Khurdan.</p>`,
      off: `<button type="button" class="btn" id="push-on" ${pushView.busy ? 'disabled' : ''}>${icon('bell')}${pushView.busy ? 'Activation…' : 'Activer les notifications sur cet appareil'}</button>`,
      on: `<p class="reserved">${icon('bell')} Notifications activées sur cet appareil ✓ <button type="button" class="link ico-btn" id="push-off" title="Désactiver" aria-label="Désactiver les notifications">${icon('minus')}</button></p>`,
    }[st];
    return `<div class="push-set" style="margin-top:1rem">${body}${pushView.msg ? `<p class="reserved">${esc(pushView.msg)}</p>` : ''}</div>`;
  },
};
document.addEventListener('click', async e => {
  const on = e.target.closest('#push-on'), off = e.target.closest('#push-off'); if (!on && !off) return;
  pushView.busy = true; pushView.msg = '';
  try {
    // iOS n'accepte la demande d'autorisation que pendant le geste : on l'appelle tout de suite, sans rien afficher avant.
    if (on) { await RP_SYNC.enablePush(); pushView.msg = 'C\'est fait : une notification de bienvenue va arriver d\'ici quelques secondes.'; }
    else { await RP_SYNC.disablePush(); pushFlag(false); }
  } catch (err) { console.error(err); pushView.msg = 'Impossible d\'activer les notifications : ' + (err.message || err); }
  pushView.busy = false; refreshPush();
});

// ---------- Administration (admin seulement) : invitations des joueurs ----------
// Inviter = créer access/{adresse} = { player, role: 'joueur' } ; retirer l'accès = supprimer ce document.
// Les personnages restent décrits dans la configuration (en tête de l'appli) ; leurs fiches sont créées à la connexion de l'admin.
const adminView = { open: false, list: null, msg: '', confirm: null };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Une adresse invitée, avec son bouton de retrait (jamais pour l'admin).
const adminMail = (a, name) => `<span class="admin-mail">${esc(a.email)}${a.role === 'admin' ? ' <small>(admin)</small>'
  : adminView.confirm === a.email ? ` <button type="button" class="link small danger" data-revoke-ok="${esc(a.email)}">Confirmer le retrait</button> <button type="button" class="link small" data-revoke-cancel>Annuler</button>`
  : ` <button type="button" class="link small ico-btn" data-revoke="${esc(a.email)}" title="Retirer l'accès" aria-label="Retirer l'accès de ${esc(name)}">${icon('trash')}</button>`}</span>`;
window.RP_ADMIN_UI = {
  html: () => !isAdminMe() || !window.RP_SYNC ? '' : `<details class="admin-set"${adminView.open ? ' open' : ''}><summary>${icon('gear')}Administration · joueurs</summary>
    <p class="reserved">Saisis l'adresse Google d'un joueur pour l'inviter, puis envoie-lui le lien de l'appli. Retirer l'accès l'empêche de se connecter ; ses fiches restent. « MJ » : le joueur peut mener les fiches de jeu pendant un événement.</p>
    ${adminView.list === null ? '<p class="reserved">Chargement…</p>' : PLAYERS.map(p => {
      const mails = adminView.list.filter(a => a.player === p.id), n = C.filter(c => c.player === p.id).length;
      return `<div class="admin-row"><span class="admin-name"><i style="background:${p.color}"></i>${esc(p.name)} <small>${n} personnage${n > 1 ? 's' : ''}</small>
          <button type="button" class="btn admin-mj" data-admin-mj="${p.id}" aria-pressed="${MJ.allowed(p.id)}" aria-label="${esc(p.name)} peut être MJ">${MJ.allowed(p.id) ? '✓ MJ' : 'Nommer MJ'}</button></span>
        ${mails.map(a => adminMail(a, p.name)).join('')}
        ${mails.length ? '' : `<div class="special-row"><input type="email" id="invite-${p.id}" placeholder="Adresse Google de ${esc(p.name)}" autocomplete="off" autocapitalize="off" enterkeyhint="done">
          <button type="button" class="btn" data-invite="${p.id}">Inviter</button></div>`}</div>`;
    }).join('')}
    ${(old => old.length ? `<div class="admin-row admin-old"><span class="admin-name">Anciens joueurs</span>
        <p class="reserved">Retirés de l'appli, ils ne peuvent plus l'ouvrir. Retire aussi leur accès pour fermer celui à la base.</p>
        ${old.map(a => adminMail(a, a.player || a.email)).join('')}</div>` : '')((adminView.list || []).filter(a => !PLAYERS.some(p => p.id === a.player)))}
    <p class="reserved" id="admin-msg" aria-live="polite">${esc(adminView.msg)}</p></details>`,
  refresh: async () => {
    try { adminView.list = await window.RP_SYNC.listAccess(); }
    catch (e) { console.error(e); adminView.list = []; adminView.msg = 'Lecture des accès impossible : ' + (e.message || e); }
    if (current === 'home') rerender();
  },
};
const adminSay = t => { adminView.msg = t; adminView.open = true; if (current === 'home') rerender(); };
document.addEventListener('toggle', e => { if (e.target.classList?.contains('admin-set')) adminView.open = e.target.open; }, true);
document.addEventListener('click', async e => {
  const inv = e.target.closest('[data-invite]'), rv = e.target.closest('[data-revoke]'), ok = e.target.closest('[data-revoke-ok]');
  const gm = e.target.closest('[data-admin-mj]')?.dataset.adminMj;
  if (gm) { const on = !MJ.allowed(gm), who = PLAYERS.find(x => x.id === gm).name;
    try { await window.RP_SYNC.setMj(gm, on); adminSay(on ? `${who} peut maintenant être MJ.` : `${who} ne peut plus être MJ.`); }
    catch (err) { console.error(err); adminSay('Changement impossible : ' + (err.message || err)); }
    return; }
  if (e.target.closest('[data-revoke-cancel]')) { adminView.confirm = null; adminSay(''); return; }
  if (rv) { adminView.confirm = rv.dataset.revoke; adminSay(''); return; }
  if (ok) {
    const email = ok.dataset.revokeOk; adminView.confirm = null;
    try { await window.RP_SYNC.revoke(email); adminSay(`Accès retiré pour ${email}.`); window.RP_ADMIN_UI.refresh(); }
    catch (err) { console.error(err); adminSay('Retrait impossible : ' + (err.message || err)); }
    return;
  }
  if (!inv) return;
  const p = PLAYERS.find(x => x.id === inv.dataset.invite), field = document.getElementById('invite-' + p.id);
  const email = (field?.value || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return adminSay('Cette adresse ne ressemble pas à une adresse e-mail.');
  if (adminView.list?.some(a => a.email === email)) return adminSay('Cette adresse a déjà un accès.');
  try {
    await window.RP_SYNC.invite(email, p);
    adminSay(`Accès ouvert pour ${p.name} : envoie-lui le lien ${APP_URL}, à ouvrir avec ${email}.`);
    window.RP_ADMIN_UI.refresh();
  } catch (err) { console.error(err); adminSay('Invitation impossible : ' + (err.message || err)); }
});
document.addEventListener('keydown', e => { const f = e.target.closest?.('.admin-set input[type="email"]'); if (f && e.key === 'Enter') { e.preventDefault(); f.nextElementSibling?.click(); } });

// Copie de test (test/) : bandeau permanent ; l'admin y choisit le joueur dont il veut voir l'appli.
const testBanner = () => {
  if (!window.RP_TEST_COPY || !me || document.getElementById('view-as')) return;
  const b = document.createElement('div'); b.id = 'view-as'; b.setAttribute('role', 'status');
  b.innerHTML = `${icon('eye')}<span><b>Copie de test</b> : rien n'est enregistré ni envoyé.${window.RP_VIEW_AS ? ` Vue de <b>${esc(PLAYER_NAME[me])}</b>.` : ''}</span>
    ${window.RP_TEST_ADMIN ? `<span class="view-as-pick">Voir comme : ${PLAYERS.map(p => `<a href="?voir=${p.id}" ${p.id === me ? 'aria-current="true"' : ''}>${esc(p.name)}</a>`).join(' ')}</span>` : ''}`;
  document.body.prepend(b);
};
const testTimer = setInterval(() => { if (window.RP_TEST_COPY && me) { testBanner(); clearInterval(testTimer); } }, 300);
setTimeout(() => clearInterval(testTimer), 60000);

// ---------- Wrap de l'Iloh : cadeau sur l'accueil, l'année de la tribu, puis le wrap de chaque personnage ----------
// Ouvert du 28 décembre au 9 janvier (wrapReady) ; avant, seul l'aperçu secret (#apercu-wrap) le montre à Nono.
// Rien d'intime : ni nuits, ni activités privées. Tribu = personnages du groupe « Khurdans », y compris ceux remplis sur Journée RP.
// Données en plus des fiches : shared/almanach-AAAA (moments écrits par Nono, mois 0 à 11) et shared/selle-AAAA-12 (course du Naadam).
const IW = (() => {
  const SV = {"scene": "<div class=\"iw-scene\" aria-hidden=\"true\">\n      <svg viewBox=\"0 0 1200 260\" preserveAspectRatio=\"xMidYMax slice\">\n        <defs><linearGradient id=\"sky2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#111a2a\"/><stop offset=\".55\" stop-color=\"#3a5784\"/><stop offset=\"1\" stop-color=\"#c9ae8f\"/></linearGradient></defs>\n        <rect width=\"1200\" height=\"260\" fill=\"url(#sky2)\"/>\n        <circle cx=\"900\" cy=\"170\" r=\"46\" fill=\"#ffd98a\" opacity=\".9\"/>\n        <path d=\"M0 190 Q200 150 420 182 T840 170 T1200 180 V260 H0Z\" fill=\"#6e4f36\"/>\n        <g class=\"iw-camp\"><g class=\"iw-yr\" style=\"transition-delay:0.1s\" transform=\"translate(330 206) scale(1)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.25s\" transform=\"translate(390 210) scale(0.8)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.4s\" transform=\"translate(445 204) scale(1.1)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.55s\" transform=\"translate(505 210) scale(0.75)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.7s\" transform=\"translate(560 206) scale(0.95)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.85s\" transform=\"translate(620 209) scale(0.7)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g></g>\n        <path d=\"M0 222 Q260 200 560 220 T1200 214 V260 H0Z\" fill=\"#3a2c1f\"/>\n        <g class=\"iw-raptor iw-r1\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n        <g class=\"iw-raptor iw-r2\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n        <g class=\"iw-raptor iw-dive\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n        <g class=\"iw-volley\">\n          <g class=\"iw-arw iw-a1\"><path d=\"M0 0 h22 M22 0 l-6 -4 M22 0 l-6 4 M0 0 l-5 -4 M0 0 l-5 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g><g class=\"iw-arw iw-a2\"><path d=\"M0 0 h22 M22 0 l-6 -4 M22 0 l-6 4 M0 0 l-5 -4 M0 0 l-5 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g><g class=\"iw-arw iw-a3\"><path d=\"M0 0 h22 M22 0 l-6 -4 M22 0 l-6 4 M0 0 l-5 -4 M0 0 l-5 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g>\n        </g>\n        <g class=\"iw-riders\" fill=\"#120d09\">\n          <g class=\"iw-bear\"><g class=\"iw-bw\"><path d=\"M2 -12 C2 -18 10 -22 20 -22 C26 -22 30 -26 36 -25 C40 -25 43 -22 45 -20 L47 -23 L49 -21 C52 -21 55 -18 59 -15 L60 -12 L55 -11 C51 -10 47 -11 45 -9 L44 0 L39 0 L38 -6 L34 -6 L33 0 L28 0 L28 -7 C22 -6 16 -6 12 -7 L12 0 L7 0 L6 -8 L4 0 L0 0 L1 -8 C0 -9 1 -11 2 -12 Z\"/></g></g>\n          <g class=\"iw-lane iw-l1\" transform=\"translate(0 226)\"><g class=\"iw-rd\"><g class=\"iw-bob\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/><path class=\"iw-bowl\" d=\"M27 -20 q8 6 0 14\" fill=\"none\" stroke=\"#120d09\" stroke-width=\"1.5\"/></g></g></g>\n          <g class=\"iw-lane iw-l2\" transform=\"translate(0 236) scale(.85)\"><g class=\"iw-rd\"><g class=\"iw-bob\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/><path class=\"iw-bowl\" d=\"M27 -20 q8 6 0 14\" fill=\"none\" stroke=\"#120d09\" stroke-width=\"1.5\"/></g></g></g>\n          <g class=\"iw-lane iw-l3\" transform=\"translate(0 244) scale(1.1)\"><g class=\"iw-rd\"><g class=\"iw-bob\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/><path class=\"iw-bowl\" d=\"M27 -20 q8 6 0 14\" fill=\"none\" stroke=\"#120d09\" stroke-width=\"1.5\"/></g></g></g>\n        </g>\n        <path d=\"M0 246 Q300 236 600 248 T1200 244 V260 H0Z\" fill=\"#241a12\"/>\n      </svg>\n    </div>", "tg": ["<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path d=\"M4 30 v-10 q20-24 40 0 v10z\" fill=\"#efe2c8\"/><path d=\"M19 30 v-9 h10 v9z\" fill=\"#8a3b2a\"/></svg>", "<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path class=\"iw-shaft\" d=\"M2 16 h40 M42 16 l-8 -6 M42 16 l-8 6 M2 16 l-5 -5 M2 16 l-5 5\" stroke=\"#efe2c8\" stroke-width=\"2.5\" fill=\"none\"/></svg>", "<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path d=\"M8 30 l8-14 6 8 6-12 12 18z\" fill=\"#9fb56a\"/><path d=\"M28 12 v-10 l8 3 -8 3\" fill=\"#c9774a\"/></svg>", "<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path d=\"M8 4 v26\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path class=\"iw-flag\" d=\"M9 5 q12 -4 22 2 q8 4 14 0 v12 q-6 4 -14 0 q-10 -6 -22 -2z\" fill=\"#5b8fd6\"/></svg>", "<svg class=\"iw-ic iw-hawk\" viewBox=\"-30 -14 60 32\" fill=\"#e0b062\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></svg>", "<svg class=\"iw-ic iw-duo\" viewBox=\"0 -26 100 34\" fill=\"#efe2c8\"><g transform=\"translate(4 0)\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/></g><g transform=\"translate(50 2) scale(.9)\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/></g></svg>"], "nscene": "<svg viewBox=\"0 -20 600 170\" preserveAspectRatio=\"xMidYMax slice\">\n          <rect y=\"-20\" width=\"600\" height=\"170\" fill=\"url(#sky2)\"/>\n          <path d=\"M0 120 Q150 100 300 116 T600 110 V150 H0Z\" fill=\"#3a2c1f\"/>\n          <g class=\"iw-banners\">\n            <g class=\"iw-bn\" transform=\"translate(180 120)\"><path d=\"M0 0 v-78\" stroke=\"#c9ae8f\" stroke-width=\"2.5\"/><circle cy=\"-80\" r=\"3.5\" fill=\"#c9ae8f\"/><path class=\"iw-tail\" d=\"M-2 -74 q-10 18 -6 38 q4 -14 10 -22 q2 16 -2 34 q8 -18 6 -36 q6 12 4 28 q4 -16 -2 -34z\" fill=\"#ece3d6\"/></g>\n            <g class=\"iw-bn\" transform=\"translate(300 122)\"><path d=\"M0 0 v-74\" stroke=\"#c9ae8f\" stroke-width=\"3\"/><path d=\"M-6 -78 l6 -10 6 10z\" fill=\"#c9ae8f\"/><path class=\"iw-tail\" d=\"M-2 -70 q-12 18 -8 38 q4 -12 12 -20 q2 16 -2 34 q10 -18 8 -36 q6 12 4 28 q4 -16 -2 -34z\" fill=\"#b9785a\"/></g>\n            <g class=\"iw-bn\" transform=\"translate(420 120)\"><path d=\"M0 0 v-78\" stroke=\"#c9ae8f\" stroke-width=\"2.5\"/><circle cy=\"-80\" r=\"3.5\" fill=\"#c9ae8f\"/><path class=\"iw-tail\" d=\"M-2 -74 q-10 18 -6 38 q4 -14 10 -22 q2 16 -2 34 q8 -18 6 -36 q6 12 4 28 q4 -16 -2 -34z\" fill=\"#ece3d6\"/></g>\n          </g>\n          <g class=\"iw-nhorse\" fill=\"#120d09\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></g>\n        </svg>", "gic": ["<svg class=\"iw-gic\" viewBox=\"0 0 48 40\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"9\" r=\"5\"/><circle cx=\"32\" cy=\"9\" r=\"5\"/><path d=\"M8 38 l4-14 8-8 4 6 4-6 8 8 4 14z\"/></svg>", "<svg class=\"iw-gic iw-target\" viewBox=\"0 0 48 40\" aria-hidden=\"true\"><circle cx=\"34\" cy=\"20\" r=\"14\" fill=\"none\" stroke=\"#ece3d6\" stroke-width=\"2\"/><circle cx=\"34\" cy=\"20\" r=\"8\" fill=\"none\" stroke=\"#b9785a\" stroke-width=\"2\"/><circle cx=\"34\" cy=\"20\" r=\"3\" fill=\"#c9ae8f\"/><path class=\"iw-garrow\" d=\"M2 20 h28 M30 20 l-5 -4 M30 20 l-5 4\" stroke=\"#ece3d6\" stroke-width=\"2\" fill=\"none\"/></svg>", "<svg class=\"iw-gic iw-run\" viewBox=\"-4 -28 56 34\" aria-hidden=\"true\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></svg>"], "cans": "<div class=\"iw-cans\" aria-hidden=\"true\">\n          <figure class=\"iw-can iw-c1\"><svg viewBox=\"0 0 64 48\"><path d=\"M6 30 q-2-14 12-20 q14-6 28 0 q14 8 10 22 q-4 10-24 10 q-24 0-26-12z\" fill=\"#9b3a2e\"/><path d=\"M14 22 q10-8 22-6 M12 30 q14-6 32-2 M20 37 q12-2 24 0\" stroke=\"#e8c9a8\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M50 22 l10-6 q3-2 4 1 q1 3-2 4 l-10 6\" fill=\"#efe2c8\"/><circle cx=\"62\" cy=\"16\" r=\"3\" fill=\"#efe2c8\"/></svg><figcaption>Viande de yak</figcaption></figure>\n          <figure class=\"iw-can iw-c2\"><svg viewBox=\"0 0 64 48\"><path d=\"M30 6 q-4 0-4 4 v4 q-14 4-16 18 q-2 14 22 14 q24 0 22-14 q-2-14-16-18 v-4 q0-4-4-4z\" fill=\"#8a5a36\"/><path d=\"M26 14 q6 3 12 0\" stroke=\"#5e3b22\" stroke-width=\"2\" fill=\"none\"/><path d=\"M18 30 q14 6 28 0\" stroke=\"#a8754d\" stroke-width=\"2\" fill=\"none\" stroke-dasharray=\"3 3\"/><path d=\"M10 26 q-8-14 4-22\" stroke=\"#5e3b22\" stroke-width=\"2.4\" fill=\"none\"/><rect x=\"27\" y=\"2\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#c9ae8f\"/></svg><figcaption>Outre d'airag</figcaption></figure>\n          <figure class=\"iw-can iw-c3\"><svg viewBox=\"0 0 64 48\"><ellipse cx=\"32\" cy=\"38\" rx=\"28\" ry=\"7\" fill=\"#6e4f36\"/><ellipse cx=\"32\" cy=\"36\" rx=\"26\" ry=\"6\" fill=\"#8a6a48\"/><path d=\"M14 33 l6-8 7 2 1 7z M26 32 l3-10 8 1 0 9z M38 33 l2-9 8 2 -2 8z M20 24 l5-7 6 3 -2 6z M33 22 l4-7 6 4 -3 5z\" fill=\"#f2ead8\" stroke=\"#d6c7a6\" stroke-width=\"1\"/></svg><figcaption>Aaruul séché</figcaption></figure>\n        </div>", "sky": "<svg viewBox=\"0 0 400 230\" preserveAspectRatio=\"xMidYMax slice\">\n          <defs><linearGradient id=\"dusk\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#111a2a\"/><stop offset=\".55\" stop-color=\"#3a5784\"/><stop offset=\"1\" stop-color=\"#c9ae8f\"/></linearGradient></defs>\n          <rect width=\"400\" height=\"230\" fill=\"url(#dusk)\"/>\n          <circle class=\"iw-sun\" cx=\"200\" cy=\"150\" r=\"34\" fill=\"#ffd98a\"/>\n          <path class=\"iw-hill iw-h3\" d=\"M0 160 Q80 120 160 150 T320 140 T400 150 V230 H0Z\" fill=\"#7a5a3e\"/>\n          <path class=\"iw-hill iw-h2\" d=\"M0 180 Q100 150 200 175 T400 170 V230 H0Z\" fill=\"#5a4330\"/>\n          <g class=\"iw-yurts\" fill=\"#efe2c8\"><path d=\"M250 178 q14-16 28 0 v8 h-28z\"/><path d=\"M286 181 q10-11 20 0 v6 h-20z\"/><path d=\"M262 176 l3-6 3 6\" fill=\"#c9774a\"/></g>\n          <path class=\"iw-hill iw-h1\" d=\"M0 200 Q120 180 220 200 T400 195 V230 H0Z\" fill=\"#2f2419\"/>\n          <g class=\"iw-eagle\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n          <g class=\"iw-grass\" stroke=\"#4a3a22\" stroke-width=\"1.4\" fill=\"none\"><path d=\"M20 230 q2-14 -2-24\"/><path d=\"M26 230 q4-12 6-20\"/><path d=\"M370 230 q-2-14 4-22\"/><path d=\"M378 230 q2-10 -1-18\"/><path d=\"M110 230 q3-10 0-16\"/><path d=\"M300 230 q-3-12 2-19\"/></g>\n        </svg>", "knot": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 7h10v10H7zM4 12h3M17 12h3M12 4v3M12 17v3\"/></svg>", "huntfield": "<svg viewBox=\"0 0 300 40\"><path class=\"iw-arrow-path\" d=\"M6 30 Q150 -6 294 22\" fill=\"none\" stroke=\"#e0b06255\" stroke-dasharray=\"3 5\"/><g class=\"iw-arrow\"><path d=\"M0 0 h18 M18 0 l-6 -4 M18 0 l-6 4 M0 0 l-4 -4 M0 0 l-4 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g></svg>", "ride": "<svg viewBox=\"0 0 400 90\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 70 Q100 55 200 68 T400 64 V90 H0Z\" fill=\"#2f2419\"/>\n        <g class=\"iw-rider\" fill=\"#120d09\"><path d=\"M0 52 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 36 q2-8 8-8 l2 10z\"/></g></svg>", "pscene": "<svg viewBox=\"0 0 600 120\" preserveAspectRatio=\"xMidYMax slice\"><defs><linearGradient id=\"psky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#0d1524\"/><stop offset=\"1\" stop-color=\"#2a3550\"/></linearGradient></defs><rect width=\"600\" height=\"120\" fill=\"url(#psky)\"/><path d=\"M0 108 q120-26 240-8 t220-6 t140 4 V120 H0z\" fill=\"#1b2638\"/><g class=\"iw-pdive\"><path d=\"M0 0 q-14 -10 -30 -6 q14 2 20 8 q-18 2 -26 12 q16 -6 30 -4 l6 4 6 -4 q14 -2 30 4 q-8 -10 -26 -12 q6 -6 20 -8 q-16 -4 -30 6z\" fill=\"#c9ae8f\"/></g></svg>", "tourider": "<svg viewBox=\"-4 -28 56 34\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></svg>", "giftin": "<span class=\"iw-rays\" aria-hidden=\"true\"></span>\n        <span class=\"iw-lid\" aria-hidden=\"true\"><i class=\"iw-bow iw-l\"></i><i class=\"iw-bow iw-r\"></i><i class=\"iw-knotc\"></i></span>\n        <span class=\"iw-box\" aria-hidden=\"true\"><i class=\"iw-rib\"></i></span>\n        <span class=\"iw-bits\" aria-hidden=\"true\"></span>", "duo": "<svg viewBox=\"-4 -28 56 34\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></svg>"};
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MON3 = ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
  const tribe = () => C.filter(c => c.groups.includes('Khurdans'));
  const N = id => esc(nameOf(id));
  const plural = (n, w, ws = w + 's') => `${n} ${n > 1 ? ws : w}`;
  const priv = a => (typeof isPrivateAct === 'function' && isPrivateAct(a)) || /^Sexe avec /i.test(a);
  const yearDays = y => Array.from({ length: 366 }, (_, i) => new Date(y, 0, 1 + i)).filter(d => d.getFullYear() === y && d <= rpDay);
  const ext = { alm: {}, selle: {}, y: null };
  const ui = { gift: false, quiz: null, pickShown: false, timers: [], obs: [] };

  // ---------- Calculs ----------
  const weightOf = n => KHURDAN_HUNT.game.find(g => g.name === n)?.weight ?? (huntCat(n) === 'exc' ? .2 : huntCat(n) === 'grand' ? 2 : 5);
  const CAT = { exc: 'Gibier exceptionnel', grand: 'Grand gibier', petit: 'Petit gibier' };
  const compute = y => {
    const T = tribe(), days = yearDays(y), R = {}, H = {}, F = {};
    T.forEach(c => { R[c.id] = days.map(d => [d, dayRecord(c, d)]).filter(([, r]) => r); F[c.id] = new Set(R[c.id].map(([d]) => keyOf(d))); H[c.id] = huntYear(c, { filled: R[c.id] }); });
    const live = T.filter(c => R[c.id].length);
    const run = id => { let b = 0, n = 0; days.forEach(d => { n = F[id].has(keyOf(d)) ? n + 1 : 0; b = Math.max(b, n); }); return b; };
    // Prise la plus rare de l'année (date, chasseur, en solo ou non).
    let prise = null;
    live.forEach(c => R[c.id].forEach(([d, r]) => r.acts.forEach(a => { if (!HUNTS[c.id]?.acts[a]) return;
      const h = huntFor(c.id, a, d); if (!h || h.wait || h.none) return;
      h.catches.forEach(k => { const w = weightOf(k.name); if (!prise || w < prise.w) prise = { w, name: k.name, who: c.id, d, solo: h.mode === 'solo' }; }); })));
    // Duos : journées où deux Khurdans ont partagé une activité (activités privées exclues).
    const P = {};
    live.forEach(c => R[c.id].forEach(([d, r]) => r.acts.forEach(a => { if (priv(a)) return;
      withOf(r.withActs, a).filter(x => x !== c.id && F[x] !== undefined).forEach(x => { const k = [c.id, x].sort().join('+'), p = P[k] ||= { pair: k.split('+'), days: new Set(), acts: {} };
        p.days.add(keyOf(d)); p.acts[a] = (p.acts[a] || 0) + 1; }); })));
    const duos = Object.values(P).map(p => ({ ...p, n: p.days.size, act: Object.entries(p.acts).sort((a, b) => b[1] - a[1])[0][0] })).sort((a, b) => b.n - a.n);
    const together = id => Object.values(P).filter(p => p.pair.includes(id)).map(p => ({ id: p.pair.find(x => x !== id), n: p.days.size })).sort((a, b) => b.n - a.n);
    // Projets : participations de l'année, projets terminés dans l'année.
    const contrib = {}, projs = {};
    Object.entries(PROJECTS).forEach(([pid, p]) => Object.entries(p?.contrib || {}).forEach(([k, x]) => { const [cid, day] = [k.split(':')[0], k.split(':').pop()];
      if (!day.startsWith(String(y)) || !F[cid]) return; contrib[cid] = (contrib[cid] || 0) + 1; (projs[cid] ||= new Set()).add(pid); }));
    const projDone = Object.values(PROJECTS).filter(p => p?.done && new Date(p.done).getFullYear() === y);
    // Événements du jour : actions proposées et rejointes.
    const evActs = Object.values(GROUP_EVENTS).filter(e => e?.daily && evStart(e).startsWith(String(y))).flatMap(e => Object.values(e.acts || {}).map(a => ({ ...a, ev: e })));
    const proposed = {}, joinedEv = {};
    evActs.forEach(a => { if (F[a.by]) proposed[a.by] = (proposed[a.by] || 0) + 1; Object.keys(a.who || {}).filter(x => F[x] && x !== a.by).forEach(x => joinedEv[x] = (joinedEv[x] || 0) + 1); });
    // « J'y participe aussi » : activités rejointes sur la fiche d'un autre.
    const joins = {};
    live.forEach(c => R[c.id].forEach(([d]) => { const e = typeof HISTORY !== 'undefined' ? HISTORY[c.id]?.[keyOf(d)] : null;
      const n = Object.keys(e?.joinedOf || {}).length; if (n) joins[c.id] = (joins[c.id] || 0) + n; }));
    // Nouvelles de la steppe publiées dans l'année (signées).
    const news = steppeItems().filter(([, x]) => new Date(x.at).getFullYear() === y);
    const newsBy = {}; news.forEach(([, x]) => { if (!x.anon && F[x.c]) newsBy[x.c] = (newsBy[x.c] || 0) + 1; });
    // Activités par personnage (sans les activités privées ni la chasse).
    const acts = {}; live.forEach(c => acts[c.id] = tally(R[c.id].flatMap(([, r]) => r.acts.filter(a => !priv(a) && a !== 'Voyage'))));
    const shared = id => R[id].reduce((n, [, r]) => n + r.acts.filter(a => !priv(a) && withOf(r.withActs, a).length).length, 0);
    return { y, T, live, R, H, F, run, prise, duos, together, contrib, projs, projDone, evActs, proposed, joinedEv, joins, news, newsBy, acts, shared,
      total: live.reduce((n, c) => n + R[c.id].length, 0), game: live.reduce((n, c) => n + (H[c.id]?.total || 0), 0) };
  };
  const top = (obj, ids) => ids.map(id => [id, obj[id] || 0]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || nameOf(a[0]).localeCompare(nameOf(b[0]), 'fr'));

  // Course du Naadam : jour par jour, le premier personnage à remplir sa journée (24 au 27 décembre).
  const selleWinner = D => {
    const days = Object.entries(ext.selle || {}).filter(([d]) => +d >= 24 && +d <= 27).map(([, v]) => Object.entries(v || {}).filter(([id]) => D.F[id]))
      .filter(L => L.length);
    if (!days.length) return null;
    const wins = {}; days.forEach(L => { const [id] = L.sort((a, b) => a[1] - b[1])[0]; wins[id] = (wins[id] || 0) + 1; });
    const [id, n] = Object.entries(wins).sort((a, b) => b[1] - a[1])[0];
    return { id, n, of: days.length };
  };

  // Almanach : le moment écrit par Nono, sinon un moment tiré des données (projet terminé, événement annoncé).
  const EV_IC = { info: '📯', chasse: '🏹', fete: '🎉' };
  const almAuto = (D, m) => {
    const p = D.projDone.find(p => new Date(p.done).getMonth() === m);
    if (p) return { ic: '🔨', t: `Projet terminé : ${p.title}` };
    const e = Object.values(GROUP_EVENTS).filter(e => e && !e.daily && evStart(e).startsWith(`${D.y}-${String(m + 1).padStart(2, '0')}`)).sort((a, b) => a.at - b.at)[0];
    if (e) return { ic: EV_IC[e.type] || '📯', t: e.text };
    return null;
  };
  const almOf = (D, m) => { const v = ext.alm?.[m]; return v?.t ? { ...v, man: true } : almAuto(D, m); };

  // Titre de l'année d'un personnage.
  const titleOf = (D, c) => { const f = isFem(c.id), h = D.H[c.id]?.total || 0, best = Object.entries(D.H).sort((a, b) => (b[1]?.total || 0) - (a[1]?.total || 0))[0];
    if (best && best[0] === c.id && h) return f ? 'Reine de la chasse' : 'Roi de la chasse';
    if ((D.contrib[c.id] || 0) >= 8) return 'Pilier de la tribu';
    if ((D.joins[c.id] || 0) + (D.joinedEv[c.id] || 0) >= 6) return "Cœur de l'Iloh";
    if (D.run(c.id) >= 20) return f ? 'Infatigable cavalière' : 'Infatigable cavalier';
    if (h >= 10) return f ? 'Chasseuse de la steppe' : 'Chasseur de la steppe';
    return f ? 'Fille de la steppe' : 'Fils de la steppe'; };

  // Visite de yourte en yourte : les yourtes habitées par des Khurdans qui ont vécu l'année.
  const stops = D => Object.entries(YURTS).map(([n, Y]) => ({ n, Y, who: (occupantsOf(n) || []).filter(id => D.R[id]?.length) })).filter(s => s.who.length && s.Y.x != null)
    .map(({ n, Y, who }) => { const lines = [];
      who.forEach(id => { const a = D.acts[id][0], h = D.H[id];
        lines.push(`${N(id)} : ${plural(D.R[id].length, 'journée racontée', 'journées racontées')}${a ? `, surtout « ${esc(a[0])} »` : ''}`);
        if (h?.total) lines.push(`${N(id)} : ${plural(h.total, 'prise')}${h.rarest ? `, la plus belle : ${esc(h.rarest.name)}` : ''}`); });
      return { n, x: Y.x, y: Y.y, who: who.map(N).join(' & '), place: Y.map || Y.label || 'Yourte ' + n, lines: lines.slice(0, 3) }; });

  // Qui a fait ça ? : jusqu'à quatre questions tirées de l'année (Khurdans seulement).
  const quizOf = D => {
    const ids = D.live.map(c => c.id), Q = [];
    const rng = (() => { let s = D.y * 7919; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const mk = (q, L, unit) => { if (!L.length || L[0][1] < 2 || (L[1] && L[1][1] === L[0][1])) return;
      const ans = L[0][0], pool = ids.filter(x => x !== ans).sort(() => rng() - .5).slice(0, 3);
      if (pool.length < 2) return;
      const o = [ans, ...pool].sort(() => rng() - .5);
      Q.push({ q, o, a: o.indexOf(ans), why: `${N(ans)}, ${unit(L[0][1])}.` }); };
    const allA = tally(ids.flatMap(id => D.acts[id].map(([a]) => a))).map(([a]) => a).filter(a => !HUNTS.tamachag?.acts[a]);
    const actQ = allA.map(a => top(Object.fromEntries(ids.map(id => [id, D.acts[id].find(([k]) => k === a)?.[1] || 0])), ids)).map((L, i) => [allA[i], L])
      .filter(([, L]) => L.length && L[0][1] >= 3 && (!L[1] || L[1][1] < L[0][1])).sort((a, b) => b[1][0][1] - a[1][0][1]);
    if (actQ[0]) mk(`Qui a le plus souvent fait « ${esc(actQ[0][0])} » ?`, actQ[0][1], n => `${n} fois`);
    const games = tally(ids.flatMap(id => (D.H[id]?.byName || []).map(([g]) => g)));
    const gq = games.map(([g]) => [g, top(Object.fromEntries(ids.map(id => [id, (D.H[id]?.byName || []).find(([k]) => k === g)?.[1] || 0])), ids)])
      .filter(([, L]) => L.length && L[0][1] >= 2 && (!L[1] || L[1][1] < L[0][1]))[0];
    if (gq) mk(`Qui a rapporté le plus de « ${esc(gq[0])} » ?`, gq[1], n => `${n} pris${n > 1 ? 'es' : 'e'}`);
    mk("Qui a proposé le plus d'actions aux événements du jour ?", top(D.proposed, ids), n => plural(n, 'action proposée', 'actions proposées'));
    mk("Qui a fait le plus de « J'y participe aussi » ?", top(D.joins, ids), n => `${n} fois`);
    mk('Qui a publié le plus de nouvelles de la steppe ?', top(D.newsBy, ids), n => plural(n, 'nouvelle'));
    if (actQ[1] && Q.length < 4) mk(`Qui a le plus souvent fait « ${esc(actQ[1][0])} » ?`, actQ[1][1], n => `${n} fois`);
    return Q.slice(0, 4);
  };

  // ---------- Affichage ----------
  const cnt = n => `<b class="iw-count" data-n="${n}">${still() ? n : 0}</b>`;
  const podium = L => `<ol class="iw-podium">${L.slice(0, 3).map(([id, n], i) => `<li class="iw-g${i + 1}"><i>${i + 1}</i>${N(id)} <small>· ${n}</small></li>`).join('')}</ol>`;
  const mine = D => D.live.filter(c => c.player === me);
  const nono = (rv = 'iw-rv2') => `<div class="iw-nono ${rv}" aria-label="Le mot de Nono"><i class="iw-nscarf" aria-hidden="true"></i><span class="iw-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
    <p>Nono vous souhaite de belles fêtes et vous donne rendez-vous l'an prochain !</p><small>▼</small></div>`;

  const tribeHtml = (D, shot) => {
    const huntTop = top(Object.fromEntries(D.live.map(c => [c.id, D.H[c.id]?.total || 0])), D.live.map(c => c.id))[0];
    const duo = D.duos[0], st = stops(D), sw = selleWinner(D), Q = shot ? [] : quizOf(D);
    const lutte = top(D.contrib, D.live.map(c => c.id)), arc = top(Object.fromEntries(D.live.map(c => [c.id, D.H[c.id]?.total || 0])), D.live.map(c => c.id));
    const course = D.live.map(c => [c.id, D.run(c.id)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const months = Array.from({ length: 12 }, (_, m) => ({ m, v: almOf(D, m) })).filter(x => x.m <= (D.y < rpDay.getFullYear() ? 11 : rpDay.getMonth()));
    const admin = !shot && isAdminMe();
    return `<section class="iw-tribe"><div class="iw-card">
      ${SV.scene}
      <h2 class="iw-rv2">L'année ${D.y} de l'Iloh</h2>
      <p class="iw-rv2 iw-d1">L'année de toute la tribu Khurdan, avant celle de vos personnages.</p>
      <div class="iw-tgrid">
        <div class="iw-rv2">${SV.tg[0]}${cnt(D.total)}<span>journées racontées</span></div>
        <div class="iw-rv2 iw-d1">${SV.tg[1]}${cnt(D.game)}<span>gibiers rapportés</span></div>
        <div class="iw-rv2 iw-d2">${SV.tg[2]}${cnt(D.projDone.length)}<span>grand${D.projDone.length > 1 ? 's' : ''} projet${D.projDone.length > 1 ? 's' : ''} terminé${D.projDone.length > 1 ? 's' : ''}</span></div>
        <div class="iw-rv2">${SV.tg[3]}${cnt(D.news.length)}<span>nouvelles de la steppe</span></div>
        ${huntTop ? `<div class="iw-rv2 iw-d1">${SV.tg[4]}<b>${N(huntTop[0])}</b><span>${isFem(huntTop[0]) ? 'plus grande chasseuse' : 'plus grand chasseur'}</span></div>` : ''}
        ${duo ? `<div class="iw-rv2 iw-d2">${SV.tg[5]}<b>${N(duo.pair[0])} &amp; ${N(duo.pair[1])}</b><span>duo de l'année</span></div>` : ''}
      </div>
      ${st.length ? `<div class="iw-yblock iw-rv2" id="iw-tour">
        <h3 class="iw-yh">La carte de l'Iloh de l'année</h3>
        <p class="iw-ysub">De yourte en yourte, l'année de ceux qui y vivent.</p>
        <div class="iw-map"><img src="iloh-carte.webp" alt="Carte de l'Iloh" width="2048" height="1564">
          <svg class="iw-trail" viewBox="0 0 100 76.4" preserveAspectRatio="none" aria-hidden="true"><polyline id="iw-trail" points="${shot ? st.map(p => `${p.x},${p.y * .764}`).join(' ') : ''}"/></svg>
          <div id="iw-pins">${st.map((p, i) => `<span class="iw-pin${shot ? ' iw-seen' : ''}" style="left:${p.x}%;top:${p.y}%" data-iw-pin="${i}">${p.n}</span>`).join('')}</div>
          ${shot ? '' : `<div class="iw-rider" id="iw-rider" aria-hidden="true" style="left:${st[0].x}%;top:${st[0].y}%">${SV.tourider}</div>`}</div>
        ${shot ? '' : `<div class="iw-tourcard" id="iw-tourcard" aria-live="polite"></div>
        <div class="iw-tourctl"><button type="button" class="iw-tbtn" data-iw-tour="-1" aria-label="Yourte précédente">‹</button><button type="button" class="iw-tbtn" data-iw-tour="0" aria-label="Pause">❚❚</button><button type="button" class="iw-tbtn" data-iw-tour="1" aria-label="Yourte suivante">›</button><span class="iw-tdots" id="iw-dots">${st.map(() => '<i></i>').join('')}</span></div>`}
      </div>` : ''}
      <div class="iw-yblock iw-rv2" id="iw-almanach">
        <h3 class="iw-yh">L'almanach de l'Iloh</h3>
        <p class="iw-ysub">Un moment marquant par mois.</p>
        <div class="iw-roll"><ol class="iw-alm">${months.map(({ m, v }) => `<li class="iw-mo${v ? '' : ' iw-empty'}" style="--i:${m}"><b>${MON3[m]}</b>${v ? `<span class="iw-mic" aria-hidden="true">${esc(v.ic || '▼')}</span><p>${esc(v.t)}</p>` : '<p class="iw-none">Rien de noté</p>'}${v?.man && admin ? '<small>ajouté par Nono</small>' : ''}
          ${admin ? `<button type="button" class="iw-almed" data-iw-alm="${m}">${v?.man ? 'Modifier' : 'Écrire'}</button>` : ''}</li>`).join('')}</ol></div>
        ${admin ? `<div class="iw-almform" id="iw-almform" hidden></div><p class="iw-ysub iw-adm">Aperçu de Nono : seuls toi et l'admin voyez les boutons. Les moments écrits remplacent ceux tirés des données.</p>` : ''}
      </div>
      ${D.prise ? `<div class="iw-yblock iw-rv2" id="iw-prise">
        <h3 class="iw-yh">La prise de l'année</h3>
        <div class="iw-pscene" aria-hidden="true">${SV.pscene}</div>
        <div class="iw-trophy"><div class="iw-tin">
          <div class="iw-tf iw-front"><span>▼</span><small>Quelle bête ?</small></div>
          <div class="iw-tf iw-back"><small class="iw-hk2">${CAT[huntCat(D.prise.name)]}</small><p class="iw-tname">${esc(D.prise.name)}</p><p class="iw-twho">${N(D.prise.who)} · ${fmtDay(D.prise.d)}</p>${D.prise.solo ? '<p class="iw-tsolo">Seul face à la bête</p>'.replace('Seul', isFem(D.prise.who) ? 'Seule' : 'Seul') : ''}</div>
        </div></div></div>` : ''}
      ${D.duos.length ? `<div class="iw-yblock iw-rv2" id="iw-duos">
        <h3 class="iw-yh">Les inséparables de l'Iloh</h3>
        <p class="iw-ysub">Les duos qui ont partagé le plus de journées.</p>
        <ol class="iw-duos">${D.duos.slice(0, 3).map((p, i) => `<li style="--i:${i};--w:${Math.round(p.n * 100 / D.duos[0].n)}%"><span class="iw-riders2" aria-hidden="true">${SV.duo}${SV.duo}</span>
          <b>${N(p.pair[0])} &amp; ${N(p.pair[1])}</b><small>${plural(p.n, 'journée partagée', 'journées partagées')} · ${esc(p.act)}</small><i class="iw-dbar"></i></li>`).join('')}</ol></div>` : ''}
      <div class="iw-yblock" id="iw-naadam">
        <div class="iw-nscene iw-rv2" aria-hidden="true">${SV.nscene}<p class="iw-ntitle">Le Naadam de l'Iloh</p></div>
        <p class="iw-ysub iw-rv2">Les trois jeux de l'année, et un prix d'honneur.</p>
        <div class="iw-games">
          ${lutte.length ? `<div class="iw-game iw-rv2">${SV.gic[0]}<h4>Lutte</h4><small>le plus de participations aux grands projets</small>${podium(lutte)}</div>` : ''}
          ${arc.length ? `<div class="iw-game iw-rv2 iw-d1">${SV.gic[1]}<h4>Tir à l'arc</h4><small>le plus de gibiers rapportés</small>${podium(arc)}</div>` : ''}
          ${course.length ? `<div class="iw-game iw-rv2 iw-d2">${SV.gic[2]}<h4>Course de chevaux</h4><small>la plus longue série de journées d'affilée</small>${podium(course)}
            ${sw ? `<p class="iw-fast"><span aria-hidden="true">🐎</span> ${isFem(sw.id) ? 'La plus rapide' : 'Le plus rapide'} en selle de la semaine : <b>${N(sw.id)}</b><small>${isFem(sw.id) ? 'la première' : 'le premier'} à remplir sa journée, ${sw.n} jour${sw.n > 1 ? 's' : ''} sur ${sw.of}</small></p>` : ''}</div>` : ''}
        </div>
        <div class="iw-honor iw-rv2">${SV.cans}<div class="iw-medal" aria-hidden="true"><span>▼</span></div>
          <p class="iw-hk2">Prix d'honneur</p><p class="iw-hname">Sauveur des bidons Khurdans</p><p class="iw-hwho">Tsewang</p>
          <p class="iw-ysub">Viande de yak, airag et aaruul : grâce à son aide, la tribu tiendra jusqu'à Tsagaan Sar.</p></div>
      </div>
      ${Q.length >= 2 ? `<div class="iw-yblock iw-rv2" id="iw-quiz"><h3 class="iw-yh">Qui a fait ça ?</h3>
        <p class="iw-ysub">${plural(Q.length, 'question')} sur l'année de tous les Khurdans.</p><div class="iw-qbox" id="iw-qbox"></div></div>` : ''}
      ${nono()}
      ${shot ? '' : `<div class="iw-endtribe" id="iw-endtribe"><p>Et maintenant, l'année de vos personnages.</p><button type="button" class="iw-rbtn" data-iw-pick>Choisir un personnage</button></div>`}
    </div></section>`;
  };

  // Wrap d'un personnage.
  const charHtml = (D, c, shot) => {
    const id = c.id, R = D.R[id], f = isFem(id), h = D.H[id], first = R[0][0], last = R[R.length - 1][0];
    const newcomer = first >= new Date(D.y, 8, 1);
    const evN = D.evActs.filter(a => a.by === id || (a.who || {})[id]).length;
    const tg = D.together(id)[0], acts = D.acts[id];
    const rank = typeof huntRankOf === 'function' ? huntRankOf(id) : null, bird = typeof huntBirdOf === 'function' ? huntBirdOf(id) : null;
    const hunters = D.live.map(x => [x.id, D.H[x.id]?.total || 0]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const pos = hunters.findIndex(([x]) => x === id);
    const fr = Array.from({ length: 12 }, (_, m) => { const L = moodTally(R.filter(([d]) => d.getMonth() === m).map(([, r]) => r.mood).filter(Boolean));
      const fam = L[0] && MOOD_FAMILIES.find(x => x.label === L[0][0]); return fam ? `<span style="background:${fam.color}" title="${esc(fam.label)}">${'JFMAMJJASOND'[m]}</span>` : `<span class="iw-no">${'JFMAMJJASOND'[m]}</span>`; }).join('');
    const famTop = moodTally(R.map(([, r]) => r.mood).filter(Boolean))[0];
    const maxA = acts[0]?.[1] || 1;
    const least = allActs(c).filter(a => !priv(a) && !acts.some(([k]) => k === a))[0];
    const lowA = acts.length > 3 ? acts[acts.length - 1] : null;
    const shames = [least ? `Activité jamais faite : « ${esc(least)} ».` : lowA ? `Activité la plus négligée : « ${esc(lowA[0])} », ${lowA[1]} fois.` : '',
      D.newsBy[id] ? '' : 'Aucune nouvelle de la steppe publiée. La rumeur, ce sera pour l\'an prochain.',
      D.run(id) < 3 ? 'Jamais plus de deux journées d\'affilée : la steppe attend ton retour.' : ''].filter(Boolean).slice(0, 2);
    const sec = t => `<p class="iw-sec iw-rv iw-knot">${SV.knot}${t}</p>`;
    return `<section class="iw-iloh"><div class="iw-screen iw-st">
      <div class="iw-sky" aria-hidden="true">${SV.sky}</div>
      <div class="iw-rv"><p class="iw-kick">${newcomer ? 'Ta première saison dans l\'Iloh' : `Ton année ${D.y} dans l'Iloh`}</p></div>
      <p class="iw-name iw-letters" aria-label="${N(id)}">${N(id)}</p>
      <p class="iw-season iw-rv">${first.getMonth() === last.getMonth() ? MONTHS[first.getMonth()] : `de ${MONTHS[first.getMonth()]} à ${MONTHS[last.getMonth()]}`} ${D.y}</p>
      <div class="iw-big">
        <div class="iw-rv iw-up">${cnt(R.length)}<span>journées racontées</span></div>
        <div class="iw-rv iw-up iw-d1">${cnt(D.shared(id))}<span>activités partagées</span></div>
        <div class="iw-rv iw-up iw-d2">${cnt(evN)}<span>actions aux événements</span></div>
        <div class="iw-rv iw-up iw-d3">${cnt(D.contrib[id] || 0)}<span>pierres aux projets</span></div>
      </div>
      <div class="iw-title iw-khadag iw-rv"><i class="iw-scarf" aria-hidden="true"></i><span>Titre de l'année</span><b>${titleOf(D, c)}</b></div>
      ${tg || D.joins[id] || D.proposed[id] ? `${sec('La vie de la tribu')}
      <div class="iw-fx">
        ${tg ? `<div class="iw-wide iw-rv iw-left"><i>Duo de l'Iloh</i><b>${N(id)} &amp; ${N(tg.id)}</b><small>${plural(tg.n, 'journée partagée', 'journées partagées')}</small></div>` : ''}
        ${D.proposed[id] ? `<div class="iw-rv iw-left iw-d1"><i>Événements du jour</i><b>${plural(D.proposed[id], 'action', 'actions')}</b><small>proposée${D.proposed[id] > 1 ? 's' : ''} à la tribu</small></div>` : ''}
        ${D.joins[id] ? `<div class="iw-rv iw-right iw-d2"><i>« J'y participe aussi »</i><b>${D.joins[id]} fois</b><small>sur les fiches des autres</small></div>` : ''}
      </div>` : ''}
      ${D.contrib[id] ? `${sec('Grands projets')}
      <div class="iw-fx"><div class="iw-rv iw-up"><i>Participations</i><b>${cnt(D.contrib[id])}</b><small>dans ${plural(D.projs[id].size, 'projet')}</small></div>
        ${(r => r ? `<div class="iw-rv iw-up iw-d1 iw-stone"><i>Place à la lutte</i><b>${r}<sup>${r === 1 ? (f ? 're' : 'er') : 'e'}</sup></b><small>sur ${top(D.contrib, D.live.map(x => x.id)).length} bâtisseurs</small></div>` : '')(top(D.contrib, D.live.map(x => x.id)).findIndex(([x]) => x === id) + 1)}</div>` : ''}
      ${h ? `${sec('Chasse')}
      <div class="iw-hunt-field iw-rv" aria-hidden="true">${SV.huntfield}</div>
      <div class="iw-fx">
        ${rank ? `<div class="iw-rv iw-left"><i>Rang</i><b>${esc(huntRankName(rank, f))}</b><small>au tableau du Maître de chasse</small></div>` : ''}
        ${bird ? `<div class="iw-rv iw-right iw-d1"><i>Son rapace</i><b>${esc(bird.name)}</b><small>${esc(bird.traits || '')}</small></div>` : ''}
        <div class="iw-rv iw-left iw-d2"><i>Prises</i><b>${cnt(h.total)}</b><small>${pct(h.empty, h.outs)} % de retours bredouilles</small></div>
        ${h.rarest ? `<div class="iw-rv iw-right iw-d3 iw-target"><i>Plus belle prise</i><b>${esc(h.rarest.name)}</b><small>${h.rarestSolo ? (f ? 'abattue seule' : 'abattue seul') : 'prise de l\'année'}</small></div>` : ''}
        ${pos >= 0 ? `<div class="iw-wide iw-rv iw-up"><i>Classement des chasseurs</i><b>${pos + 1}<sup>${pos ? 'e' : f ? 're' : 'er'}</sup> sur ${hunters.length}</b></div>` : ''}
      </div>` : ''}
      ${acts.length ? `${sec("L'Iloh au quotidien")}
      <div class="iw-bars iw-rv">${acts.slice(0, 4).map(([a, n]) => `<div class="iw-bar"><span>${esc(a)}</span><i style="--w:${Math.max(6, Math.round(n * 100 / maxA))}%"></i><em>${n}</em></div>`).join('')}</div>` : ''}
      ${famTop ? `${sec("Humeurs de l'année")}<div class="iw-frieze iw-rv">${fr}</div><p class="iw-moodtop iw-rv">Humeur dominante : <b>${esc(famTop[0])}</b></p>` : ''}
      ${shames.length ? `${sec('Les petites hontes')}<ul class="iw-shames">${shames.map((s, i) => `<li class="iw-rv iw-left${i ? ' iw-d1' : ''}">${s}</li>`).join('')}</ul>` : ''}
      <div class="iw-ride iw-rv" aria-hidden="true">${SV.ride}<p>Que réservera l'année prochaine aux Khurdans ?</p></div>
      ${nono('iw-rv')}
      ${shot ? '' : `<div class="iw-endtribe"><button type="button" class="iw-rbtn" data-iw-back>Revoir l'année de l'Iloh</button>${mine(D).length > 1 ? '<button type="button" class="iw-again" data-iw-pick>Un autre personnage</button>' : ''}</div>`}
    </div></section>`;
  };

  // ---------- Pour Journée RP : résumé de l'année dans l'Iloh des Khurdans recopiés (shared/wrapjrp-AAAA, relayé par le pont) ----------
  let jrpSent = '';
  const jrpSync = D => {
    if (!wrapVisible() || !window.RP_SYNC?.iwJrp) return;
    const ids = D.live.map(c => c.id), place = (L, id) => { const i = L.findIndex(([x]) => x === id); return i >= 0 && i < 3 ? i + 1 : 0; };
    const lutte = top(D.contrib, ids), arc = top(Object.fromEntries(ids.map(id => [id, D.H[id]?.total || 0])), ids);
    const course = ids.map(id => [id, D.run(id)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]), sw = selleWinner(D);
    const out = {};
    D.live.filter(c => c.mirror).forEach(c => { const id = c.id, h = D.H[id], tg = D.together(id)[0], rank = huntRankOf(id), bird = huntBirdOf(id);
      out[id] = { title: titleOf(D, c), days: D.R[id].length, shared: D.shared(id), stones: D.contrib[id] || 0, projects: D.projs[id]?.size || 0,
        ev: D.evActs.filter(a => a.by === id || (a.who || {})[id]).length, joins: D.joins[id] || 0,
        duo: tg ? { name: nameOf(tg.id), n: tg.n } : null, rank: rank ? huntRankName(rank, isFem(id)) : null, bird: bird?.name || null,
        hunt: h ? { pos: arc.findIndex(([x]) => x === id) + 1, of: arc.length } : null,
        naadam: [['Lutte', place(lutte, id)], ['Tir à l\'arc', place(arc, id)], ['Course de chevaux', place(course, id)]].filter(([, n]) => n),
        selle: sw?.id === id ? sw.n + '/' + sw.of : null }; });
    const j = JSON.stringify(out); if (j === jrpSent) return; jrpSent = j;
    RP_SYNC.iwJrp(D.y, out);
  };

  // ---------- Fenêtre, animations, interactions ----------
  let D = null, host = null;
  const box = () => host || (host = Object.assign(document.createElement('div'), { id: 'iw', className: 'iw', hidden: true }));
  const clear = () => { ui.timers.forEach(t => clearInterval(t)); ui.timers = []; ui.obs.forEach(o => o.disconnect()); ui.obs = []; };
  const countUp = el => { const n = +el.dataset.n; if (still()) { el.textContent = n; return; } const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1500); el.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  const observe = (sel, fn, opt = {}) => { const o = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; o.unobserve(e.target); fn(e.target); }), { root: host, threshold: .25, ...opt });
    host.querySelectorAll(sel).forEach(el => o.observe(el)); ui.obs.push(o); };
  const reveal = el => { el.classList.add('iw-in'); el.querySelectorAll('.iw-count').forEach(countUp); };
  const head = (back) => `<div class="iw-top"><span>${back ? '<button type="button" class="iw-tb" data-iw-back>‹ L\'année de l\'Iloh</button>' : '▼ Tribu Khurdan ▼'}</span><button type="button" class="iw-tb" data-iw-close aria-label="Fermer le wrap">Fermer ✕</button></div>`;
  const pickHtml = () => `<div class="iw-modal" id="iw-pick" hidden role="dialog" aria-modal="true" aria-labelledby="iw-pickh"><div class="iw-mbox">
    <p class="iw-mglyph">▼</p><h2 id="iw-pickh">Le wrap de vos personnages</h2><p>Choisis celui dont tu veux revivre l'année.</p>
    <div class="iw-mchoices">${mine(D).map(c => `<button type="button" class="iw-mchoice" data-iw-char="${c.id}"><b>${N(c.id)}</b><span>${plural(D.R[c.id].length, 'journée racontée', 'journées racontées')}</span></button>`).join('') || '<p>Aucun de tes personnages n\'a de journée cette année.</p>'}</div>
    <button type="button" class="iw-again" data-iw-pickclose>Plus tard</button></div></div>`;
  const show = (what) => {
    clear(); ui.pickShown = false;
    const c = what !== 'tribe' && C.find(x => x.id === what);
    host.innerHTML = `${head(!!c)}<div class="iw-in2">${c ? charHtml(D, c) : tribeHtml(D)}</div>${pickHtml()}`;
    host.scrollTop = 0;
    host.querySelectorAll('.iw-letters').forEach(el => { el.innerHTML = [...el.textContent].map((ch, i) => `<span style="animation-delay:${.5 + i * .08}s">${esc(ch)}</span>`).join(''); });
    observe('.iw-rv2, .iw-scene, .iw-game, .iw-honor, .iw-nono, .iw-alm, #iw-prise, .iw-trophy, .iw-duos', reveal, { threshold: .2 });
    observe('.iw-rv', el => { reveal(el); if (el.classList.contains('iw-frieze')) el.querySelectorAll('span').forEach((s, i) => s.style.transitionDelay = (i * .07) + 's'); }, { threshold: .2, rootMargin: '0px 0px -6% 0px' });
    if (!c) { tour(); quiz(); endWatch(); }
  };
  // Visite de la carte.
  const tour = () => { const st = stops(D), map = host.querySelector('.iw-map'); if (!map) return;
    const rider = host.querySelector('#iw-rider'), card = host.querySelector('#iw-tourcard'), trail = host.querySelector('#iw-trail'), pins = [...host.querySelectorAll('.iw-pin')], dots = [...host.querySelectorAll('#iw-dots i')];
    let cur = -1, playing = true, timer = 0; const seen = [];
    const go = i => { const p = st[i], prev = st[cur]; rider.classList.toggle('iw-flip', prev ? p.x < prev.x : false); rider.classList.add('iw-moving');
      rider.style.left = p.x + '%'; rider.style.top = p.y + '%'; if (!seen.includes(i)) seen.push(i);
      trail.setAttribute('points', seen.map(j => `${st[j].x},${st[j].y * .764}`).join(' '));
      pins.forEach((el, j) => { el.classList.toggle('iw-on', j === i); el.classList.toggle('iw-seen', seen.includes(j)); }); dots.forEach((el, j) => el.classList.toggle('iw-on', j === i));
      cur = i; setTimeout(() => { rider.classList.remove('iw-moving'); card.innerHTML = `<small>Yourte ${p.n} · ${esc(p.place)}</small><b>${p.who}</b>${p.lines.map(l => `<span>${l}</span>`).join('')}`;
        card.classList.remove('iw-pop'); void card.offsetWidth; card.classList.add('iw-pop'); }, still() ? 0 : 1500); };
    const loop = () => { clearInterval(timer); if (playing) { timer = setInterval(() => go((cur + 1) % st.length), 4200); ui.timers.push(timer); } };
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && cur < 0) { go(0); loop(); } else if (!e.isIntersecting) clearInterval(timer); else loop(); }), { root: host, threshold: .4 });
    o.observe(map); ui.obs.push(o);
    ui.tour = d => { if (d === 0) { playing = !playing; const b = host.querySelector('[data-iw-tour="0"]'); b.textContent = playing ? '❚❚' : '▶'; b.setAttribute('aria-label', playing ? 'Pause' : 'Lecture'); }
      else if (typeof d === 'string') go(+d); else go((cur + d + st.length) % st.length); loop(); }; };
  // Quiz.
  const quiz = () => { const qb = host.querySelector('#iw-qbox'); if (!qb) return; const Q = quizOf(D); let qi = 0, score = 0; ui.quizDone = false;
    const arrow = '<div class="iw-qarrow"><span class="iw-qtarget" aria-hidden="true"></span><svg class="iw-fly" viewBox="-6 -8 40 16" aria-hidden="true"><path d="M0 0 h30 M30 0 l-8 -6 M30 0 l-8 6 M0 0 l-6 -6 M0 0 l-6 6" stroke="#ece3d6" stroke-width="2.5" fill="none"/></svg></div>';
    const ask = () => { if (qi >= Q.length) { ui.quizDone = true; setTimeout(tryPick, 2500);
        const t = score === Q.length ? 'Œil de faucon' : score >= Q.length / 2 ? 'Bon pisteur' : 'Encore un peu de steppe à parcourir';
        qb.innerHTML = `<div class="iw-qscore"><span class="iw-qn">Ton score</span><b>${score} / ${Q.length}</b><span>${t}</span><button type="button" class="iw-tbtn" data-iw-qagain style="justify-self:center;padding:0 14px">Rejouer</button></div>`; return; }
      const x = Q[qi];
      qb.innerHTML = `<span class="iw-qn">Question ${qi + 1} sur ${Q.length}</span><p class="iw-qq">${x.q}</p>${arrow}<div class="iw-qopts">${x.o.map((id, i) => `<button type="button" class="iw-qopt" data-iw-q="${i}">${N(id)}</button>`).join('')}</div><p class="iw-qfb" aria-live="polite"></p>`; };
    ui.answer = i => { const x = Q[qi], good = i === x.a; if (good) score++;
      qb.querySelectorAll('.iw-qopt').forEach((o, j) => { o.disabled = true; if (j === x.a) o.classList.add('iw-good'); else if (j === i) o.classList.add('iw-bad'); });
      qb.querySelector('.iw-qarrow').classList.add(good ? 'iw-hit' : 'iw-miss');
      qb.querySelector('.iw-qfb').innerHTML = good ? `<span class="iw-ok">En plein dans la cible !</span> ${x.why}` : `<span class="iw-ko">Flèche perdue…</span> ${x.why}`;
      ui.timers.push(setTimeout(() => { qi++; ask(); }, 2300)); };
    ui.qagain = () => { qi = 0; score = 0; ask(); };
    ask(); };
  // Fenêtre de choix : s'ouvre seule quand la fin du wrap de la tribu reste à l'écran (jamais pendant le quiz).
  let endVis = false, quizVis = false, pickT = 0;
  const tryPick = () => { clearTimeout(pickT); if (endVis && !ui.pickShown) pickT = setTimeout(() => { if (endVis && !ui.pickShown && (!quizVis || ui.quizDone)) openPick(); }, 1500); };
  const endWatch = () => { const end = host.querySelector('#iw-endtribe'), qb = host.querySelector('#iw-qbox'); endVis = quizVis = false;
    const o1 = new IntersectionObserver(es => es.forEach(e => { endVis = e.isIntersecting; tryPick(); }), { root: host, threshold: 1 }); o1.observe(end); ui.obs.push(o1);
    if (qb) { const o2 = new IntersectionObserver(es => es.forEach(e => { quizVis = e.isIntersecting; if (!quizVis) tryPick(); }), { root: host, threshold: .15 }); o2.observe(qb); ui.obs.push(o2); } };
  const openPick = () => { ui.pickShown = true; const m = host.querySelector('#iw-pick'); m.hidden = false; m.querySelector('button')?.focus(); };
  const closePick = () => { const m = host.querySelector('#iw-pick'); if (m) m.hidden = true; };

  const close = () => { clear(); if (host) { host.hidden = true; host.innerHTML = ''; } document.documentElement.classList.remove('iw-lock'); };
  const open = async (what = 'tribe') => {
    box(); if (!host.isConnected) document.body.appendChild(host);
    const y = wrapYear();
    if (ext.y !== y) { try { Object.assign(ext, await (window.RP_SYNC?.iwLoad?.(y) || {}), { y }); } catch (e) { console.error('Wrap :', e); } }
    const whole = !window.RP_SYNC?.loadYear || await RP_SYNC.loadYear(y).then(() => true, () => false);
    const pv = publicView; publicView = true;
    try { D = compute(y); } finally { publicView = pv; }
    if (whole) try { jrpSync(D); } catch (e) { console.error('Wrap → Journée RP :', e); }
    if (what !== 'tribe' && !D.R[what]?.length) what = 'tribe';
    host.hidden = false; document.documentElement.classList.add('iw-lock'); show(what);
  };

  // Délégation des clics (accueil et fenêtre du wrap).
  document.addEventListener('click', e => {
    const t = e.target;
    const g = t.closest('[data-iw-gift]'); if (g) { const st = g.closest('.iw-gstage'); if (st.classList.contains('iw-open')) return; ui.gift = true; st.classList.add('iw-open');
      const bits = st.querySelector('.iw-bits'), col = ['#c9ae8f', '#b9785a', '#ece3d6', '#3a5784', '#9c6046'];
      bits.innerHTML = still() ? '' : Array.from({ length: 28 }, () => { const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
        return `<i style="background:${col[Math.floor(Math.random() * col.length)]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 60}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${.15 + Math.random() * .2}s"></i>`; }).join('');
      return; }
    if (t.closest('[data-iw-reclose]')) { ui.gift = false; const st = t.closest('.iw-gstage'); st.classList.remove('iw-open'); st.querySelector('.iw-bits').innerHTML = ''; return; }
    if (t.closest('[data-iw-open]')) return open('tribe');
    const fi = t.closest('[data-iw-fiche]'); if (fi) return open(fi.dataset.iwFiche);
    if (!host?.contains(t)) return;
    if (t.closest('[data-iw-close]')) return close();
    if (t.closest('[data-iw-back]')) return show('tribe');
    if (t.closest('[data-iw-pick]')) return openPick();
    if (t.closest('[data-iw-pickclose]') || t.id === 'iw-pick') return closePick();
    const ch = t.closest('[data-iw-char]'); if (ch) return show(ch.dataset.iwChar);
    const tb = t.closest('[data-iw-tour]'); if (tb) return ui.tour?.(+tb.dataset.iwTour);
    const pin = t.closest('[data-iw-pin]'); if (pin) return ui.tour?.(pin.dataset.iwPin);
    const q = t.closest('[data-iw-q]'); if (q && !q.disabled) return ui.answer?.(+q.dataset.iwQ);
    if (t.closest('[data-iw-qagain]')) return ui.qagain?.();
    const am = t.closest('[data-iw-alm]'); if (am) return almEdit(+am.dataset.iwAlm);
    const ai = t.closest('[data-iw-almic]'); if (ai) { host.querySelector('#iw-almic').value = ai.dataset.iwAlmic;
      host.querySelectorAll('[data-iw-almic]').forEach(x => x.classList.toggle('iw-on', x === ai)); return; }
    if (t.closest('[data-iw-almsave]')) return almSave(false);
    if (t.closest('[data-iw-almreset]')) return almSave(true);
    if (t.closest('[data-iw-almcancel]')) { host.querySelector('#iw-almform').hidden = true; return; }
  });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !host || host.hidden) return; const m = host.querySelector('#iw-pick'); if (m && !m.hidden) closePick(); else close(); });

  // Almanach : écrire ou modifier le moment d'un mois (Nono).
  let almM = null;
  const ALM_ICONS = ['❄️', '🏮', '🐑', '🌸', '🌾', '☀️', '🍂', '🌕', '🔥', '⛺', '🐎', '🏹', '🦅', '🐺', '🐻', '🥛', '🍖', '🎉', '🎂', '💍', '👶', '🕊️', '⚔️', '🔨', '📯', '🧭', '🌙', '⭐'];
  const almEdit = m => { almM = m; const f = host.querySelector('#iw-almform'), v = ext.alm?.[m] || {}, auto = almAuto(D, m);
    f.hidden = false;
    f.innerHTML = `<b>${MONTHS[m].replace(/^./, x => x.toUpperCase())}</b>
      <label>Icône <input id="iw-almic" maxlength="4" value="${esc(v.ic || auto?.ic || '▼')}"></label>
      <span class="iw-almics" role="group" aria-label="Choisir une icône">${ALM_ICONS.map(x => `<button type="button" data-iw-almic="${x}" aria-label="Icône ${x}">${x}</button>`).join('')}</span>
      <label>Moment marquant <input id="iw-almt" maxlength="90" value="${esc(v.t || '')}" placeholder="${esc(auto?.t || 'Ce qui a marqué ce mois')}"></label>
      <span class="iw-almbtns"><button type="button" class="iw-rbtn" data-iw-almsave>Enregistrer</button>${v.t ? '<button type="button" class="iw-again" data-iw-almreset>Revenir au moment automatique</button>' : ''}<button type="button" class="iw-again" data-iw-almcancel>Annuler</button></span>`;
    f.querySelector('#iw-almt').focus(); };
  const almSave = reset => { const m = almM; if (m == null) return;
    const v = reset ? null : { ic: host.querySelector('#iw-almic').value.trim() || '▼', t: host.querySelector('#iw-almt').value.trim() };
    if (v && !v.t) return host.querySelector('#iw-almt').focus();
    ext.alm = { ...ext.alm }; if (v) ext.alm[m] = v; else delete ext.alm[m];
    window.RP_SYNC?.iwAlm?.(ext.y, m, v);
    const top0 = host.scrollTop; show('tribe'); host.scrollTop = top0; host.querySelectorAll('.iw-rv2,.iw-alm').forEach(reveal); };

  // ---------- Accueil : le cadeau ----------
  const giftHtml = () => {
    if (!wrapVisible()) return '';
    const L = C.filter(c => c.player === me && c.groups.includes('Khurdans') && has(c.id)).map(c => c.name);
    const sub = !L.length ? '' : L.length > 3 ? `Puis celles de vos ${L.length} personnages.` : `Puis ${L.length > 1 ? 'celles' : 'celle'} de ${L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L.at(-1) : L[0]}.`;
    return `<section class="iw iw-home" aria-label="Surprise de Nono"><div class="iw-gstage${ui.gift ? ' iw-open' : ''}">
      <button type="button" class="iw-gift" data-iw-gift aria-label="Ouvrir le cadeau : Nono vous a préparé une surprise !">${SV.giftin}</button>
      <p class="iw-gmsg"><b>Nono vous a préparé une surprise !</b><span>Touche le cadeau pour l'ouvrir</span></p>
      <div class="iw-reveal"><p class="iw-kick">▼ Tribu Khurdan ▼</p><p class="iw-rname">L'année ${wrapYear()} de l'Iloh</p>${sub ? `<p class="iw-rsub">${esc(sub)}</p>` : ''}
        <button type="button" class="iw-rbtn" data-iw-open>Découvrir mon wrap</button><button type="button" class="iw-again" data-iw-reclose>Refermer le cadeau</button></div>
    </div>${wrapReady() ? '' : '<p class="iw-secret">Aperçu secret de Nono : invisible pour tous jusqu\'au 27 décembre à 14 h.</p>'}</section>`;
  };

  // ---------- Images pour Discord : version figée (tout affiché, sans quiz ni boutons) ----------
  const shot = async (what, ratio) => {
    const y = wrapYear(); if (ext.y !== y) { try { Object.assign(ext, await (window.RP_SYNC?.iwLoad?.(y) || {}), { y }); } catch {} }
    const pv = publicView; publicView = true; let html;
    try { D = compute(y); if (what === 'tribe') { try { jrpSync(D); } catch {} } const c = what !== 'tribe' && C.find(x => x.id === what); html = c ? charHtml(D, c, true) : tribeHtml(D, true); } finally { publicView = pv; }
    const el = Object.assign(document.createElement('div'), { className: 'iw iw-static' });
    el.style.cssText = 'position:fixed;left:-10000px;top:0;width:480px;padding:14px;background:#0b111c';
    el.innerHTML = html; document.body.appendChild(el);
    el.querySelectorAll('.iw-count').forEach(x => x.textContent = x.dataset.n);
    el.querySelectorAll('.iw-letters').forEach(x => { x.textContent = x.textContent; });
    try { const h2i = await loadH2I(); await document.fonts.ready; await Promise.all([...el.querySelectorAll('img')].map(i => i.decode?.().catch(() => {})));
      return await h2i.toBlob(el, { pixelRatio: ratio, backgroundColor: '#0b111c', cacheBust: true }); }
    finally { el.remove(); }
  };
  // Le personnage a-t-il au moins une journée cette année ? (gardé une minute : l'accueil se redessine souvent)
  const hasMemo = {};
  const has = id => { const y = wrapYear(), k = id + ':' + y, m = hasMemo[k]; if (m && Date.now() - m.t < 6e4) return m.v;
    const pv = publicView; publicView = true; let v; try { v = yearDays(y).some(d => dayRecord(C.find(c => c.id === id), d)); } finally { publicView = pv; }
    hasMemo[k] = { v, t: Date.now() }; return v; };
  return { open, close, giftHtml, shot, has, tribe };
})();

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
