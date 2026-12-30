import { parsePhoneNumberFromString } from 'libphonenumber-js/min'
import { z } from 'zod'

import { LOCALES } from '@/i18n/config'

/**
 * Schémas partagés : le navigateur et le serveur valident avec le même code.
 * Les messages sont des clés, traduites à l'affichage.
 */
export const TAILLES = ['moins-100', '100-500', '500-2000', '2000-10000', 'plus-10000'] as const
export const DESCRIPTION_MIN = 20
export const MESSAGE_MAX = 1500

const texteOptionnel = (max: number) =>
  z
    .string()
    .trim()
    .max(max, 'trop_long')
    .optional()
    .transform((v) => v || undefined)

const telephone = z
  .string()
  .trim()
  .max(30, 'telephone')
  .optional()
  .transform((valeur, ctx) => {
    if (!valeur) return undefined
    const numero = parsePhoneNumberFromString(valeur, 'BE')
    if (!numero || !numero.isValid()) {
      ctx.addIssue({ code: 'custom', message: 'telephone' })
      return z.NEVER
    }
    return numero.number as string // E.164
  })

/** Champs techniques communs : idempotence, délai minimal, champ piège. */
const technique = {
  langue: z.enum(LOCALES),
  cleIdempotence: z.uuid('technique'),
  jeton: z.string().max(200, 'technique'),
  // Champ piège : invisible pour un humain, donc toujours vide.
  siteWeb: z.string().max(200).optional(),
}

export const schemaDevis = z.object({
  typePrestation: z.string().trim().min(1, 'requis').max(100, 'requis'),
  nom: z.string().trim().min(2, 'nom').max(100, 'nom'),
  organisation: texteOptionnel(150),
  email: z.email('email').max(254, 'email').transform((v) => v.trim().toLowerCase()),
  telephone,
  ville: texteOptionnel(100),
  pays: texteOptionnel(100),
  periode: texteOptionnel(60),
  taille: z.enum(TAILLES).optional().or(z.literal('').transform(() => undefined)),
  description: z.string().trim().min(DESCRIPTION_MIN, 'description').max(MESSAGE_MAX, 'description'),
  ...technique,
})

export const schemaContact = z.object({
  nom: z.string().trim().min(2, 'nom').max(100, 'nom'),
  email: z.email('email').max(254, 'email').transform((v) => v.trim().toLowerCase()),
  objet: z.string().trim().min(3, 'objet').max(150, 'objet'),
  message: z.string().trim().min(10, 'message').max(MESSAGE_MAX, 'message'),
  ...technique,
})

export type DonneesDevis = z.infer<typeof schemaDevis>
export type DonneesContact = z.infer<typeof schemaContact>
export type Origine = 'devis' | 'contact'

export type ErreursChamps = Record<string, string>

export function erreursParChamp(erreur: z.ZodError): ErreursChamps {
  const resultat: ErreursChamps = {}
  for (const probleme of erreur.issues) {
    const champ = String(probleme.path[0] ?? 'formulaire')
    // Champ absent ou de mauvais type : message générique plutôt que le texte technique de la bibliothèque.
    if (!resultat[champ]) resultat[champ] = /^[a-z_]+$/.test(probleme.message) ? probleme.message : 'requis'
  }
  return resultat
}

export type ReponseFormulaire =
  | { ok: true; reference: string }
  | { ok: false; code: 'validation' | 'trop_rapide' | 'limite' | 'origine' | 'serveur'; erreurs?: ErreursChamps }
