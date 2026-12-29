# CDS Studio

CDS Studio est un atelier web de création de dessins animés 2D, pensé pour la production scène par scène et les épisodes longs.

## Fonctionnalités disponibles

- Interface responsive pour ordinateur, Chromebook et mobile Android.
- Projets multiples avec sauvegarde automatique dans le navigateur.
- Import/export d'un projet complet au format `.cds.json`, médias compris (pistes audio et images de décor).
- Bibliothèque de personnages : création, couleurs de peau, cheveux, vêtements, accessoires/couleurs et échelle.
- Éditeur de scènes avec durée configurable jusqu'à 60 minutes par scène, décors intégrés ou image personnelle, dialogues, narration, personnage principal et secondaire.
- Prévisualisation animée 2D : déplacement, marche, parole, clignement des yeux.
- Studio vocal Kokoro-82M exécuté localement dans le navigateur après téléchargement du modèle.
- Import de pistes audio WAV/MP3 et génération de narration par scène.
- Export d'un épisode complet en WebM; conversion MP4 locale possible avec FFmpeg WebAssembly.
- PWA installable et cache de l'interface.

## Hébergement

Le projet est relié à Cloudflare Pages :

- URL : https://cds-studio.pages.dev
- Dépôt : https://github.com/editadigoun-cmd/CDS-Studio
- Branche de production : `main`
- Build : `npm install && npm run build`
- Répertoire de sortie : `dist`

Le site statique est hébergé sur Cloudflare Pages. Aucune API vidéo payante n'est nécessaire : la génération vocale et le rendu vidéo s'exécutent dans le navigateur.

## Démarrage local

```bash
npm install
npm run dev
```

Puis ouvrir l'URL locale affichée par Vite.

## Export vidéo

Le rendu est effectué dans l'onglet du navigateur à partir du canevas 2D et des pistes audio associées aux scènes. WebM est le format recommandé. L'export MP4 charge FFmpeg WebAssembly au premier usage.

Les épisodes de plus de 20 minutes sont pris en charge par la chronologie et le rendu séquentiel, mais la durée réelle de traitement dépend de la mémoire, du processeur, de la batterie et du navigateur. Pour les gros épisodes, utiliser un ordinateur et garder l'onglet ouvert jusqu'à la fin.

## Stockage et confidentialité

Les projets et leurs références sont enregistrés localement sur l'appareil (localStorage + IndexedDB). Les fichiers audio et images ne sont pas téléversés automatiquement vers un serveur. Utiliser l'export `.cds.json` pour transférer ou sauvegarder un projet sur un autre appareil.

La synchronisation de compte multi-appareils et une bibliothèque cloud partagée ne sont pas encore activées. Les fichiers `schema.sql`, `src/worker.ts` et `wrangler.toml` sont un squelette de backend non connecté à l'application web actuelle.

## Limites connues de cette version

- Le moteur 2D actuel utilise des personnages vectoriels articulés et des mouvements de base; ce n'est pas encore un outil de rigging professionnel de type Toon Boom.
- Les voix Kokoro sont générées localement; le premier chargement nécessite une connexion pour télécharger le modèle et ses poids.
- Le rendu MP4 dépend de la mémoire disponible et peut être lent sur un téléphone.
- L'éditeur n'est pas encore un outil collaboratif et ne synchronise pas automatiquement les projets entre appareils.

## Wan 2.2 sans GPU personnel

Une première intégration expérimentale est disponible dans `integrations/wan22-zerogpu/` :

- Space Gradio basé sur Wan 2.2 TI2V-5B et Hugging Face ZeroGPU.
- Page **Wan 2.2** ajoutée dans l'interface CDS Studio : elle permet d'enregistrer l'adresse du Space et de l'ouvrir depuis Android.
- Aucun GPU payant n'est provisionné par CDS Studio.
- Chaque utilisateur doit utiliser son propre compte Hugging Face gratuit et reste soumis à son quota ZeroGPU.
- La génération depuis l'interface CDS est un lien vers le Space dans cette première phase. Le transfert automatique du MP4 vers un projet CDS et l'appel API multi-utilisateur restent à valider avant activation.

Voir `integrations/wan22-zerogpu/README.md` pour le déploiement du Space depuis un téléphone.

## Vérification

Le workflow GitHub Actions `CDS Studio CI` lance le build Vite et le contrôle TypeScript sur chaque push vers `main`.
