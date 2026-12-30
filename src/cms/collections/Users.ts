import type { CollectionConfig } from 'payload'

import { aRole, estAdmin, estAdminChamp, utilisateurVerifie } from '../access'
import { journaliser, journalApresModification, journalApresSuppression } from '../hooks/journal'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    useAsTitle: 'email',
    group: 'Administration',
    defaultColumns: ['nom', 'email', 'role', 'totpActif', 'derniereConnexion'],
  },
  auth: {
    tokenExpiration: 12 * 60 * 60,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    admin: ({ req }) => Boolean(utilisateurVerifie(req)),
    create: estAdmin,
    delete: estAdmin,
    read: ({ req }) => {
      if (aRole(req, 'admin')) return true
      const user = utilisateurVerifie(req)
      return user ? { id: { equals: user.id } } : false
    },
    update: ({ req }) => {
      if (aRole(req, 'admin')) return true
      const user = utilisateurVerifie(req)
      return user ? { id: { equals: user.id } } : false
    },
  },
  hooks: {
    beforeChange: [
      // Le tout premier compte créé est administrateur.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) data.role = 'admin'
        return data
      },
      // Réinitialisation par un administrateur : l'ancien secret est détruit, un nouvel enrôlement suivra.
      ({ data, originalDoc }) => {
        if (originalDoc?.totpActif && data.totpActif === false) data.totpSecret = null
        return data
      },
    ],
    afterLogin: [
      async ({ req, user }) => {
        await req.payload.update({
          collection: 'users',
          id: user.id,
          data: { derniereConnexion: new Date().toISOString() },
          context: { silencieux: true },
          req,
          overrideAccess: true,
        })
        await journaliser(req, 'connexion', `users#${user.id}`)
      },
    ],
    afterChange: [
      async (args) => {
        // La mise à jour de la date de connexion n'est pas une modification à tracer.
        if (args.operation === 'update' && args.context?.silencieux) return args.doc
        return journalApresModification(args)
      },
    ],
    afterDelete: [journalApresSuppression],
  },
  fields: [
    { name: 'nom', type: 'text', label: 'Nom', required: true },
    {
      name: 'role',
      type: 'select',
      label: 'Rôle',
      required: true,
      defaultValue: 'editeur',
      saveToJWT: true,
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Éditeur', value: 'editeur' },
        { label: 'Commercial', value: 'commercial' },
      ],
      access: { create: estAdminChamp, update: estAdminChamp },
      admin: {
        description:
          'Administrateur : tout. Éditeur : contenus. Commercial : demandes de devis et de contact.',
      },
    },
    {
      name: 'totpActif',
      type: 'checkbox',
      label: 'Double authentification activée',
      defaultValue: false,
      access: { create: () => false, update: estAdminChamp },
      admin: {
        description:
          'Activée à la première connexion. Un administrateur peut la décocher pour forcer un nouvel enrôlement (téléphone perdu).',
      },
    },
    {
      // Secret TOTP : jamais lisible ni modifiable par l'API.
      name: 'totpSecret',
      type: 'text',
      hidden: true,
      access: { create: () => false, read: () => false, update: () => false },
    },
    {
      name: 'derniereConnexion',
      type: 'date',
      label: 'Dernière connexion',
      access: { create: () => false, update: () => false },
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}
