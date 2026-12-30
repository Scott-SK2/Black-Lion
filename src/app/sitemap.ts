import type { MetadataRoute } from 'next'

import { DEFAULT_LOCALE, href, siteUrl, type Locale, type RouteKey } from '@/i18n/config'
import { listerExpertises, listerFaq, listerRealisations, reglages, trouverPage } from '@/lib/contenu'

export const dynamic = 'force-dynamic'

/** Sitemap : pages publiées, dans les langues actives seulement, avec leurs équivalents hreflang. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const r = await reglages(DEFAULT_LOCALE)
  if (!r.sitePublic || process.env.SITE_NOINDEX === 'true') return []

  // groupe = une même page dans plusieurs langues
  const groupes = new Map<string, Partial<Record<Locale, string>>>()
  const ajouter = (groupe: string, locale: Locale, chemin: string) =>
    groupes.set(groupe, { ...(groupes.get(groupe) ?? {}), [locale]: chemin })

  for (const locale of r.langues) {
    const [expertises, realisations, faq] = await Promise.all([
      listerExpertises(locale),
      listerRealisations(locale),
      listerFaq(locale),
    ])
    for (const [cle, route] of [
      ['accueil', null],
      ['a-propos', 'a-propos'],
      ['mentions-legales', 'mentions-legales'],
      ['confidentialite', 'confidentialite'],
      ['cookies', 'cookies'],
    ] as [string, RouteKey | null][]) {
      if (await trouverPage(locale, cle)) ajouter(`page:${cle}`, locale, href(locale, route))
    }
    ajouter('expertises', locale, href(locale, 'expertises'))
    ajouter('contact', locale, href(locale, 'contact'))
    ajouter('devis', locale, href(locale, 'devis'))
    if (faq.length) ajouter('faq', locale, href(locale, 'faq'))
    if (realisations.length) ajouter('realisations', locale, href(locale, 'realisations'))
    for (const e of expertises) ajouter(`expertise:${e.id}`, locale, href(locale, 'expertises', e.slug))
    for (const x of realisations) ajouter(`realisation:${x.id}`, locale, href(locale, 'realisations', x.slug))
  }

  return [...groupes.values()].flatMap((chemins) => {
    const languages = Object.fromEntries(Object.entries(chemins).map(([l, c]) => [l, `${base}${c}`]))
    return Object.values(chemins).map((chemin) => ({ url: `${base}${chemin}`, alternates: { languages } }))
  })
}
