"""Fabrique la version test (Artefact) : l'aperçu, avec des journées d'exemple. Rien n'est lu ni écrit en ligne.
Usage : python3 dev/version-test/fabriquer.py dossier-de-sortie   (index.html et les images de l'appli)"""
import sys, pathlib, shutil
D = pathlib.Path(__file__).parent; dev = D.parent; out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
def one(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
s = (dev / 'apercu.html').read_text()
s = one(s, '</style>', '.vt { margin: 0 auto 1rem; max-width: 46rem; padding: .7rem 1rem; border: 1px dashed #c9ae8f; border-radius: 3px; font-size: .92rem; line-height: 1.5; }\n</style>')
s = one(s, '<main><div class="wrap" id="view"></div></main>', '<main><p class="vt">Version test : les journées communes sont des exemples inventés et rien n\'est enregistré. Touche un nom pour voir ses propres liens.</p><div class="wrap" id="view"></div></main>')
s = one(s, 'const daysOf = id => {', 'const daysOf = id => { return EX_JOURS[id];')
s = one(s, "initPlaces();\ntry {", "initPlaces();\n" + (D / 'exemples.js').read_text() + "try {")
s = one(s, "go('home');\n</script>", "go('tamachag');\n</script>")
i = s.index('</title>') + 8
desc = "Version test de l'onglet Liens d'Iloh Khurdan : chaque personnage au centre, entouré de ceux avec qui il passe ses journées, avec des exemples inventés. Thème bleu nuit et ocre."
s = '<!DOCTYPE html>\n<html lang="fr">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + s[:i] + f'\n<meta name="claude:search" content="{desc}">' + s[i:]
(out / 'index.html').write_text(s)
for f in [p for p in dev.parent.glob('*.webp') if p.name in s] + list(dev.parent.glob('shagai-*.webp')): shutil.copy(f, out / f.name)
print(sorted(p.name for p in out.iterdir()))
