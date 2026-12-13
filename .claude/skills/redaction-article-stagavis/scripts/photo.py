#!/usr/bin/env python3
"""Photo Unsplash -> WebP 640, 1200 et 1800 px pour les guides Stagavis.

Usage (depuis la racine du projet) :
  python3 .claude/skills/redaction-article-stagavis/scripts/photo.py "https://images.unsplash.com/photo-…" cle-de-la-photo

Crée public/assets/img/photos/<clé>-640.webp, -1200.webp et -1800.webp (comme les autres photos
du site), puis affiche la ligne à ajouter dans PHOTOS (src/config.mjs) : il reste à remplir
`by` (photographe, tel qu'affiché sur Unsplash) et `alt`.
Unsplash seulement : le site crédite toutes ses photos « Unsplash (licence Unsplash) ».
"""
import io
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

OUT_DIR = os.path.join('public', 'assets', 'img', 'photos')
WIDTHS = (640, 1200, 1800)
UA = {'User-Agent': 'static-site-photo-import/1.0'}


def fetch(url, retries=4):
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                wait = 10 * (attempt + 1)
                print(f'  Débit limité (429), nouvel essai dans {wait} s…', file=sys.stderr)
                time.sleep(wait)
                continue
            raise


def main(url, key):
    from PIL import Image  # Pillow

    host = urllib.parse.urlparse(url).hostname or ''
    if host != 'images.unsplash.com':
        sys.exit("Adresse attendue : https://images.unsplash.com/photo-… (photo Unsplash, licence Unsplash).")
    if not re.fullmatch(r'[a-z0-9-]+', key):
        sys.exit('Clé : minuscules, chiffres et tirets uniquement (ex. convention-signature).')
    base = url.split('?')[0]
    im = Image.open(io.BytesIO(fetch(f'{base}?auto=format&fm=jpg&q=90&w=2000'))).convert('RGB')
    w, h = im.size
    if w < 1800:
        print(f'Attention : l\'original ne fait que {w} px de large, la version 1800 sera agrandie.', file=sys.stderr)
    os.makedirs(OUT_DIR, exist_ok=True)
    for tw in WIDTHS:
        out = os.path.join(OUT_DIR, f'{key}-{tw}.webp')
        im.resize((tw, round(h * tw / w)), Image.LANCZOS).save(out, 'WEBP', quality=72, method=6)
        print(f'OK  {out}  {os.path.getsize(out) // 1024} Ko')
    ratio = w / h
    if ratio > 2 or ratio < 0.6:
        print('Attention : format très allongé, vérifier le recadrage sur la carte du guide.', file=sys.stderr)
    print('\nLigne à ajouter dans PHOTOS (src/config.mjs), à compléter :')
    print(f'  "{key}": {{ w: {w}, h: {h}, by: "[photographe]", alt: "[ce que montre la photo, moins de 125 caractères]" }},')


if __name__ == '__main__':
    if len(sys.argv) == 3:
        main(sys.argv[1], sys.argv[2])
    else:
        print(__doc__)
        sys.exit(1)
