import type { CollectionConfig } from 'payload'

import { adminOuEditeur } from '../access'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: { group: 'Contenus', defaultColumns: ['filename', 'alt', 'credit', 'droitsFin'] },
  access: {
    read: () => true,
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
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'video/mp4'],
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
    { name: 'credit', type: 'text', label: 'Crédit' },
    { name: 'licence', type: 'text', label: 'Licence ou origine des droits' },
    {
      name: 'droitsFin',
      type: 'date',
      label: 'Fin des droits',
      admin: { description: 'Passé cette date, le média n’est plus affiché et bloque la publication.' },
    },
  ],
}
