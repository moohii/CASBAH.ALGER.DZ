# Ribbon Effect — CASBAH ALGER

Une expérience plein écran inspirée des galeries « ruban » en WebGL : les dix projets du
fonds Casbah Alger défilent sur un ruban courbe qui s'enroule autour du spectateur.

Réalisée à partir de l'observation du comportement de <https://josesentis.com/> (capture
REA / navigateur), avec une implémentation originale : shaders GLSL écrits pour ce projet,
code JavaScript sans dépendance, contenus et visuels propres à Casbah Alger.

## Lancer

Le dossier est statique. Depuis la racine du dépôt :

```powershell
python -m http.server 5500 --bind 127.0.0.1 --directory .
```

puis ouvrir <http://127.0.0.1:5500/ribbon-effect/>.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure : en-tête HUD, scène, index incliné, fiche projet, menu, préchargeur |
| `style.css` | Palette claire `#e3e7ea` / encre `#1f2430` / accent `#fff700`, HUD, fiches, responsive |
| `app.js` | Données des 10 projets, rendu WebGL2 (ruban + shaders), interactions, accessibilité |
| `assets/covers/` | Couvertures éditoriales 960×640 générées pour chaque projet |
| `assets/favicon.svg` | Favicon |

## Fonctionnement

- **Géométrie** : chaque tuile est un maillage subdivisé (44×6) projeté sur un chemin
  courbe analytique (`pathAt(s)`), avec une caméra placée à l'intérieur de la courbe.
- **Shader de sommet** : projection perspective du ruban, puis « spread » : les tuiles
  voisines sont agrandies et poussées vers les bords de l'écran, autour de leur ligne
  médiane, pour créer l'effet de tunnel.
- **Shader de fragment** : échantillonnage des couvertures avec biais de mipmap (flou de
  bord), aberration chromatique RGB croissante vers les bords, parallaxe de zoom/pan au
  survol, fondu alpha pour l'aspect verre dépoli.
- **Navigation** : glisser à la souris ou au doigt, molette, flèches gauche/droite,
  clic sur l'index, `Entrée` pour ouvrir la fiche, `Échap` pour fermer.
- **Sans WebGL2** : liste de secours des projets.

## Accessibilité & performance

- Raccourcis clavier, lien d'évitement, `aria-hidden`/`inert` gérés pour les panneaux,
  textes alternatifs et description hors écran, `prefers-reduced-motion` respecté.
- Rendu limité à 2× la densité de pixels, textures mipmappées, un seul programme GLSL,
  une passe de dessin par tuile visible.
