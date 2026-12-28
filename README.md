# Studio Produc’son

Base SvelteKit 3, Svelte 5 et TypeScript strict. L’accueil provisoire utilise une photo de la régie et un lien de contact par e-mail. Les autres rubriques et l’envoi SMTP restent à développer.

## Démarrage

Depuis ce dossier, avec Bun 1.4.5, exécuter `bun install --frozen-lockfile` puis `bun run dev`. Ouvrir l’adresse indiquée par Vite. Les versions française et anglaise se trouvent sous `/fr` et `/en`.

## Développement

- Modifier les traductions dans `messages/`. Vite génère les fonctions Paraglide. La commande `bun run i18n` permet de préparer les types hors du serveur de développement.
- Modifier le thème daisyUI et les polices Fontsource dans `src/routes/layout.css`. Le texte secondaire est assombri pour le contraste.
- Placer les photos à optimiser dans `src/lib/assets/`. Le plugin Enhanced Images génère les formats adaptés.
- Réutiliser l’animation GSAP de `src/lib/animations/reveal.ts` avec `{@attach reveal}`.
- Zod, Superforms et Nodemailer sont installés pour le futur formulaire. Conserver les identifiants SMTP côté serveur.

## Vérification

- `bun run lint:fix` applique les corrections ESLint Antfu.
- `bun run validate` lance les contrôles Svelte et TypeScript, ESLint, les tests Bun et le build.
- `bun run test:e2e` construit le site et lance Playwright sur le port 4173. Si Chromium est absent de `/usr/bin/chromium`, installer le navigateur avec `bunx playwright install chromium`.
- `bun run preview` sert le dernier build pour une vérification locale. L’adaptateur de production est `@sveltejs/adapter-node`.

## Docker

Depuis la racine du dépôt, lancer `docker compose up --build -d --wait` puis ouvrir http://localhost:3000/fr ou http://localhost:3000/en. Utiliser `docker compose logs -f studio` pour voir les journaux et `docker compose down` pour arrêter le service.

Bun compile le site. Node 24 exécute le serveur SvelteKit sans privilèges administrateur. Compose expose le port uniquement sur la machine locale. Définir les variables suivantes dans le shell ou dans un fichier `.env` local si nécessaire.

| Variable | Rôle |
| --- | --- |
| `STUDIO_PORT` | Port local, 3000 par défaut |
| `ORIGIN` | URL publique complète du site derrière le proxy HTTPS, sans barre finale |
| `STUDIO_IMAGE` | Nom de l’image, par défaut `studio-production:local` |

Pour utiliser une version publiée, définir `STUDIO_IMAGE=ghcr.io/proprietaire/depot:sha-<sha-complet>` dans `.env`, puis exécuter `docker compose pull studio` et `docker compose up -d --no-build --wait`. S’authentifier au préalable auprès de GHCR si le paquet est privé. Pour revenir à une version précédente, reprendre son identifiant et répéter ces commandes.

## Git et livraison continue

Après clonage, `bun install --frozen-lockfile` active Husky via le script prepare. Le hook pre-commit lance lint-staged sur les fichiers JS, TS, Svelte, JSON et YAML indexés. ESLint corrige les problèmes automatiques et bloque le commit en cas d’erreur ou d’avertissement restant. Pour tester manuellement, exécuter `git hook run pre-commit`.

Le workflow GitHub Actions de `.github/workflows/ci-cd.yml` exécute les contrôles, Playwright, la construction Docker et les vérifications HTTP sur chaque pull request et chaque push sur main ou sur un tag de version comme `v1.0.0`.

Après validation, les pushs publient l’image testée dans GitHub Container Registry avec le tag `sha-<sha-complet>` et soit `latest` pour main, soit le tag de version. Les pull requests ne publient rien. Le workflow utilise le GITHUB_TOKEN fourni par GitHub avec le droit packages:write. La mise en service sur un hébergeur reste manuelle.
