# Studio Produc’son

Site bilingue du Studio Produc’son à Toulouse. SvelteKit 3 rend les cinq rubriques côté serveur. Les pages sont dans `src/routes` et leurs composants partagés dans `src/lib/components`. Les chemins localisés sont configurés dans `vite.config.ts` et la navigation est centralisée dans `src/lib/i18n.ts`.

## Démarrage

Depuis ce dossier, avec Bun 1.4.5 et Node.js 24, exécuter `bun install --frozen-lockfile` puis `bun run dev`. Ouvrir l’adresse indiquée par Vite. Les versions française et anglaise se trouvent sous `/fr` et `/en`.

## Développement

- Modifier les traductions dans `messages/`. Vite génère les fonctions Paraglide. La commande `bun run i18n` permet de préparer les types hors du serveur de développement.
- Modifier le thème daisyUI et les polices Fontsource dans `src/routes/layout.css`.
- Les photos WebP du studio sont dans `static/images/`. Les listes de matériel, de comédiens et de pistes sont dans `src/lib/data/`.
- Réutiliser l’animation GSAP de `src/lib/animations/reveal.ts` avec `{@attach reveal}`.

## Contact

Le formulaire de contact valide les données côté serveur et reprend les références de la demande. Le destinataire fixe est défini dans `src/lib/studio.ts`. Sans configuration SMTP, le formulaire prépare un brouillon à ouvrir dans la messagerie du visiteur. Une adresse directe reste disponible.

Définir sur le serveur `SMTP_HOST`, `SMTP_PORT` (587 avec STARTTLS par défaut, 465 pour TLS implicite), `SMTP_FROM` (expéditeur autorisé), `SMTP_USER` et `SMTP_PASS`. Garder ces valeurs hors du dépôt. Configurer `ORIGIN` avec l’adresse publique exacte pour que les requêtes POST soient acceptées. L’adresse du visiteur sert de Reply-To. La limite en mémoire est de cinq tentatives SMTP par adresse IP sur dix minutes et par processus. Derrière un proxy, configurer la transmission fiable de l’adresse client dans l’adaptateur Node pour éviter une limite partagée.

Le classement des voix reprend les deux premières rubriques du catalogue d’origine en suivant l’ordre des démos importées. Vérifier les associations avant publication. Les profils non classés restent consultables. Les timbres ne sont pas renseignés.

## Avant publication

- Confirmer les tarifs, le supplément de 10 €, les surfaces des salles et les légendes des photos avec le studio.
- Confirmer l’identité juridique de l’éditeur, le directeur de publication, l’hébergeur et la durée de conservation des messages, puis compléter les deux langues. Vérifier les droits des médias.
- Valider les associations entre les artistes et les pochettes, ainsi que les langues déduites des intitulés des démos.

## Catalogues et extraits

Les pages [Musique](https://www.studioproducson.com/musique) et [Multimédia et post-production](https://www.studioproducson.com/multimedia-et-post-production) du site d’origine ont servi à constituer les catalogues. Dans `src/lib/data/`, `music.json` décrit les productions, `voices.json` regroupe les démos par personne et `tracks.json` contient les attentes téléphoniques et la bibliothèque musicale.

Pour ajouter un extrait, placer le MP3 dans `static/audio/` et associer son identifiant à son chemin dans `src/lib/data/audio.json`. Conserver les identifiants des profils pour les liens de devis. La première démo reprend celui du profil, les suivantes portent un suffixe (`v01-2`, `v01-3`). Renseigner les durées en secondes. Le lecteur charge les pistes à la demande. Les fiches sans extrait renvoient vers le contact, notamment celle de Gaël et les anges dont la piste source était inaccessible (HTTP 403).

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

## Journal Instagram

À l’ouverture de la page, le navigateur demande les publications à SvelteKit. Le serveur lit les pages publiques intégrées d’Instagram et conserve les métadonnées en mémoire pendant 15 minutes. La galerie visible se rafraîchit toutes les 15 minutes. Les médias sont chargés directement par le navigateur depuis Instagram. Seules les trois photos fixes du bandeau sont incluses dans le site.

Le profil intégré expose une sélection de publications récentes. Le bouton de chargement des publications antérieures utilise uniquement les identifiants et dates connus dans `src/lib/server/instagram-index.json`. Les légendes et les URL des médias sont récupérées en ligne. Si Instagram bloque les requêtes ou change le format de ses pages, la galerie affiche un message et propose de réessayer.
