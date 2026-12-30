
// ---------- Wrap de l'Iloh : cadeau sur l'accueil, l'année de la tribu, puis le wrap de chaque personnage ----------
// Ouvert du 27 décembre à 14 h au 10 janvier à 5 h (wrapReady) ; avant, seul l'aperçu secret (#apercu-wrap) le montre à Nono.
// Rien d'intime : ni nuits, ni activités privées. Tribu = personnages du groupe « Khurdans », y compris ceux remplis sur Journée RP.
// Données en plus des fiches : shared/almanach-AAAA (moments écrits par Nono, mois 0 à 11) et shared/selle-AAAA-12 (course du Naadam).
const IW = (() => {
  const SV = {"scene": "<div class=\"iw-scene\" aria-hidden=\"true\">\n      <svg viewBox=\"0 0 1200 260\" preserveAspectRatio=\"xMidYMax slice\">\n        <defs><linearGradient id=\"sky2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#111a2a\"/><stop offset=\".55\" stop-color=\"#3a5784\"/><stop offset=\"1\" stop-color=\"#c9ae8f\"/></linearGradient></defs>\n        <rect width=\"1200\" height=\"260\" fill=\"url(#sky2)\"/>\n        <circle cx=\"900\" cy=\"170\" r=\"46\" fill=\"#ffd98a\" opacity=\".9\"/>\n        <path d=\"M0 190 Q200 150 420 182 T840 170 T1200 180 V260 H0Z\" fill=\"#6e4f36\"/>\n        <g class=\"iw-camp\"><g class=\"iw-yr\" style=\"transition-delay:0.1s\" transform=\"translate(330 206) scale(1)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.25s\" transform=\"translate(390 210) scale(0.8)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.4s\" transform=\"translate(445 204) scale(1.1)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.55s\" transform=\"translate(505 210) scale(0.75)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.7s\" transform=\"translate(560 206) scale(0.95)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g><g class=\"iw-yr\" style=\"transition-delay:0.85s\" transform=\"translate(620 209) scale(0.7)\"><path d=\"M-22 0 v-14 q22-22 44 0 v14z\" fill=\"#efe2c8\"/><path d=\"M-22 -14 q22-22 44 0\" fill=\"none\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path d=\"M-5 0 v-10 h10 v10z\" fill=\"#8a3b2a\"/><path d=\"M-22 -6 h44\" stroke=\"#c9774a\" stroke-width=\"2\"/></g></g>\n        <path d=\"M0 222 Q260 200 560 220 T1200 214 V260 H0Z\" fill=\"#3a2c1f\"/>\n        <g class=\"iw-raptor iw-r1\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n        <g class=\"iw-raptor iw-r2\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n        <g class=\"iw-raptor iw-dive\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n        <g class=\"iw-volley\">\n          <g class=\"iw-arw iw-a1\"><path d=\"M0 0 h22 M22 0 l-6 -4 M22 0 l-6 4 M0 0 l-5 -4 M0 0 l-5 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g><g class=\"iw-arw iw-a2\"><path d=\"M0 0 h22 M22 0 l-6 -4 M22 0 l-6 4 M0 0 l-5 -4 M0 0 l-5 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g><g class=\"iw-arw iw-a3\"><path d=\"M0 0 h22 M22 0 l-6 -4 M22 0 l-6 4 M0 0 l-5 -4 M0 0 l-5 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g>\n        </g>\n        <g class=\"iw-riders\" fill=\"#120d09\">\n          <g class=\"iw-bear\"><g class=\"iw-bw\"><path d=\"M2 -12 C2 -18 10 -22 20 -22 C26 -22 30 -26 36 -25 C40 -25 43 -22 45 -20 L47 -23 L49 -21 C52 -21 55 -18 59 -15 L60 -12 L55 -11 C51 -10 47 -11 45 -9 L44 0 L39 0 L38 -6 L34 -6 L33 0 L28 0 L28 -7 C22 -6 16 -6 12 -7 L12 0 L7 0 L6 -8 L4 0 L0 0 L1 -8 C0 -9 1 -11 2 -12 Z\"/></g></g>\n          <g class=\"iw-lane iw-l1\" transform=\"translate(0 226)\"><g class=\"iw-rd\"><g class=\"iw-bob\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/><path class=\"iw-bowl\" d=\"M27 -20 q8 6 0 14\" fill=\"none\" stroke=\"#120d09\" stroke-width=\"1.5\"/></g></g></g>\n          <g class=\"iw-lane iw-l2\" transform=\"translate(0 236) scale(.85)\"><g class=\"iw-rd\"><g class=\"iw-bob\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/><path class=\"iw-bowl\" d=\"M27 -20 q8 6 0 14\" fill=\"none\" stroke=\"#120d09\" stroke-width=\"1.5\"/></g></g></g>\n          <g class=\"iw-lane iw-l3\" transform=\"translate(0 244) scale(1.1)\"><g class=\"iw-rd\"><g class=\"iw-bob\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/><path class=\"iw-bowl\" d=\"M27 -20 q8 6 0 14\" fill=\"none\" stroke=\"#120d09\" stroke-width=\"1.5\"/></g></g></g>\n        </g>\n        <path d=\"M0 246 Q300 236 600 248 T1200 244 V260 H0Z\" fill=\"#241a12\"/>\n      </svg>\n    </div>", "tg": ["<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path d=\"M4 30 v-10 q20-24 40 0 v10z\" fill=\"#efe2c8\"/><path d=\"M19 30 v-9 h10 v9z\" fill=\"#8a3b2a\"/></svg>", "<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path class=\"iw-shaft\" d=\"M2 16 h40 M42 16 l-8 -6 M42 16 l-8 6 M2 16 l-5 -5 M2 16 l-5 5\" stroke=\"#efe2c8\" stroke-width=\"2.5\" fill=\"none\"/></svg>", "<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path d=\"M8 30 l8-14 6 8 6-12 12 18z\" fill=\"#9fb56a\"/><path d=\"M28 12 v-10 l8 3 -8 3\" fill=\"#c9774a\"/></svg>", "<svg class=\"iw-ic\" viewBox=\"0 0 48 32\"><path d=\"M8 4 v26\" stroke=\"#9c6b3e\" stroke-width=\"2\"/><path class=\"iw-flag\" d=\"M9 5 q12 -4 22 2 q8 4 14 0 v12 q-6 4 -14 0 q-10 -6 -22 -2z\" fill=\"#5b8fd6\"/></svg>", "<svg class=\"iw-ic iw-hawk\" viewBox=\"-30 -14 60 32\" fill=\"#e0b062\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></svg>", "<svg class=\"iw-ic iw-duo\" viewBox=\"0 -26 100 34\" fill=\"#efe2c8\"><g transform=\"translate(4 0)\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/></g><g transform=\"translate(50 2) scale(.9)\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/></g></svg>"], "nscene": "<svg viewBox=\"0 -20 600 170\" preserveAspectRatio=\"xMidYMax slice\">\n          <rect y=\"-20\" width=\"600\" height=\"170\" fill=\"url(#sky2)\"/>\n          <path d=\"M0 120 Q150 100 300 116 T600 110 V150 H0Z\" fill=\"#3a2c1f\"/>\n          <g class=\"iw-banners\">\n            <g class=\"iw-bn\" transform=\"translate(180 120)\"><path d=\"M0 0 v-78\" stroke=\"#c9ae8f\" stroke-width=\"2.5\"/><circle cy=\"-80\" r=\"3.5\" fill=\"#c9ae8f\"/><path class=\"iw-tail\" d=\"M-2 -74 q-10 18 -6 38 q4 -14 10 -22 q2 16 -2 34 q8 -18 6 -36 q6 12 4 28 q4 -16 -2 -34z\" fill=\"#ece3d6\"/></g>\n            <g class=\"iw-bn\" transform=\"translate(300 122)\"><path d=\"M0 0 v-74\" stroke=\"#c9ae8f\" stroke-width=\"3\"/><path d=\"M-6 -78 l6 -10 6 10z\" fill=\"#c9ae8f\"/><path class=\"iw-tail\" d=\"M-2 -70 q-12 18 -8 38 q4 -12 12 -20 q2 16 -2 34 q10 -18 8 -36 q6 12 4 28 q4 -16 -2 -34z\" fill=\"#b9785a\"/></g>\n            <g class=\"iw-bn\" transform=\"translate(420 120)\"><path d=\"M0 0 v-78\" stroke=\"#c9ae8f\" stroke-width=\"2.5\"/><circle cy=\"-80\" r=\"3.5\" fill=\"#c9ae8f\"/><path class=\"iw-tail\" d=\"M-2 -74 q-10 18 -6 38 q4 -14 10 -22 q2 16 -2 34 q8 -18 6 -36 q6 12 4 28 q4 -16 -2 -34z\" fill=\"#ece3d6\"/></g>\n          </g>\n          <g class=\"iw-nhorse\" fill=\"#120d09\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></g>\n        </svg>", "gic": ["<svg class=\"iw-gic\" viewBox=\"0 0 48 40\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"9\" r=\"5\"/><circle cx=\"32\" cy=\"9\" r=\"5\"/><path d=\"M8 38 l4-14 8-8 4 6 4-6 8 8 4 14z\"/></svg>", "<svg class=\"iw-gic iw-target\" viewBox=\"0 0 48 40\" aria-hidden=\"true\"><circle cx=\"34\" cy=\"20\" r=\"14\" fill=\"none\" stroke=\"#ece3d6\" stroke-width=\"2\"/><circle cx=\"34\" cy=\"20\" r=\"8\" fill=\"none\" stroke=\"#b9785a\" stroke-width=\"2\"/><circle cx=\"34\" cy=\"20\" r=\"3\" fill=\"#c9ae8f\"/><path class=\"iw-garrow\" d=\"M2 20 h28 M30 20 l-5 -4 M30 20 l-5 4\" stroke=\"#ece3d6\" stroke-width=\"2\" fill=\"none\"/></svg>", "<svg class=\"iw-gic iw-run\" viewBox=\"-4 -28 56 34\" aria-hidden=\"true\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></svg>"], "cans": "<div class=\"iw-cans\" aria-hidden=\"true\">\n          <figure class=\"iw-can iw-c1\"><svg viewBox=\"0 0 64 48\"><path d=\"M6 30 q-2-14 12-20 q14-6 28 0 q14 8 10 22 q-4 10-24 10 q-24 0-26-12z\" fill=\"#9b3a2e\"/><path d=\"M14 22 q10-8 22-6 M12 30 q14-6 32-2 M20 37 q12-2 24 0\" stroke=\"#e8c9a8\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M50 22 l10-6 q3-2 4 1 q1 3-2 4 l-10 6\" fill=\"#efe2c8\"/><circle cx=\"62\" cy=\"16\" r=\"3\" fill=\"#efe2c8\"/></svg><figcaption>Viande de yak</figcaption></figure>\n          <figure class=\"iw-can iw-c2\"><svg viewBox=\"0 0 64 48\"><path d=\"M30 6 q-4 0-4 4 v4 q-14 4-16 18 q-2 14 22 14 q24 0 22-14 q-2-14-16-18 v-4 q0-4-4-4z\" fill=\"#8a5a36\"/><path d=\"M26 14 q6 3 12 0\" stroke=\"#5e3b22\" stroke-width=\"2\" fill=\"none\"/><path d=\"M18 30 q14 6 28 0\" stroke=\"#a8754d\" stroke-width=\"2\" fill=\"none\" stroke-dasharray=\"3 3\"/><path d=\"M10 26 q-8-14 4-22\" stroke=\"#5e3b22\" stroke-width=\"2.4\" fill=\"none\"/><rect x=\"27\" y=\"2\" width=\"10\" height=\"6\" rx=\"2\" fill=\"#c9ae8f\"/></svg><figcaption>Outre d'airag</figcaption></figure>\n          <figure class=\"iw-can iw-c3\"><svg viewBox=\"0 0 64 48\"><ellipse cx=\"32\" cy=\"38\" rx=\"28\" ry=\"7\" fill=\"#6e4f36\"/><ellipse cx=\"32\" cy=\"36\" rx=\"26\" ry=\"6\" fill=\"#8a6a48\"/><path d=\"M14 33 l6-8 7 2 1 7z M26 32 l3-10 8 1 0 9z M38 33 l2-9 8 2 -2 8z M20 24 l5-7 6 3 -2 6z M33 22 l4-7 6 4 -3 5z\" fill=\"#f2ead8\" stroke=\"#d6c7a6\" stroke-width=\"1\"/></svg><figcaption>Aaruul séché</figcaption></figure>\n        </div>", "sky": "<svg viewBox=\"0 0 400 230\" preserveAspectRatio=\"xMidYMax slice\">\n          <defs><linearGradient id=\"dusk\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#111a2a\"/><stop offset=\".55\" stop-color=\"#3a5784\"/><stop offset=\"1\" stop-color=\"#c9ae8f\"/></linearGradient></defs>\n          <rect width=\"400\" height=\"230\" fill=\"url(#dusk)\"/>\n          <circle class=\"iw-sun\" cx=\"200\" cy=\"150\" r=\"34\" fill=\"#ffd98a\"/>\n          <path class=\"iw-hill iw-h3\" d=\"M0 160 Q80 120 160 150 T320 140 T400 150 V230 H0Z\" fill=\"#7a5a3e\"/>\n          <path class=\"iw-hill iw-h2\" d=\"M0 180 Q100 150 200 175 T400 170 V230 H0Z\" fill=\"#5a4330\"/>\n          <g class=\"iw-yurts\" fill=\"#efe2c8\"><path d=\"M250 178 q14-16 28 0 v8 h-28z\"/><path d=\"M286 181 q10-11 20 0 v6 h-20z\"/><path d=\"M262 176 l3-6 3 6\" fill=\"#c9774a\"/></g>\n          <path class=\"iw-hill iw-h1\" d=\"M0 200 Q120 180 220 200 T400 195 V230 H0Z\" fill=\"#2f2419\"/>\n          <g class=\"iw-eagle\" fill=\"#1a130d\"><path d=\"M0 0 q-14-8-26-4 q12 0 22 8 q-12 2-20 10 q14-6 24-6 q10 0 24 6 q-8-8-20-10 q10-8 22-8 q-12-4-26 4z\"/></g>\n          <g class=\"iw-grass\" stroke=\"#4a3a22\" stroke-width=\"1.4\" fill=\"none\"><path d=\"M20 230 q2-14 -2-24\"/><path d=\"M26 230 q4-12 6-20\"/><path d=\"M370 230 q-2-14 4-22\"/><path d=\"M378 230 q2-10 -1-18\"/><path d=\"M110 230 q3-10 0-16\"/><path d=\"M300 230 q-3-12 2-19\"/></g>\n        </svg>", "knot": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 7h10v10H7zM4 12h3M17 12h3M12 4v3M12 17v3\"/></svg>", "huntfield": "<svg viewBox=\"0 0 300 40\"><path class=\"iw-arrow-path\" d=\"M6 30 Q150 -6 294 22\" fill=\"none\" stroke=\"#e0b06255\" stroke-dasharray=\"3 5\"/><g class=\"iw-arrow\"><path d=\"M0 0 h18 M18 0 l-6 -4 M18 0 l-6 4 M0 0 l-4 -4 M0 0 l-4 4\" stroke=\"#efe2c8\" stroke-width=\"2\" fill=\"none\"/></g></svg>", "ride": "<svg viewBox=\"0 0 400 90\" preserveAspectRatio=\"xMidYMax slice\"><path d=\"M0 70 Q100 55 200 68 T400 64 V90 H0Z\" fill=\"#2f2419\"/>\n        <g class=\"iw-rider\" fill=\"#120d09\"><path d=\"M0 52 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 36 q2-8 8-8 l2 10z\"/></g></svg>", "pscene": "<svg viewBox=\"0 0 600 120\" preserveAspectRatio=\"xMidYMax slice\"><defs><linearGradient id=\"psky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#0d1524\"/><stop offset=\"1\" stop-color=\"#2a3550\"/></linearGradient></defs><rect width=\"600\" height=\"120\" fill=\"url(#psky)\"/><path d=\"M0 108 q120-26 240-8 t220-6 t140 4 V120 H0z\" fill=\"#1b2638\"/><g class=\"iw-pdive\"><path d=\"M0 0 q-14 -10 -30 -6 q14 2 20 8 q-18 2 -26 12 q16 -6 30 -4 l6 4 6 -4 q14 -2 30 4 q-8 -10 -26 -12 q6 -6 20 -8 q-16 -4 -30 6z\" fill=\"#c9ae8f\"/></g></svg>", "tourider": "<svg viewBox=\"-4 -28 56 34\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></svg>", "giftin": "<span class=\"iw-rays\" aria-hidden=\"true\"></span>\n        <span class=\"iw-lid\" aria-hidden=\"true\"><i class=\"iw-bow iw-l\"></i><i class=\"iw-bow iw-r\"></i><i class=\"iw-knotc\"></i></span>\n        <span class=\"iw-box\" aria-hidden=\"true\"><i class=\"iw-rib\"></i></span>\n        <span class=\"iw-bits\" aria-hidden=\"true\"></span>", "duo": "<svg viewBox=\"-4 -28 56 34\"><path d=\"M0 0 c6-8 18-10 30-8 l8-8 4 2-4 8 c4 2 6 6 6 10 l-4 0-2-6-20 2-4 6-4 0 2-8z\"/><path d=\"M20 -16 q2-8 8-8 l2 10z\"/></svg>"};
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MON3 = ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
  // 2026 : tribu et ordre figés tels qu'à l'ouverture du wrap (Sheyen, invitée depuis, y garde son année ; l'ordre départage les égalités).
  const TRIBE_OF = { 2026: ['tamachag', 'khokkutsai', 'ankhbayar', 'tengis', 'taiga', 'inkaraa', 'khubunjin', 'ogloo', 'javkhaanhun', 'shiruun', 'djokhodthai', 'sheyen',
    'uranchimeg', 'buyan', 'cheyenne', 'taivan', 'altan', 'henbilee', 'boroo', 'reaksa'] };
  const tribe = y => TRIBE_OF[y] ? TRIBE_OF[y].map(id => C.find(c => c.id === id)).filter(Boolean) : C.filter(c => c.groups.includes('Khurdans'));
  const byName = (a, b) => a.name.localeCompare(b.name, 'fr');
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
    const T = tribe(y), days = yearDays(y), R = {}, H = {}, F = {};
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
  const mine = D => D.live.filter(c => c.player === me).sort(byName);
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
    const L = tribe(wrapYear()).filter(c => c.player === me && has(c.id)).sort(byName).map(c => c.name);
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
