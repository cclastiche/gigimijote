"""Prépare les images d'une recette. Demande Pillow (et pillow-heif pour les photos d'iPhone en HEIC).

  python3 outils/photo.py plat <recette> <image> [x y côté]     photo ronde : carré à garder, en pixels de l'image droite
  python3 outils/photo.py feuille <recette> <image> [image...]  feuille d'origine : pages mises l'une sous l'autre
  ajouter --tourne 90 pour tourner l'image dans le sens des aiguilles d'une montre

Les données cachées (lieu, appareil) sont enlevées. Une image existante n'est jamais remplacée sans --remplace.
"""
import os, sys
from PIL import Image, ImageOps
try:
    import pillow_heif; pillow_heif.register_heif_opener()
except ImportError: pass
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')

def option(a, nom, valeur=False):
    if nom not in a: return None
    i = a.index(nom); v = a[i + 1] if valeur else True
    del a[i:i + (2 if valeur else 1)]
    return v

def ouvrir(f, tourne):
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    return im.rotate(-tourne, expand=True, resample=Image.BICUBIC, fillcolor='white') if tourne else im

def garder(im, chemin, remplace, **q):
    if os.path.exists(chemin) and not remplace: sys.exit('existe déjà : ' + os.path.relpath(chemin) + ' (ajouter --remplace)')
    propre = Image.new('RGB', im.size); propre.paste(im); propre.save(chemin, **q)
    print(os.path.relpath(chemin), im.size)

a = sys.argv[1:]
remplace, tourne = option(a, '--remplace'), float(option(a, '--tourne', True) or 0)
if len(a) < 3 or a[0] not in ('plat', 'feuille'): sys.exit(__doc__)
quoi, nom, reste = a[0], a[1], a[2:]
if quoi == 'plat':
    im = ouvrir(reste[0], tourne); l, h = im.size
    if len(reste) == 4: x, y, c = map(int, reste[1:])
    elif len(reste) == 1: c = min(l, h); x, y = (l - c) // 2, (h - c) // 2
    else: sys.exit(__doc__)
    if x < 0 or y < 0 or x + c > l or y + c > h: sys.exit(f'le carré sort de l\'image ({l} x {h})')
    im = im.crop((x, y, x + c, y + c))
    if c < 400: print(f'attention : {c} px seulement, la photo sera peut-être floue')
    for suffixe, t in (('', min(c, 880)), ('-s', 440)):
        garder(im.resize((t, t), Image.LANCZOS), f'{RACINE}/plats/{nom}{suffixe}.webp', remplace, quality=84, method=6)
else:
    pages = []
    for f in reste:
        im = ouvrir(f, tourne)
        pages.append(im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS) if im.width > 1200 or len(reste) > 1 else im)
    tout = Image.new('RGB', (max(p.width for p in pages), sum(p.height for p in pages)), 'white'); y = 0
    for p in pages: tout.paste(p, (0, y)); y += p.height
    garder(tout, f'{RACINE}/{nom}-original.jpg', remplace, quality=85, optimize=True)
