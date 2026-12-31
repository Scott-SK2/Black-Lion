import type { CollectionConfig } from 'payload'

import { adminOuEditeur, estAdmin, lecturePublieOuEquipe } from '../access'
import { champOrdre, champSeo, champSlug, champStatut } from '../champs'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { reglesPublication } from '../hooks/publication'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const Expertises: CollectionConfig = {
  slug: 'expertises',
  labels: { singular: 'Expertise', plural: 'Expertises' },
  admin: {
    group: 'Contenus',
    useAsTitle: 'titre',
    defaultColumns: ['titre', 'statut', 'ordre', 'updatedAt'],
    preview: (doc, { locale }) => `/api/public/apercu?cle=expertises&id=${doc.id}&locale=${locale}`,
  },
  versions: { maxPerDoc: 25 },
  access: {
    read: lecturePublieOuEquipe,
    create: adminOuEditeur,
    update: adminOuEditeur,
    delete: estAdmin,
  },
  hooks: {
    beforeChange: [reglesPublication({ champsMedias: ['image'] })],
    afterChange: [journalApresModification, revaliderApresModification],
    afterDelete: [journalApresSuppression, revaliderApresSuppression],
  },
  fields: [
    { name: 'titre', type: 'text', label: 'Titre', localized: true, required: true },
    champSlug,
    { name: 'resume', type: 'textarea', label: 'Résumé (carte)', localized: true, maxLength: 240 },
    {
      name: 'clients',
      type: 'textarea',
      label: 'Clients concernés',
      localized: true,
    },
    {
      name: 'besoins',
      type: 'array',
      label: 'Besoins couverts',
      labels: { singular: 'Besoin', plural: 'Besoins' },
      localized: true,
      fields: [{ name: 'texte', type: 'text', label: 'Besoin', required: true }],
    },
    {
      name: 'corps',
      type: 'richText',
      label: 'Démarche (corps de page)',
      localized: true,
      admin: {
        description:
          'Ton professionnel, sans promesse absolue. Ne jamais décrire un dispositif, un itinéraire ou une méthode de protection.',
      },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
    {
      name: 'afficheTaille',
      type: 'checkbox',
      label: 'Demander la taille de l’événement dans le devis',
      defaultValue: true,
    },
    {
      name: 'questionsLiees',
      type: 'relationship',
      relationTo: 'faq',
      hasMany: true,
      label: 'Questions fréquentes liées',
    },
    champSeo,
    champOrdre,
    champStatut,
  ],
}
