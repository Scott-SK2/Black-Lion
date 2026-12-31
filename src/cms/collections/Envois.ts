import type { CollectionConfig } from 'payload'

import { personne } from '../access'

/**
 * Compteur anti-abus des formulaires : une ligne par envoi accepté, avec
 * une empreinte de l'adresse IP (jamais l'adresse elle-même). Purgé chaque nuit.
 */
export const Envois: CollectionConfig = {
  slug: 'envois',
  admin: { hidden: true },
  access: { read: personne, create: personne, update: personne, delete: personne },
  fields: [
    { name: 'empreinte', type: 'text', required: true, index: true },
    { name: 'date', type: 'date', required: true, index: true },
  ],
}
