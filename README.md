# Black Lion Prod — site vitrine et back-office

Une seule application sert le site public (FR, EN, NL), les deux formulaires (devis, contact) et le
back-office `/admin`. Elle met en œuvre le cahier des charges développeur v1.0 du 29 décembre 2026.

| Couche | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router), TypeScript strict |
| CMS et back-office | Payload 3, intégré à l'application |
| Base | PostgreSQL |
| Interface | Tailwind CSS 4, polices hébergées sur le site (Barlow Condensed, Manrope) |
| E-mail | SMTP (Brevo), envoi en tâche de fond après enregistrement |
| Médias | Disque local, ou stockage S3 dès que `S3_BUCKET` est défini |

## Démarrer en local

```bash
cp .env.example .env        # puis renseigner PAYLOAD_SECRET
docker compose up -d        # PostgreSQL
pnpm install
pnpm seed                   # contenus de départ en français (propositions à valider)
pnpm dev
```

1. Ouvrir `http://localhost:3000/admin` et créer le premier compte : il est administrateur.
2. Scanner le QR code de double authentification (exigée pour tous les comptes).
3. Le site public reste fermé tant que **Réglages → Mise en ligne → Site public** n'est pas coché.
   Connecté, vous voyez le site ; déconnecté, vous êtes renvoyé vers la connexion.

## Commandes

| Commande | Rôle |
| --- | --- |
| `pnpm dev` | Serveur de développement |
| `pnpm typecheck` · `pnpm lint` · `pnpm test:int` | Types, lint, tests d'intégration (base `blp_test`) |
| `pnpm build` · `pnpm start` | Build et serveur de production (sur une base créée par les migrations, pas celle de `pnpm dev`) |
| `pnpm generate:types` | Régénère `src/payload-types.ts` après un changement de modèle |
| `pnpm migrate:create <nom>` | Crée une migration après un changement de modèle |
| `pnpm seed` | Contenus de départ (sans effet si des contenus existent) |

## Où trouver quoi

| Sujet | Fichier |
| --- | --- |
| Langues, adresses traduites | `src/i18n/config.ts`, `src/i18n/messages.ts` |
| Verrou « site public », langues, 2FA du back-office | `src/proxy.ts` |
| Rôles et droits (contrôlés côté serveur) | `src/cms/access.ts` |
| Modèles de données | `src/cms/collections/`, `src/cms/globals/Reglages.ts` |
| Règles de publication (accord écrit, texte alternatif, droits) | `src/cms/hooks/publication.ts` |
| Formulaires : schéma partagé, anti-spam, traitement | `src/lib/formulaires/` |
| E-mails et nouvelles tentatives, purge des données | `src/cms/jobs/` |
| Lecture des contenus publiés, langue par langue | `src/lib/contenu.ts` |
| Pages publiques | `src/app/(frontend)/[locale]/` |
| Charte « The Black Standard » | `src/app/(frontend)/styles.css` |

## Règles à connaître

- **Conformité.** « Site public » refuse de s'activer sans numéro BCE ni mention d'autorisation
  (loi du 2 octobre 2017). La mention s'affiche dans le pied de page, les mentions légales et les e-mails.
- **Contenus.** Seul le statut « Publié » est visible. Un contenu non traduit dans une langue n'existe pas
  dans cette langue : page, carte, lien de menu, sitemap et hreflang disparaissent ensemble.
- **Publication.** Réservée à l'administrateur, sauf si « Les éditeurs peuvent publier » est coché.
  Un témoignage, un logo ou une réalisation qui nomme un client exige un accord écrit joint.
- **Demandes.** Enregistrées avant tout envoi d'e-mail, visibles de l'administrateur et du commercial.
  Export CSV : `/api/demandes/export`.
- **Droits des personnes.** L'administrateur retrouve, exporte ou efface les demandes d'une personne à partir
  de son e-mail dans `/admin/donnees-personnelles`. Le journal garde l'action et le nombre, jamais l'e-mail.
- **Médias.** Réencodés en WebP à l'import, ce qui retire les métadonnées (dont la position GPS).

## Déploiement

L'image Docker (`Dockerfile`) contient l'application autonome ; les migrations s'appliquent au démarrage.
Variables : voir `.env.example`. En préproduction, définir `PREPROD_PASSWORD` et `SITE_NOINDEX=true`,
avec une base et des secrets distincts. Sonde de disponibilité : `/api/public/sante`.

Retour arrière : redéployer l'image précédente. Si la version retirée avait ajouté une migration,
exécuter d'abord `pnpm payload migrate:down` depuis cette version.

Sauvegarde et restauration : sauvegarde quotidienne de la base par l'hébergeur (30 jours) ; restaurer
la sauvegarde dans une base vide, pointer `DATABASE_URL` dessus, redémarrer. À tester avant le lancement.

## Reste à faire avant la recette

- Maquettes desktop et mobile validées par le client, puis ajustement de l'interface.
- Contenus réels : photos, histoire, réalisations et accords écrits, textes légaux, traductions EN et NL.
- Services externes au nom du client : hébergement UE, PostgreSQL managé, S3, Brevo (SPF, DKIM, DMARC), Plausible.
- Mesures Lighthouse, audit d'accessibilité manuel (clavier, lecteur d'écran), test de restauration.

## Médias et autorisations

- Chaque média du back-office porte une case **Autorisé à la diffusion**, vide par défaut.
- En production, un média non autorisé n'est ni affiché (un fond sombre le remplace) ni servi par son adresse directe. Hors production, tout reste visible pour préparer les pages.
- Cochez la case une fois les accords écrits obtenus : personnes reconnaissables, parents des mineurs, auteur du média.
- `medias-source/manifeste.json` décrit les médias reçus : fichier, emplacement, texte alternatif, crédit, événement, autorisation.
- Les fichiers ne sont pas dans le dépôt, qui est public. Déposez-les dans `medias-source/`, puis lancez `pnpm medias:importer`. La commande peut être relancée sans créer de doublon et n'écrase jamais une autorisation déjà saisie.
- La vidéo du hero est un extrait muet de 8 s, en WebM et en MP4, de moins de 3 Mo. Sur mobile, seule une version verticale allégée (0,7 Mo) est chargée, à la demande du client et en écart au cahier des charges. Aucune vidéo n'est chargée quand le visiteur réduit les animations.
