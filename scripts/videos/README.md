# Vidéos VoxPop (décryptages et shorts)

Les 26 décryptages et les 9 shorts sont fabriqués par ces scripts : une voix de synthèse lit le texte, une page web anime les visuels, ffmpeg encode.

| Fichier | Rôle |
| --- | --- |
| `scripts.mjs` | Le texte dit et le visuel de chaque scène. C'est le seul fichier à modifier pour changer une vidéo. |
| `affichage.mjs` | Écrit les nombres en chiffres dans les sous-titres. |
| `voix.py` | Étape 1 : la voix (trois prises par vidéo, la meilleure est gardée) et le minutage de chaque phrase. |
| `scene.html` | Les animations, avec la palette, les icônes et les motifs du site. |
| `rendu.mjs` | Étape 2 : les images, l'encodage et les données du site. |
| `vignettes.mjs` | Étape 3 : la petite image de chaque chapitre des décryptages. |

Pour chaque vidéo, `public/videos/` contient trois fichiers : `<id>.mp4` (720p), `<id>-480.mp4` (économie de données) et `<id>.m4a` (audio seul).
`src/data/videos/` contient les durées et les sous-titres. Ne pas les modifier à la main.
Chaque scène d'un décryptage est un chapitre sur le site : son titre s'écrit dans `src/data/chapitres.ts`, dans l'ordre des scènes, et son image est dans `public/videos/chapitres/`.

## Refaire une vidéo

Il faut Google Chrome, une carte graphique NVIDIA (8 Go de mémoire ou plus), [uv](https://docs.astral.sh/uv/) et un dossier d'outils en dehors du projet (ils pèsent trop lourd pour être des dépendances du site) :

```bash
mkdir outils && cd outils && npm init -y
npm i playwright-core ffmpeg-static
uv venv --python 3.12 py
uv pip install --python py/Scripts/python.exe --extra-index-url https://download.pytorch.org/whl/cu128 --index-strategy unsafe-best-match torch==2.8.0+cu128 torchaudio==2.8.0+cu128 qwen-tts
mkdir voix-modeles && cd voix-modeles
curl -LO https://huggingface.co/kyutai/tts-voices/resolve/main/cml-tts/fr/4482_3103_000063-0001_enhanced.wav
curl -LO https://huggingface.co/kyutai/tts-voices/resolve/main/unmute-prod-website/developpeuse-3.wav
```

Les modèles (environ 7 Go) se téléchargent au premier lancement. Puis, depuis la racine du projet :

```bash
../outils/py/Scripts/python.exe scripts/videos/voix.py prises ../voix ../outils/voix-modeles shorts/bourses   # trois prises
../outils/py/Scripts/python.exe scripts/videos/voix.py choix  ../voix shorts/bourses                           # la meilleure, et le minutage
node scripts/videos/rendu.mjs ../outils ../voix --images=../apercu --seulement=shorts/bourses   # une image par scène, pour vérifier
node scripts/videos/rendu.mjs ../outils ../voix --seulement=shorts/bourses    # la vidéo
node scripts/videos/rendu.mjs ../outils ../voix --manifeste               # durées et sous-titres
node scripts/videos/vignettes.mjs ../outils procuration                  # images des chapitres (tous les décryptages sans la liste)
```

Les deux voix alternent, une vidéo sur deux dans l'ordre du site. Les prises ne sont jamais coupées ni remontées : raccourcir une pause coupe la respiration, et ça s'entend.

`choix` affiche les mots que la reconnaissance vocale n'a pas retrouvés : c'est là qu'il faut écouter en premier. Une prise déjà faite n'est pas refaite : supprimer son fichier dans `voix/prises/` pour en obtenir une autre.

`rendu.mjs` a besoin de la voix de toutes les vidéos : la première fois, lancer `voix.py` sans la liste.

## Crédits

Voix de synthèse : modèle [Qwen3-TTS 1.7B](https://github.com/QwenLM/Qwen3-TTS) (licence Apache 2.0), avec le timbre de deux enregistrements publiés par [Kyutai](https://huggingface.co/kyutai/tts-voices) : le lecteur 4482 du corpus [CML-TTS](https://openslr.org/146/) (homme, licence CC BY 4.0) et « developpeuse » (femme, licence CC0). La licence CC BY demande un crédit : il est sur la page Méthode du site. Contrôle et minutage : Whisper large-v3-turbo (OpenAI) et l'aligneur MMS de torchaudio (CC BY-NC 4.0 : il sert à l'outil, rien n'en est publié).
