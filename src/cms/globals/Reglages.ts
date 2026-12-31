import type { GlobalConfig } from 'payload'
import { ValidationError } from 'payload'

import { estAdmin } from '../access'
import { journalGlobal } from '../hooks/journal'
import { revaliderGlobal } from '../hooks/revalider'

export const Reglages: GlobalConfig = {
  slug: 'reglages',
  label: 'Réglages',
  admin: { group: 'Administration' },
  // Contient les destinataires des notifications : réservé à l'administrateur.
  access: { read: estAdmin, update: estAdmin },
  versions: { max: 25 },
  hooks: {
    beforeChange: [
      // Verrou de conformité : pas de site public sans numéro BCE ni mention d'autorisation.
      async ({ data, originalDoc, req }) => {
        if (!data.sitePublic) return data
        const identite = { ...(originalDoc?.identite ?? {}), ...(data.identite ?? {}) }
        let mention: unknown = identite.mentionAutorisation
        if (req.locale && req.locale !== 'fr') {
          const fr = await req.payload.findGlobal({ slug: 'reglages', locale: 'fr', overrideAccess: true })
          mention = fr.identite?.mentionAutorisation
        }
        const manque: string[] = []
        if (!String(identite.numeroBCE ?? '').trim()) manque.push('le numéro BCE')
        if (!String(mention ?? '').trim()) manque.push('la mention d’autorisation (en français)')
        if (manque.length) {
          throw new ValidationError({
            global: 'reglages',
            errors: [
              {
                path: 'sitePublic',
                message: `Activation refusée : renseignez d’abord ${manque.join(' et ')}.`,
              },
            ],
          })
        }
        return data
      },
    ],
    afterChange: [journalGlobal, revaliderGlobal],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Mise en ligne',
          fields: [
            {
              name: 'sitePublic',
              type: 'checkbox',
              label: 'Site public',
              defaultValue: false,
              admin: {
                description:
                  'Désactivé, le site ne répond qu’aux utilisateurs connectés. Ne s’active que si le numéro BCE et la mention d’autorisation sont remplis (loi du 2 octobre 2017, art. 16 et 43).',
              },
            },
            {
              name: 'languesActives',
              type: 'select',
              label: 'Langues actives',
              hasMany: true,
              required: true,
              defaultValue: ['fr'],
              options: [
                { label: 'Français', value: 'fr' },
                { label: 'English', value: 'en' },
                { label: 'Nederlands', value: 'nl' },
              ],
              admin: {
                description:
                  'Une langue non activée n’apparaît ni dans le sélecteur, ni dans le sitemap, ni en hreflang. Le français reste toujours actif.',
              },
            },
            {
              name: 'editeursPeuventPublier',
              type: 'checkbox',
              label: 'Les éditeurs peuvent publier et dépublier',
              defaultValue: false,
            },
          ],
        },
        {
          label: 'Identité légale',
          fields: [
            {
              name: 'identite',
              type: 'group',
              label: false,
              fields: [
                { name: 'denomination', type: 'text', label: 'Dénomination légale' },
                { name: 'formeJuridique', type: 'text', label: 'Forme juridique' },
                { name: 'numeroBCE', type: 'text', label: 'Numéro BCE' },
                { name: 'adresseSiege', type: 'textarea', label: 'Adresse du siège' },
                {
                  name: 'mentionAutorisation',
                  type: 'textarea',
                  label: 'Mention d’autorisation',
                  localized: true,
                  admin: {
                    description:
                      'Texte exact de la mention (autorisation du SPF Intérieur ou partenaire agréé). Affichée dans le pied de page, les mentions légales et les e-mails automatiques.',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Coordonnées',
          fields: [
            {
              name: 'coordonnees',
              type: 'group',
              label: false,
              fields: [
                { name: 'email', type: 'email', label: 'E-mail public' },
                { name: 'telephone', type: 'text', label: 'Téléphone public' },
                { name: 'zone', type: 'text', label: 'Zone d’intervention', localized: true },
                { name: 'horaires', type: 'textarea', label: 'Horaires', localized: true },
              ],
            },
            {
              name: 'reseaux',
              type: 'array',
              label: 'Réseaux officiels',
              labels: { singular: 'Réseau', plural: 'Réseaux' },
              fields: [
                {
                  name: 'plateforme',
                  type: 'select',
                  required: true,
                  options: ['Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'YouTube', 'X'],
                },
                { name: 'url', type: 'text', required: true, validate: (v: unknown) => (typeof v === 'string' && /^https:\/\//.test(v)) || 'Adresse https:// attendue' },
              ],
            },
          ],
        },
        {
          label: 'Demandes et données',
          fields: [
            {
              name: 'destinataires',
              type: 'array',
              label: 'Destinataires des notifications',
              labels: { singular: 'Destinataire', plural: 'Destinataires' },
              fields: [{ name: 'email', type: 'email', required: true }],
            },
            {
              name: 'alerteAdmin',
              type: 'email',
              label: 'E-mail d’alerte de l’administrateur',
              admin: { description: 'Reçoit l’alerte quand un e-mail échoue après trois nouvelles tentatives.' },
            },
            {
              name: 'dureeConservationMois',
              type: 'number',
              label: 'Durée de conservation des demandes (mois)',
              required: true,
              defaultValue: 12,
              min: 1,
              max: 120,
              admin: { description: 'Comptée depuis le dernier échange. La suppression est automatique.' },
            },
          ],
        },
      ],
    },
  ],
}
