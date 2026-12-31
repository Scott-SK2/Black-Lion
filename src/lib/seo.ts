import type { Metadata } from 'next'

import { DEFAULT_LOCALE, siteUrl, type Locale } from '@/i18n/config'

type Options = {
  locale: Locale
  /** Langues actives dans les réglages. */
  langues: Locale[]
  titre: string
  description?: string
  /** Adresse de la page dans chaque langue où elle est publiée. */
  chemins: Partial<Record<Locale, string>>
  image?: string
}

/** Titre, description, canonical, hreflang (langues actives seulement) et Open Graph. */
export function metadonnees({ locale, langues, titre, description, chemins, image }: Options): Metadata {
  const base = siteUrl()
  const languages: Record<string, string> = {}
  for (const l of langues) {
    if (chemins[l]) languages[l] = `${base}${chemins[l]}`
  }
  if (chemins[DEFAULT_LOCALE]) languages['x-default'] = `${base}${chemins[DEFAULT_LOCALE]}`
  const canonical = chemins[locale] ? `${base}${chemins[locale]}` : undefined
  return {
    title: titre,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title: titre,
      description,
      url: canonical,
      siteName: 'Black Lion Prod',
      locale,
      type: 'website',
      images: image ? [{ url: image }] : undefined,
    },
  }
}

export function couper(texte: string | undefined, max = 158): string | undefined {
  if (!texte) return undefined
  const propre = texte.replace(/\s+/g, ' ').trim()
  return propre.length <= max ? propre : `${propre.slice(0, max - 1).trimEnd()}…`
}
