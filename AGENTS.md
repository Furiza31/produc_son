# Studio Produc’son

- Utiliser Bun pour les dépendances, scripts et tests. Versionner bun.lock.
- Conserver TypeScript strict et les runes Svelte 5. Organiser les pages par route SvelteKit.
- Utiliser les couleurs sémantiques du thème daisyUI et les utilitaires Tailwind.
- Traduire les textes dans messages/fr.json et messages/en.json. Ne pas modifier src/lib/paraglide.
- Servir localement les polices et les images fixes du site, notamment celles des bandeaux. Pour le journal Instagram, récupérer les métadonnées en ligne et charger les photos et vidéos directement depuis Instagram dans le navigateur. Ne pas stocker le flux sur disque. Afficher un message en cas d’indisponibilité.
- Respecter la réduction du mouvement et nettoyer les animations GSAP.
- Garder les secrets et les envois SMTP dans le code serveur.
- Exécuter bun run validate et bun run test:e2e avant livraison.
