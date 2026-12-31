import type { CollectionConfig } from 'payload'

import { estAdmin, personne } from '../access'

/** Journal d'audit : qui a fait quoi, sur quel objet, quand. Écrit par le serveur seulement. */
export const Journal: CollectionConfig = {
  slug: 'journal',
  labels: { singular: 'Entrée du journal', plural: 'Journal' },
  admin: {
    group: 'Administration',
    useAsTitle: 'action',
    defaultColumns: ['date', 'utilisateur', 'action', 'objet'],
  },
  defaultSort: '-date',
  access: { read: estAdmin, create: personne, update: personne, delete: personne },
  fields: [
    { name: 'utilisateur', type: 'relationship', relationTo: 'users', label: 'Utilisateur' },
    { name: 'action', type: 'text', label: 'Action', required: true },
    { name: 'objet', type: 'text', label: 'Objet', required: true },
    { name: 'date', type: 'date', label: 'Date', required: true, index: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
  ],
}
