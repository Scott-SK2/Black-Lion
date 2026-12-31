import type { CollectionConfig } from 'payload'

import { mediasNonAutorisesVisibles } from '../../lib/medias'
import { adminOuEditeur, utilisateurVerifie } from '../access'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: { group: 'Contenus', defaultColumns: ['filename', 'alt', 'autorise', 'credit', 'droitsFin'] },
  access: {
    // Un média non autorisé n'est pas servi au public, même par son adresse directe.
    read: ({ req }) =>
      mediasNonAutorisesVisibles() || utilisateurVerifie(req) ? true : { autorise: { equals: true } },
    create: adminOuEditeur,
    update: adminOuEditeur,
    delete: adminOuEditeur,
  },
  hooks: {
    afterChange: [journalApresModification, revaliderApresModification],
    afterDelete: [journalApresSuppression, revaliderApresSuppression],
  },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'video/mp4', 'video/webm'],
    // Le réencodage en WebP retire les métadonnées de l'original, dont la position GPS.
    formatOptions: { format: 'webp', options: { quality: 84 } },
    focalPoint: true,
    crop: true,
    adminThumbnail: 'carte',
    imageSizes: [
      { name: 'carte', width: 800, height: 600, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1920, formatOptions: { format: 'webp', options: { quality: 80 } } },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texte alternatif',
      localized: true,
      admin: {
        description: 'Décrit l’image pour les lecteurs d’écran. Sans lui, la publication est bloquée.',
      },
    },
    {
      name: 'autorise',
      type: 'checkbox',
      label: 'Autorisé à la diffusion',
      defaultValue: false,
      index: true,
      admin: {
        description:
          'À cocher une fois les accords écrits obtenus : personnes reconnaissables, parents des mineurs, auteur du média. Tant que la case est vide, le site public affiche un fond sombre à la place.',
      },
    },
    { name: 'credit', type: 'text', label: 'Crédit' },
    { name: 'evenement', type: 'text', label: 'Événement, lieu et date' },
    { name: 'licence', type: 'text', label: 'Licence ou origine des droits' },
    {
      name: 'droitsFin',
      type: 'date',
      label: 'Fin des droits',
      admin: { description: 'Passé cette date, le média n’est plus affiché et bloque la publication.' },
    },
  ],
}
