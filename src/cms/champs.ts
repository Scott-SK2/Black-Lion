import type { Field } from 'payload'

export const STATUTS = [
  { label: 'Brouillon', value: 'brouillon' },
  { label: 'En relecture', value: 'relecture' },
  { label: 'Publié', value: 'publie' },
  { label: 'Archivé', value: 'archive' },
] as const

export type Statut = (typeof STATUTS)[number]['value']

/** Parcours éditorial : brouillon → en relecture → publié → archivé. */
export const champStatut: Field = {
  name: 'statut',
  type: 'select',
  label: 'Statut',
  required: true,
  defaultValue: 'brouillon',
  index: true,
  options: [...STATUTS],
  admin: {
    position: 'sidebar',
    description:
      'Seul un contenu « Publié » est visible sur le site. La publication est réservée aux personnes habilitées.',
  },
}

export const champSeo: Field = {
  name: 'seo',
  type: 'group',
  label: 'Référencement (SEO)',
  fields: [
    {
      name: 'titre',
      type: 'text',
      label: 'Titre SEO',
      localized: true,
      maxLength: 70,
      admin: { description: '60 caractères conseillés. Unique sur le site.' },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Métadescription',
      localized: true,
      maxLength: 170,
      admin: { description: '150 à 160 caractères conseillés.' },
    },
  ],
}

export function slugifier(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

/** Slug traduit, déduit du titre s'il est laissé vide. */
export const champSlug: Field = {
  name: 'slug',
  type: 'text',
  label: 'Slug (adresse de la page)',
  localized: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Minuscules, chiffres et tirets. Laissé vide, il est déduit du titre.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugifier(value)
        if (typeof data?.titre === 'string' && data.titre.trim()) return slugifier(data.titre)
        return value
      },
    ],
  },
}

export const champOrdre: Field = {
  name: 'ordre',
  type: 'number',
  label: 'Ordre d’affichage',
  defaultValue: 0,
  admin: { position: 'sidebar' },
}
