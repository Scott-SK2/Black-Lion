import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { href, isLocale, type RouteKey } from '@/i18n/config'
import { deuxFacteursValides } from '@/lib/deux-facteurs'

export const dynamic = 'force-dynamic'

const PAGES: Record<string, RouteKey | null> = {
  accueil: null,
  'a-propos': 'a-propos',
  'mentions-legales': 'mentions-legales',
  confidentialite: 'confidentialite',
  cookies: 'cookies',
}

/** Prévisualisation depuis le back-office : réservée aux administrateurs et éditeurs connectés. */
export async function GET(req: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  const autorise =
    user && (user.role === 'admin' || user.role === 'editeur') && deuxFacteursValides(req.headers, user.id)
  if (!autorise) return new Response('Accès refusé', { status: 403 })

  const url = new URL(req.url)
  const cle = url.searchParams.get('cle')
  const id = url.searchParams.get('id')
  const langue = url.searchParams.get('locale')
  const locale = isLocale(langue) ? langue : 'fr'
  if (!id || (cle !== 'expertises' && cle !== 'realisations' && cle !== 'pages')) {
    return new Response('Paramètres invalides', { status: 400 })
  }

  let destination = href(locale)
  try {
    const doc = await payload.findByID({ collection: cle, id, locale, depth: 0 })
    if (cle === 'pages') destination = href(locale, PAGES[(doc as { cle: string }).cle] ?? null)
    else if ((doc as { slug?: string }).slug) destination = href(locale, cle, (doc as { slug: string }).slug)
  } catch {
    return new Response('Contenu introuvable', { status: 404 })
  }

  ;(await draftMode()).enable()
  redirect(destination)
}
