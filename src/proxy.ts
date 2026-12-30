import { NextResponse, type NextRequest } from 'next/server'

import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  routeKeyFromSegment,
  type Locale,
} from '@/i18n/config'
import { COOKIE_2FA, deuxFacteursExiges, verifierJeton2FA } from '@/lib/deux-facteurs'

/**
 * Proxy du site (ex-middleware) :
 * 1. préproduction protégée par mot de passe ;
 * 2. double authentification exigée avant d'entrer dans /admin ;
 * 3. verrou de conformité : site non public → utilisateurs connectés seulement ;
 * 4. langues : `/` vers la dernière langue choisie, langue inactive en 404 ;
 * 5. adresses traduites (`/en/services` → page « expertises »).
 */

const INTERNE = process.env.INTERNAL_URL || `http://127.0.0.1:${process.env.PORT || 3000}`

type Etat = { sitePublic: boolean; langues: Locale[] }
let memo: { etat: Etat; expire: number } | null = null

async function etatSite(): Promise<Etat> {
  if (memo && memo.expire > Date.now()) return memo.etat
  let etat: Etat = { sitePublic: false, langues: [DEFAULT_LOCALE] }
  try {
    const reponse = await fetch(`${INTERNE}/api/public/etat`, { cache: 'no-store' })
    if (reponse.ok) etat = (await reponse.json()) as Etat
  } catch {
    // Dans le doute, le site reste fermé.
  }
  memo = { etat, expire: Date.now() + 5_000 }
  return etat
}

async function estConnecte(req: NextRequest): Promise<boolean> {
  if (!req.cookies.get('payload-token')) return false
  try {
    const reponse = await fetch(`${INTERNE}/api/users/me`, {
      // Appel interne du serveur à lui-même : Payload n'accepte le cookie que d'une requête de même origine.
      headers: { cookie: req.headers.get('cookie') || '', 'Sec-Fetch-Site': 'same-origin' },
      cache: 'no-store',
    })
    if (!reponse.ok) return false
    const corps = (await reponse.json()) as { user?: unknown }
    return Boolean(corps.user)
  } catch {
    return false
  }
}

function idDuJeton(jeton: string): string | null {
  try {
    const charge = JSON.parse(Buffer.from(jeton.split('.')[1], 'base64url').toString('utf8'))
    return charge?.id != null ? String(charge.id) : null
  } catch {
    return null
  }
}

function motDePasseRequis(req: NextRequest): NextResponse | null {
  const attendu = process.env.PREPROD_PASSWORD
  if (!attendu) return null
  const entete = req.headers.get('authorization') || ''
  if (entete.startsWith('Basic ')) {
    const [, motDePasse] = Buffer.from(entete.slice(6), 'base64').toString('utf8').split(':')
    if (motDePasse === attendu) return null
  }
  return new NextResponse('Accès protégé', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Préproduction"', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

const ADMIN_LIBRE = /^\/admin\/(login|logout|forgot|reset|create-first-user|inactivity|unauthorized)(\/|$)/

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  const refus = motDePasseRequis(req)
  if (refus) return refus

  // --- Back-office : la double authentification précède tout écran.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const jeton = req.cookies.get('payload-token')?.value
    if (!jeton || ADMIN_LIBRE.test(pathname) || !deuxFacteursExiges()) return NextResponse.next()
    const id = idDuJeton(jeton)
    if (id && verifierJeton2FA(req.cookies.get(COOKIE_2FA)?.value, id)) return NextResponse.next()
    return NextResponse.redirect(new URL('/securite/2fa', req.url))
  }
  if (pathname.startsWith('/securite/')) return NextResponse.next()

  const etat = await etatSite()
  const connecte = etat.sitePublic && etat.langues.length === 3 ? false : await estConnecte(req)

  // --- Verrou de conformité.
  if (!etat.sitePublic && !connecte) {
    return NextResponse.redirect(new URL('/admin/login', req.url))
  }

  // --- Langues.
  if (pathname === '/') {
    const choisie = req.cookies.get(LOCALE_COOKIE)?.value
    const locale = isLocale(choisie) && etat.langues.includes(choisie) ? choisie : DEFAULT_LOCALE
    return NextResponse.redirect(new URL(`/${locale}`, req.url))
  }

  const [, premier, segment, ...reste] = pathname.split('/')
  if (!isLocale(premier)) return NextResponse.next()

  const introuvable = (locale: Locale) =>
    NextResponse.rewrite(new URL(`/${locale}/introuvable/404`, req.url))

  // Une langue non activée n'existe pas pour le public ; l'équipe connectée peut la relire.
  if (!etat.langues.includes(premier) && !connecte) return introuvable(DEFAULT_LOCALE)

  if (!segment) return NextResponse.next()
  const cle = routeKeyFromSegment(premier, segment)
  if (!cle) return introuvable(premier)
  if (cle === segment) return NextResponse.next()
  // Segment traduit → dossier interne. Les segments français ne répondent pas dans une autre langue.
  const url = new URL(`/${[premier, cle, ...reste].join('/')}`, req.url)
  url.search = req.nextUrl.search
  return NextResponse.rewrite(url)
}


export const config = {
  matcher: ['/((?!api|_next|.*\\.[a-zA-Z0-9]+$).*)'],
}
