import type { CollectionConfig } from 'payload'

import { adminOuEditeur, estAdmin, lecturePublieOuEquipe } from '../access'
import { champSeo, champStatut } from '../champs'
import { journalApresModification, journalApresSuppression } from '../hooks/journal'
import { reglesPublication } from '../hooks/publication'
import { revaliderApresModification, revaliderApresSuppression } from '../hooks/revalider'

export const CLES_PAGE = [
  { label: 'Accueil', value: 'accueil' },
  { label: 'À propos', value: 'a-propos' },
  { label: 'Mentions légales', value: 'mentions-legales' },
  { label: 'Confidentialité', value: 'confidentialite' },
  { label: 'Cookies', value: 'cookies' },
] as const

const siAccueil = (data: Record<string, unknown>) => data?.cle === 'accueil'
const siApproche = (data: Record<string, unknown>) => data?.cle === 'accueil' || data?.cle === 'a-propos'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    group: 'Contenus',
    useAsTitle: 'titre',
    defaultColumns: ['titre', 'cle', 'statut', 'updatedAt'],
    preview: (doc, { locale }) => `/api/public/apercu?cle=pages&id=${doc.id}&locale=${locale}`,
  },
  versions: { maxPerDoc: 25 },
  access: {
    read: lecturePublieOuEquipe,
    create: estAdmin,
    update: adminOuEditeur,
    delete: estAdmin,
  },
  hooks: {
    beforeChange: [reglesPublication({ champsMedias: ['image', 'galerie', 'video', 'videoWebm', 'videoMobile'] })],
    afterChange: [journalApresModification, revaliderApresModification],
    afterDelete: [journalApresSuppression, revaliderApresSuppression],
  },
  fields: [
    {
      name: 'cle',
      type: 'select',
      label: 'Page',
      required: true,
      unique: true,
      options: [...CLES_PAGE],
      admin: { position: 'sidebar', description: 'Une seule entrée par page.' },
    },
    { name: 'titre', type: 'text', label: 'Titre principal (H1)', localized: true, required: true },
    { name: 'chapeau', type: 'textarea', label: 'Texte d’introduction', localized: true },
    { name: 'corps', type: 'richText', label: 'Corps de page', localized: true },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Image principale',
      admin: { description: 'Accueil : image plein cadre du hero, sujet à droite. À propos : image d’équipe.' },
    },
    {
      name: 'video',
      type: 'upload',
      relationTo: 'media',
      label: 'Vidéo du hero (facultative)',
      admin: {
        condition: siAccueil,
        description: '8 à 12 s, muette, 3 Mo au plus. Chargée sur grand écran seulement, jamais si les animations sont réduites.',
      },
    },
    {
      name: 'videoWebm',
      type: 'upload',
      relationTo: 'media',
      label: 'Vidéo du hero, version WebM (facultative)',
      admin: { condition: siAccueil, description: 'Même extrait en WebM, plus léger. Le MP4 reste la version de secours.' },
    },
    {
      name: 'videoMobile',
      type: 'upload',
      relationTo: 'media',
      label: 'Vidéo du hero pour mobile (facultative)',
      admin: { condition: siAccueil, description: 'Version verticale et légère (moins de 1 Mo), seule chargée sur téléphone. Sans elle, le téléphone affiche l’image fixe.' },
    },
    {
      name: 'boutonPrincipal',
      type: 'text',
      label: 'Libellé du bouton principal',
      localized: true,
      admin: { condition: siAccueil },
    },
    {
      name: 'aPropos',
      type: 'group',
      label: 'Bloc « À propos » de l’accueil',
      admin: { condition: siAccueil },
      fields: [
        { name: 'titre', type: 'text', label: 'Titre', localized: true },
        {
          name: 'texte',
          type: 'textarea',
          label: 'Texte court',
          localized: true,
          admin: { description: 'Aucun chiffre ni label non prouvé.' },
        },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Image d’équipe' },
      ],
    },
    {
      name: 'approche',
      type: 'array',
      label: 'Notre approche (étapes)',
      labels: { singular: 'Étape', plural: 'Étapes' },
      localized: true,
      maxRows: 4,
      admin: { condition: siApproche },
      fields: [
        { name: 'titre', type: 'text', label: 'Titre', required: true },
        { name: 'texte', type: 'textarea', label: 'Texte', required: true },
      ],
    },
    {
      name: 'galerie',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 8,
      label: 'Galerie',
      admin: { condition: siAccueil, description: '4 à 8 images approuvées. En dessous de 4, le bloc est masqué.' },
    },
    {
      name: 'appelFinal',
      type: 'text',
      label: 'Phrase de l’appel final',
      localized: true,
      admin: { condition: siAccueil },
    },
    {
      name: 'dateMiseAJour',
      type: 'date',
      label: 'Date de mise à jour',
      admin: { position: 'sidebar', description: 'Affichée sur les pages légales.' },
    },
    champSeo,
    champStatut,
  ],
}
