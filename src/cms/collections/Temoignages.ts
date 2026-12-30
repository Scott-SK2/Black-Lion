import type { CollectionConfig } from 'payload'

import { adminOuEditeur, estAdmin, lecturePublieOuEquipe } from '../access'
import { champOrdre, champStatut } from '../champs'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { reglesPublication } from '../hooks/publication'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const Temoignages: CollectionConfig = {
  slug: 'temoignages',
  labels: { singular: 'Témoignage ou logo', plural: 'Témoignages et logos' },
  admin: { group: 'Contenus', useAsTitle: 'nomPublic', defaultColumns: ['nomPublic', 'statut', 'ordre'] },
  versions: { maxPerDoc: 10 },
  access: {
    read: lecturePublieOuEquipe,
    create: adminOuEditeur,
    update: adminOuEditeur,
    delete: estAdmin,
  },
  hooks: {
    beforeChange: [
      reglesPublication({
        champsMedias: ['logo'],
        regle: (d) =>
          d.accord
            ? null
            : 'Publication impossible. Un témoignage ou un logo exige l’accord écrit joint.',
      }),
    ],
    afterChange: [journalApresModification, revaliderApresModification],
    afterDelete: [journalApresSuppression, revaliderApresSuppression],
  },
  fields: [
    { name: 'nomPublic', type: 'text', label: 'Nom public', required: true },
    { name: 'texte', type: 'textarea', label: 'Témoignage', localized: true, maxLength: 500 },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
    { name: 'accord', type: 'upload', relationTo: 'accords', label: 'Accord écrit (fichier privé)' },
    champOrdre,
    champStatut,
  ],
}
