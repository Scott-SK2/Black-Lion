import type { CollectionConfig } from 'payload'

import { adminOuEditeur, estAdmin, lecturePublieOuEquipe } from '../access'
import { champSeo, champSlug, champStatut } from '../champs'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { reglesPublication } from '../hooks/publication'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const CATEGORIES_REALISATION = [
  { label: 'Artistes & VIP', value: 'artistes' },
  { label: 'Concerts & festivals', value: 'concerts' },
  { label: 'Événements privés', value: 'prives' },
  { label: 'Entreprises', value: 'entreprises' },
] as const

export const Realisations: CollectionConfig = {
  slug: 'realisations',
  labels: { singular: 'Réalisation', plural: 'Réalisations' },
  admin: {
    group: 'Contenus',
    useAsTitle: 'titre',
    defaultColumns: ['titre', 'categorie', 'annee', 'statut'],
    preview: (doc, { locale }) => `/api/public/apercu?cle=realisations&id=${doc.id}&locale=${locale}`,
  },
  versions: { maxPerDoc: 25 },
  access: {
    read: lecturePublieOuEquipe,
    create: adminOuEditeur,
    update: adminOuEditeur,
    delete: estAdmin,
  },
  hooks: {
    beforeChange: [
      reglesPublication({
        champsMedias: ['medias'],
        regle: (d) => {
          const client = typeof d.client === 'string' ? d.client.trim() : ''
          if (client && (!d.accord || !d.accordDate)) {
            return 'Publication impossible. Une réalisation qui nomme un client exige l’accord écrit joint et sa date.'
          }
          return null
        },
      }),
    ],
    afterChange: [journalApresModification, revaliderApresModification],
    afterDelete: [journalApresSuppression, revaliderApresSuppression],
  },
  fields: [
    { name: 'titre', type: 'text', label: 'Titre', localized: true, required: true },
    champSlug,
    {
      name: 'categorie',
      type: 'select',
      label: 'Catégorie',
      required: true,
      options: [...CATEGORIES_REALISATION],
    },
    { name: 'annee', type: 'number', label: 'Année', min: 2000, max: 2100 },
    {
      name: 'contexte',
      type: 'textarea',
      label: 'Contexte public',
      localized: true,
      admin: { description: 'Informations publiques seulement. Aucun lieu sensible ni dispositif.' },
    },
    { name: 'apport', type: 'textarea', label: 'Apport de Black Lion', localized: true },
    {
      name: 'medias',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Galerie',
    },
    {
      type: 'collapsible',
      label: 'Client et accord écrit',
      fields: [
        {
          name: 'client',
          type: 'text',
          label: 'Nom du client',
          admin: { description: 'Affiché seulement si un accord écrit est joint.' },
        },
        { name: 'accord', type: 'upload', relationTo: 'accords', label: 'Accord écrit (fichier privé)' },
        { name: 'accordDate', type: 'date', label: 'Date de l’accord' },
      ],
    },
    champSeo,
    champStatut,
  ],
}
