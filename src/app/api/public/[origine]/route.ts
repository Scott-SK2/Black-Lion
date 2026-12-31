import config from '@payload-config'
import { after } from 'next/server'
import { getPayload } from 'payload'

import { siteUrl } from '@/i18n/config'
import { ipDepuisEntetes } from '@/lib/formulaires/antispam'
import type { ReponseFormulaire } from '@/lib/formulaires/schemas'
import { traiterFormulaire } from '@/lib/formulaires/traiter'

export const dynamic = 'force-dynamic'

const repondre = (corps: ReponseFormulaire, status: number) =>
  Response.json(corps, { status, headers: { 'Cache-Control': 'no-store' } })

/** Protection CSRF : JSON uniquement, et origine identique à celle du site. */
function origineValide(req: Request): boolean {
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return false
  const origine = req.headers.get('origin')
  if (!origine) return true // Appel hors navigateur : pas de cookies en jeu, la validation serveur s'applique.
  try {
    const hote = new URL(origine).host
    return hote === req.headers.get('host') || hote === new URL(siteUrl()).host
  } catch {
    return false
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ origine: string }> }) {
  const { origine } = await params
  if (origine !== 'devis' && origine !== 'contact') return new Response(null, { status: 404 })
  if (!origineValide(req)) return repondre({ ok: false, code: 'origine' }, 403)

  let saisie: unknown
  try {
    const brut = await req.text()
    if (brut.length > 20_000) return repondre({ ok: false, code: 'validation' }, 413)
    saisie = JSON.parse(brut)
  } catch {
    return repondre({ ok: false, code: 'validation' }, 400)
  }

  try {
    const payload = await getPayload({ config })
    const resultat = await traiterFormulaire(payload, origine, saisie, ipDepuisEntetes(req.headers))
    if (resultat.demandeId) {
      // Après la réponse : premier essai d'envoi immédiat. Les nouvelles tentatives suivent chaque minute.
      after(async () => {
        try {
          await payload.jobs.run({ queue: 'default', limit: 5 })
        } catch (erreur) {
          payload.logger.error({ msg: 'File des e-mails : exécution impossible', erreur: (erreur as Error).message })
        }
      })
    }
    return repondre(resultat.corps, resultat.statut)
  } catch {
    // Aucune donnée du formulaire dans le journal d'erreurs.
    console.error(`Formulaire ${origine} : erreur inattendue`)
    return repondre({ ok: false, code: 'serveur' }, 500)
  }
}
