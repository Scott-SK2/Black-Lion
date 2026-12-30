import { href, LOCALES, type Locale, type RouteKey } from '@/i18n/config'

/** Adresse d'une page fixe dans toutes les langues. */
export function cheminsFixes(cle: RouteKey | null, langues: readonly Locale[] = LOCALES) {
  return Object.fromEntries(langues.map((l) => [l, href(l, cle)])) as Partial<Record<Locale, string>>
}

/** Adresse d'une fiche (expertise, réalisation) dans les langues où elle est complète. */
export function cheminsFiche(cle: RouteKey, slugs: Partial<Record<Locale, string>>) {
  return Object.fromEntries(
    (Object.entries(slugs) as [Locale, string][]).map(([l, s]) => [l, href(l, cle, s)]),
  ) as Partial<Record<Locale, string>>
}
