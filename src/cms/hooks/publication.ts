import type { CollectionBeforeChangeHook, PayloadRequest } from 'payload'
import { APIError, Forbidden } from 'payload'

import { aRole, utilisateurVerifie } from '../access'

type Options = {
  /** Champs qui contiennent des médias (relation simple ou multiple). */
  champsMedias?: string[]
  /** Règle propre à la collection ; renvoie un message d'erreur ou rien. */
  regle?: (donnees: Record<string, unknown>) => string | null | undefined
}

function identifiants(valeur: unknown): Array<number | string> {
  if (valeur == null) return []
  const liste = Array.isArray(valeur) ? valeur : [valeur]
  return liste
    .map((v) => (typeof v === 'object' && v !== null ? (v as { id?: number | string }).id : v))
    .filter((v): v is number | string => typeof v === 'number' || typeof v === 'string')
}

/** Un média est utilisable s'il a un texte alternatif et des droits en cours. */
export function mediaBloquant(media: {
  alt?: unknown
  droitsFin?: string | null
  filename?: string | null
}): string | null {
  const alt = media.alt
  const altFr = typeof alt === 'string' ? alt : (alt as Record<string, string> | null)?.fr
  const nom = media.filename || 'média'
  if (!altFr || !altFr.trim()) return `Le média « ${nom} » n’a pas de texte alternatif.`
  if (media.droitsFin && new Date(media.droitsFin).getTime() < Date.now()) {
    return `Les droits du média « ${nom} » ont expiré.`
  }
  return null
}

export async function peutPublier(req: PayloadRequest): Promise<boolean> {
  if (aRole(req, 'admin')) return true
  if (!aRole(req, 'editeur')) return false
  const reglages = await req.payload.findGlobal({ slug: 'reglages', req, overrideAccess: true })
  return Boolean(reglages.editeursPeuventPublier)
}

/**
 * Règles de publication, contrôlées côté serveur :
 * - publier, dépublier ou modifier un contenu publié exige le droit de publier ;
 * - un média sans texte alternatif ou aux droits expirés bloque la publication ;
 * - règles propres à la collection (accord écrit, etc.).
 */
export function reglesPublication(options: Options = {}): CollectionBeforeChangeHook {
  return async ({ data, originalDoc, req }) => {
    const avant = originalDoc?.statut
    const apres = data.statut ?? avant
    const touchePublication = avant === 'publie' || apres === 'publie'

    // Les appels internes sans utilisateur (scripts, tâches) ne sont pas soumis au droit de publier.
    const sessionUtilisateur = Boolean(utilisateurVerifie(req)) || Boolean(req.user)
    if (touchePublication && sessionUtilisateur && !(await peutPublier(req))) {
      throw new Forbidden(req.t)
    }

    if (apres !== 'publie') return data

    const fusion = { ...(originalDoc ?? {}), ...data } as Record<string, unknown>

    const erreur = options.regle?.(fusion)
    if (erreur) throw new APIError(erreur, 400)

    const ids = (options.champsMedias ?? []).flatMap((champ) => identifiants(fusion[champ]))
    if (ids.length) {
      const medias = await req.payload.find({
        collection: 'media',
        where: { id: { in: ids } },
        locale: 'all',
        limit: ids.length,
        depth: 0,
        // Sans `req` : une lecture en `locale: 'all'` ne doit pas changer la langue de l'écriture en cours.
        overrideAccess: true,
      })
      for (const media of medias.docs) {
        const blocage = mediaBloquant(media)
        if (blocage) throw new APIError(`Publication impossible. ${blocage}`, 400)
      }
    }

    return data
  }
}
