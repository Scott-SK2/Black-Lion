import type { CollectionConfig, Endpoint, PayloadRequest } from 'payload'

import { adminOuCommercial, aRole, estAdmin, personne } from '../access'
import { journaliser, journalApresModification, journalApresSuppression } from '../hooks/journal'

const jamais = () => false
/** Champs saisis par le visiteur : figés dans le back-office. */
const fige = { access: { update: jamais }, admin: { readOnly: true } } as const

export const STATUTS_DEMANDE = [
  { label: 'Nouvelle', value: 'nouvelle' },
  { label: 'À traiter', value: 'a_traiter' },
  { label: 'En cours', value: 'en_cours' },
  { label: 'Clôturée', value: 'cloturee' },
  { label: 'Archivée', value: 'archivee' },
] as const

const ETATS_EMAIL = [
  { label: 'En attente', value: 'en_attente' },
  { label: 'Envoyé', value: 'envoye' },
  { label: 'Échec', value: 'echec' },
]

const COLONNES_CSV = [
  'reference',
  'createdAt',
  'origine',
  'typePrestation',
  'nom',
  'organisation',
  'email',
  'telephone',
  'ville',
  'pays',
  'periode',
  'taille',
  'objet',
  'message',
  'langue',
  'statut',
] as const

/** Échappe une cellule CSV et neutralise les formules (=, +, -, @) pour les tableurs. */
export function celluleCsv(valeur: unknown): string {
  let texte = valeur == null ? '' : String(valeur)
  if (/^[=+\-@\t\r]/.test(texte)) texte = `'${texte}`
  return `"${texte.replace(/"/g, '""')}"`
}

function refuse(statut = 403) {
  return Response.json({ erreur: 'Accès refusé' }, { status: statut })
}

const exportCsv: Endpoint = {
  path: '/export',
  method: 'get',
  handler: async (req: PayloadRequest) => {
    if (!aRole(req, 'admin', 'commercial')) return refuse(req.user ? 403 : 401)
    const { docs } = await req.payload.find({
      collection: 'demandes',
      limit: 5000,
      sort: '-createdAt',
      depth: 0,
      req,
      overrideAccess: true,
    })
    const lignes = [
      COLONNES_CSV.join(';'),
      ...docs.map((d) => COLONNES_CSV.map((c) => celluleCsv(d[c])).join(';')),
    ]
    await journaliser(req, 'export CSV', `demandes (${docs.length})`)
    // BOM : Excel ouvre le fichier en UTF-8.
    return new Response(`\uFEFF${lignes.join('\r\n')}\r\n`, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="demandes-${new Date().toISOString().slice(0, 10)}.csv"`,
        'Cache-Control': 'no-store',
      },
    })
  },
}

/** Droits des personnes : export (GET) ou effacement (DELETE) à partir d'un e-mail. */
const donneesPersonne: Endpoint[] = (['get', 'delete'] as const).map((method) => ({
  path: '/personne',
  method,
  handler: async (req: PayloadRequest) => {
    if (!aRole(req, 'admin')) return refuse(req.user ? 403 : 401)
    const email = String(req.query?.email || '').trim().toLowerCase()
    if (!email) return Response.json({ erreur: 'Paramètre email manquant' }, { status: 400 })
    const where = { email: { equals: email } }
    if (method === 'get') {
      const { docs } = await req.payload.find({
        collection: 'demandes',
        where,
        limit: 1000,
        depth: 0,
        req,
        overrideAccess: true,
      })
      await journaliser(req, 'export des données d’une personne', `demandes (${docs.length})`)
      return Response.json({ demandes: docs }, { headers: { 'Cache-Control': 'no-store' } })
    }
    const { docs } = await req.payload.delete({
      collection: 'demandes',
      where,
      req,
      overrideAccess: true,
      context: { silencieux: true },
    })
    await journaliser(req, 'effacement des données d’une personne', `demandes (${docs.length})`)
    return Response.json({ supprimees: docs.length })
  },
}))

export const Demandes: CollectionConfig = {
  slug: 'demandes',
  labels: { singular: 'Demande', plural: 'Demandes' },
  admin: {
    group: 'Demandes',
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'origine', 'typePrestation', 'nom', 'statut', 'createdAt'],
    listSearchableFields: ['reference', 'nom', 'email', 'organisation'],
    description: 'Export CSV : /api/demandes/export (administrateur et commercial).',
  },
  defaultSort: '-createdAt',
  access: {
    // Les demandes ne sont créées que par le serveur, après validation et anti-spam.
    create: personne,
    read: adminOuCommercial,
    update: adminOuCommercial,
    delete: estAdmin,
  },
  endpoints: [exportCsv, ...donneesPersonne],
  hooks: {
    afterChange: [
      async (args) => (args.context?.silencieux ? args.doc : journalApresModification(args)),
    ],
    afterDelete: [
      async (args) => {
        if (!args.context?.silencieux) await journalApresSuppression(args)
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'reference', type: 'text', label: 'Référence', required: true, unique: true, ...fige },
        {
          name: 'origine',
          type: 'select',
          label: 'Origine',
          required: true,
          options: [
            { label: 'Devis', value: 'devis' },
            { label: 'Contact', value: 'contact' },
          ],
          ...fige,
        },
      ],
    },
    { name: 'typePrestation', type: 'text', label: 'Type de prestation', ...fige },
    { name: 'expertise', type: 'relationship', relationTo: 'expertises', label: 'Expertise', ...fige },
    {
      type: 'row',
      fields: [
        { name: 'nom', type: 'text', label: 'Nom du contact', required: true, ...fige },
        { name: 'organisation', type: 'text', label: 'Organisation', ...fige },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', label: 'E-mail', required: true, index: true, ...fige },
        { name: 'telephone', type: 'text', label: 'Téléphone (E.164)', ...fige },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'ville', type: 'text', label: 'Ville', ...fige },
        { name: 'pays', type: 'text', label: 'Pays', ...fige },
        { name: 'periode', type: 'text', label: 'Période envisagée', ...fige },
        { name: 'taille', type: 'text', label: 'Taille de l’événement', ...fige },
      ],
    },
    { name: 'objet', type: 'text', label: 'Objet', ...fige },
    { name: 'message', type: 'textarea', label: 'Message', required: true, ...fige },
    { name: 'langue', type: 'text', label: 'Langue du visiteur', ...fige, admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'statut',
      type: 'select',
      label: 'Statut',
      required: true,
      defaultValue: 'nouvelle',
      index: true,
      options: [...STATUTS_DEMANDE],
      admin: { position: 'sidebar' },
    },
    {
      name: 'responsable',
      type: 'relationship',
      relationTo: 'users',
      label: 'Responsable',
      admin: { position: 'sidebar' },
    },
    { name: 'noteInterne', type: 'textarea', label: 'Note interne' },
    {
      type: 'collapsible',
      label: 'État des e-mails',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'emailNotification', type: 'select', label: 'Notification interne', defaultValue: 'en_attente', options: ETATS_EMAIL, ...fige },
            { name: 'emailAccuse', type: 'select', label: 'Accusé de réception', defaultValue: 'en_attente', options: ETATS_EMAIL, ...fige },
            { name: 'emailTentatives', type: 'number', label: 'Tentatives', defaultValue: 0, ...fige },
          ],
        },
        { name: 'emailErreur', type: 'text', label: 'Dernière erreur', ...fige },
      ],
    },
    // Clé d'idempotence : un double clic ne crée qu'une entrée.
    { name: 'cleIdempotence', type: 'text', unique: true, hidden: true, access: { read: jamais, update: jamais } },
  ],
}
