import type { CollectionConfig } from 'payload'

import { adminOuEditeur, estAdmin } from '../access'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'

/** Accords écrits (clients, témoignages, personnes reconnaissables). Fichiers privés. */
export const Accords: CollectionConfig = {
  slug: 'accords',
  labels: { singular: 'Accord écrit', plural: 'Accords écrits' },
  admin: { group: 'Contenus', useAsTitle: 'libelle', defaultColumns: ['libelle', 'dateAccord', 'filename'] },
  access: {
    read: adminOuEditeur,
    create: adminOuEditeur,
    update: adminOuEditeur,
    delete: estAdmin,
  },
  hooks: {
    afterChange: [journalApresModification],
    afterDelete: [journalApresSuppression],
  },
  upload: {
    staticDir: 'accords-prives',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  },
  fields: [
    { name: 'libelle', type: 'text', label: 'Libellé', required: true },
    { name: 'dateAccord', type: 'date', label: 'Date de l’accord', required: true },
  ],
}
