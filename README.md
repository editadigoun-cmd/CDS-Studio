# CDS Studio

Studio web de préparation de dessins animés 2D (univers africain et anime japonais).

## État actuel

- Interface web interactive initiale dans `index.html`.
- Navigation, projets de démonstration, bibliothèque de personnages vectoriels, éditeur de scènes, aperçu animé et test de synthèse vocale du navigateur.
- Schéma D1 initial et API Worker pour santé, projets et mise en file des rendus.
- Le rendu MP4 cloud réel, l'authentification sécurisée, le moteur vocal neuronal et le rigging professionnel ne sont pas encore implémentés. L'interface les signale explicitement comme éléments à connecter.

## Démarrage local

```bash
npm install
npm run dev
```

## Vérification de production

```bash
npm run build
```

## Cloudflare

1. Créer la base D1 `cds-studio`.
2. Exécuter `wrangler d1 execute cds-studio --remote --file=./schema.sql`.
3. Créer le bucket R2 `cds-studio-assets`.
4. Créer les queues `cds-render-jobs` et `cds-render-dead-letter`.
5. Remplacer `database_id` dans `wrangler.toml`.
6. Déployer le Worker avec `npm run deploy:worker`.

Ne pas activer de ressources payantes sans validation explicite du budget. Le prototype doit rester testable localement gratuitement.

## Architecture cible

- UI : Vite + TypeScript (migration progressive de l'interface autonome).
- API : Cloudflare Workers.
- Données : D1.
- Assets : R2.
- Orchestration : Queues.
- Rendu : worker conteneurisé séparé, à activer après benchmark et vérification des tarifs.
- Audio : Kokoro/Piper en worker séparé, après validation des licences et ressources.

## Sécurité

L'API actuelle est un squelette de développement. Les routes projet nécessitent encore authentification et autorisation avant toute exposition publique. Ne pas utiliser ce Worker en production avec des données réelles avant cette étape.