/**
 * Langues et routes localisées. Ce fichier ne dépend de rien d'autre :
 * il est importé par le proxy, le site public et le back-office.
 */
export const LOCALES = ['fr', 'en', 'nl'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'fr'
export const LOCALE_COOKIE = 'blp_locale'

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
  nl: 'Nederlands',
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}

/** Clés internes des pages : ce sont aussi les noms de dossiers sous `[locale]`. */
export const ROUTE_KEYS = [
  'expertises',
  'a-propos',
  'realisations',
  'contact',
  'devis',
  'faq',
  'mentions-legales',
  'confidentialite',
  'cookies',
] as const
export type RouteKey = (typeof ROUTE_KEYS)[number]

/** Segment d'URL public de chaque page, par langue (slugs EN et NL proposés, à relire). */
export const ROUTE_SEGMENTS: Record<RouteKey, Record<Locale, string>> = {
  expertises: { fr: 'expertises', en: 'services', nl: 'diensten' },
  'a-propos': { fr: 'a-propos', en: 'about', nl: 'over-ons' },
  realisations: { fr: 'realisations', en: 'projects', nl: 'realisaties' },
  contact: { fr: 'contact', en: 'contact', nl: 'contact' },
  devis: { fr: 'devis', en: 'quote', nl: 'offerte' },
  faq: { fr: 'faq', en: 'faq', nl: 'faq' },
  'mentions-legales': {
    fr: 'mentions-legales',
    en: 'legal-notice',
    nl: 'wettelijke-vermeldingen',
  },
  confidentialite: { fr: 'confidentialite', en: 'privacy', nl: 'privacy' },
  cookies: { fr: 'cookies', en: 'cookies', nl: 'cookies' },
}

export const LEGAL_KEYS = ['mentions-legales', 'confidentialite', 'cookies'] as const
export type LegalKey = (typeof LEGAL_KEYS)[number]

/** Retrouve la clé interne à partir du segment public d'une langue. */
export function routeKeyFromSegment(locale: Locale, segment: string): RouteKey | null {
  for (const key of ROUTE_KEYS) {
    if (ROUTE_SEGMENTS[key][locale] === segment) return key
  }
  return null
}

/** Construit une URL publique : `href('en', 'expertises', 'vip')` → `/en/services/vip`. */
export function href(locale: Locale, key?: RouteKey | null, slug?: string | null): string {
  if (!key) return `/${locale}`
  const base = `/${locale}/${ROUTE_SEGMENTS[key][locale]}`
  return slug ? `${base}/${slug}` : base
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
}
