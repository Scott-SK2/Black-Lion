import type { CollectionConfig } from 'payload'

import { adminOuEditeur, estAdmin, lecturePublieOuEquipe } from '../access'
import { champOrdre, champStatut } from '../champs'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { reglesPublication } from '../hooks/publication'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const THEMES_FAQ = [
  { label: 'Prestations', value: 'prestations' },
  { label: 'Devis et organisation', value: 'devis' },
  { label: 'Cadre légal', value: 'legal' },
  { label: 'Confidentialité', value: 'confidentialite' },
] as const

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'Question fréquente', plural: 'FAQ' },
  admin: { group: 'Contenus', useAsTitle: 'question', defaultColumns: ['question', 'theme', 'ordre', 'statut'] },
  versions: { maxPerDoc: 10 },
  access: {
    read: lecturePublieOuEquipe,
    create: adminOuEditeur,
    update: adminOuEditeur,
    delete: estAdmin,
  },
  hooks: {
    beforeChange: [reglesPublication()],
    afterChange: [journalApresModification, revaliderApresModification],
    afterDelete: [journalApresSuppression, revaliderApresSuppression],
  },
  fields: [
    { name: 'question', type: 'text', label: 'Question', localized: true, required: true },
    { name: 'reponse', type: 'textarea', label: 'Réponse', localized: true },
    { name: 'theme', type: 'select', label: 'Thème', required: true, defaultValue: 'prestations', options: [...THEMES_FAQ] },
    champOrdre,
    champStatut,
  ],
}
