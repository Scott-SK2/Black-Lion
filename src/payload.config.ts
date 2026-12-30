import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import { nl } from '@payloadcms/translations/languages/nl'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Accords } from './cms/collections/Accords'
import { Demandes } from './cms/collections/Demandes'
import { Envois } from './cms/collections/Envois'
import { Expertises } from './cms/collections/Expertises'
import { Faq } from './cms/collections/Faq'
import { Journal } from './cms/collections/Journal'
import { Media } from './cms/collections/Media'
import { Pages } from './cms/collections/Pages'
import { Realisations } from './cms/collections/Realisations'
import { Temoignages } from './cms/collections/Temoignages'
import { Users } from './cms/collections/Users'
import { Reglages } from './cms/globals/Reglages'
import { tacheEmails } from './cms/jobs/emails'
import { tachePurge } from './cms/jobs/purge'
import { siteUrl } from './i18n/config'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const env = process.env
const enTest = env.NODE_ENV === 'test'

export default buildConfig({
  serverURL: env.NEXT_PUBLIC_SITE_URL ? siteUrl() : undefined,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Black Lion Prod', robots: 'noindex, nofollow' },
    dateFormat: 'dd/MM/yyyy HH:mm',
    components: {
      afterNavLinks: ['/cms/vues/LienDonnees'],
      afterDashboard: ['/cms/vues/LienDonnees#RaccourciDonnees'],
      views: {
        donneesPersonnelles: { Component: '/cms/vues/DonneesPersonnelles', path: '/donnees-personnelles' },
      },
    },
  },
  i18n: { supportedLanguages: { fr, en, nl }, fallbackLanguage: 'fr' },
  localization: {
    locales: [
      { label: 'Français', code: 'fr' },
      { label: 'English', code: 'en' },
      { label: 'Nederlands', code: 'nl' },
    ],
    defaultLocale: 'fr',
    // Pas de repli : une traduction manquante reste vide, donc non publiée dans cette langue.
    fallback: false,
  },
  collections: [
    Expertises,
    Realisations,
    Temoignages,
    Faq,
    Pages,
    Media,
    Accords,
    Demandes,
    Users,
    Journal,
    Envois,
  ],
  globals: [Reglages],
  editor: lexicalEditor(),
  secret: env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: env.DATABASE_URL || '' },
    // En local, le schéma suit le code. En production, il évolue par migrations versionnées
    // (`pnpm migrate:create`), appliquées au démarrage du conteneur.
    push: env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: migrations,
  }),
  // Sans SMTP configuré (local, tests), Payload écrit les e-mails dans la console.
  email: env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: env.EMAIL_FROM || 'no-reply@example.com',
        defaultFromName: env.EMAIL_FROM_NAME || 'Black Lion Prod',
        transportOptions: {
          host: env.SMTP_HOST,
          port: Number(env.SMTP_PORT || 587),
          auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
        },
      })
    : undefined,
  jobs: {
    tasks: [tacheEmails, tachePurge],
    // Le conteneur Node exécute lui-même les tâches de fond, chaque minute.
    autoRun: [{ cron: '* * * * *', queue: 'default', limit: 20 }],
    shouldAutoRun: () => !enTest,
    jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
      ...defaultJobsCollection,
      admin: { ...defaultJobsCollection.admin, hidden: true },
    }),
  },
  sharp,
  plugins: [
    // Stockage S3 en UE dès que le bucket est configuré ; disque local sinon.
    ...(env.S3_BUCKET
      ? [
          s3Storage({
            bucket: env.S3_BUCKET,
            config: {
              endpoint: env.S3_ENDPOINT,
              region: env.S3_REGION || 'eu-west-1',
              forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
              credentials: {
                accessKeyId: env.S3_ACCESS_KEY_ID || '',
                secretAccessKey: env.S3_SECRET_ACCESS_KEY || '',
              },
            },
            collections: {
              media: { prefix: 'media' },
              // Espace privé : jamais d'URL publique, lecture contrôlée par le back-office.
              accords: { prefix: 'accords-prives' },
            },
          }),
        ]
      : []),
  ],
})
