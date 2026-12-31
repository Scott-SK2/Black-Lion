import 'server-only'

import config from '@payload-config'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { draftMode } from 'next/headers'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/config'

import { mediaAffichable } from './medias'

/**
 * Lecture des contenus pour le site public.
 * Tout est lu dans les trois langues à la fois : on décide ici, champ par champ,
 * ce qui est complet dans la langue demandée. Aucun repli silencieux vers le français.
 */

export const client = cache(async () => getPayload({ config }))

type Traduit<T> = Partial<Record<Locale, T | null>> | null | undefined

function tr<T>(valeur: unknown, locale: Locale): T | undefined {
  const v = (valeur as Traduit<T>)?.[locale]
  if (v == null) return undefined
  if (typeof v === 'string' && !v.trim()) return undefined
  return v
}

function richeNonVide(valeur: SerializedEditorState | undefined): SerializedEditorState | undefined {
  const enfants = valeur?.root?.children as Array<{ children?: unknown[] }> | undefined
  if (!enfants?.length) return undefined
  return enfants.some((e) => e.children?.length) ? valeur : undefined
}

/** Aperçu (utilisateur connecté passé par le back-office) : les contenus non publiés sont visibles. */
export async function enApercu(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

async function filtreStatut(): Promise<Where> {
  return (await enApercu()) ? {} : { statut: { equals: 'publie' } }
}

// ---------- Médias ----------

export type Image = {
  url: string
  alt: string
  width: number
  height: number
  carteUrl: string
  credit?: string
  video: boolean
}

type MediaBrut = {
  url?: string | null
  alt?: unknown
  width?: number | null
  height?: number | null
  mimeType?: string | null
  credit?: string | null
  droitsFin?: string | null
  autorise?: boolean | null
  sizes?: { carte?: { url?: string | null } }
}

/** Les fichiers sont servis par l'application : une adresse relative convient au navigateur et à l'optimiseur d'images. */
function relatif(url: string): string {
  if (!/^https?:\/\//.test(url)) return url
  const u = new URL(url)
  return u.pathname.startsWith('/api/') ? u.pathname : url
}

/** Un média non autorisé, sans texte alternatif ou aux droits expirés n'est jamais affiché. */
export function image(brut: unknown, locale: Locale): Image | undefined {
  if (!brut || typeof brut !== 'object') return undefined
  const m = brut as MediaBrut
  if (!m.url) return undefined
  if (!mediaAffichable(m)) return undefined
  if (m.droitsFin && new Date(m.droitsFin).getTime() < Date.now()) return undefined
  const alt = tr<string>(m.alt, locale) ?? tr<string>(m.alt, DEFAULT_LOCALE)
  if (!alt) return undefined
  return {
    url: relatif(m.url),
    alt,
    width: m.width || 1600,
    height: m.height || 1067,
    carteUrl: relatif(m.sizes?.carte?.url || m.url),
    credit: m.credit || undefined,
    video: Boolean(m.mimeType?.startsWith('video/')),
  }
}

function images(brut: unknown, locale: Locale): Image[] {
  return (Array.isArray(brut) ? brut : []).map((m) => image(m, locale)).filter((m): m is Image => Boolean(m))
}

// ---------- Réglages ----------

export type Reglages = {
  sitePublic: boolean
  langues: Locale[]
  denomination?: string
  formeJuridique?: string
  numeroBCE?: string
  adresseSiege?: string
  mentionAutorisation?: string
  email?: string
  telephone?: string
  zone?: string
  horaires?: string
  reseaux: { plateforme: string; url: string }[]
}

export const reglages = cache(async (locale: Locale): Promise<Reglages> => {
  const payload = await client()
  const g = (await payload.findGlobal({ slug: 'reglages', locale: 'all', depth: 0 })) as unknown as Record<string, any>
  const actives = new Set<string>([DEFAULT_LOCALE, ...((g.languesActives as string[]) ?? [])])
  return {
    sitePublic: Boolean(g.sitePublic),
    langues: LOCALES.filter((l) => actives.has(l)),
    denomination: g.identite?.denomination || undefined,
    formeJuridique: g.identite?.formeJuridique || undefined,
    numeroBCE: g.identite?.numeroBCE || undefined,
    adresseSiege: g.identite?.adresseSiege || undefined,
    // La mention légale est affichée en français si elle n'est pas traduite : elle ne doit jamais manquer.
    mentionAutorisation:
      tr<string>(g.identite?.mentionAutorisation, locale) ?? tr<string>(g.identite?.mentionAutorisation, DEFAULT_LOCALE),
    email: g.coordonnees?.email || undefined,
    telephone: g.coordonnees?.telephone || undefined,
    zone: tr<string>(g.coordonnees?.zone, locale),
    horaires: tr<string>(g.coordonnees?.horaires, locale),
    reseaux: ((g.reseaux as { plateforme: string; url: string }[]) ?? []).filter((r) => r.url),
  }
})

// ---------- Expertises ----------

export type Question = { id: string; question: string; reponse: string; theme: string }

export type Expertise = {
  id: number
  slug: string
  slugs: Partial<Record<Locale, string>>
  titre: string
  resume: string
  clients?: string
  besoins: string[]
  corps?: SerializedEditorState
  image?: Image
  afficheTaille: boolean
  questions: Question[]
  seoTitre?: string
  seoDescription?: string
}

function slugs(brut: unknown, complet: (l: Locale) => boolean): Partial<Record<Locale, string>> {
  const resultat: Partial<Record<Locale, string>> = {}
  for (const l of LOCALES) {
    const s = tr<string>(brut, l)
    if (s && complet(l)) resultat[l] = s
  }
  return resultat
}

function question(d: Record<string, any>, locale: Locale): Question | undefined {
  const q = tr<string>(d.question, locale)
  const r = tr<string>(d.reponse, locale)
  if (!q || !r) return undefined
  return { id: String(d.id), question: q, reponse: r, theme: d.theme }
}

function expertise(d: Record<string, any>, locale: Locale, apercu: boolean): Expertise | undefined {
  const complet = (l: Locale) => Boolean(tr(d.titre, l) && tr(d.slug, l) && tr(d.resume, l))
  if (!complet(locale)) return undefined
  return {
    id: d.id,
    slug: tr<string>(d.slug, locale)!,
    slugs: slugs(d.slug, complet),
    titre: tr<string>(d.titre, locale)!,
    resume: tr<string>(d.resume, locale)!,
    clients: tr<string>(d.clients, locale),
    besoins: (tr<{ texte: string }[]>(d.besoins, locale) ?? []).map((b) => b.texte).filter(Boolean),
    corps: richeNonVide(tr<SerializedEditorState>(d.corps, locale)),
    image: image(d.image, locale),
    afficheTaille: d.afficheTaille !== false,
    questions: ((d.questionsLiees as Record<string, any>[]) ?? [])
      .filter((q) => q && typeof q === 'object' && (apercu || q.statut === 'publie'))
      .map((q) => question(q, locale))
      .filter((q): q is Question => Boolean(q)),
    seoTitre: tr<string>(d.seo?.titre, locale),
    seoDescription: tr<string>(d.seo?.description, locale),
  }
}

export const listerExpertises = cache(async (locale: Locale): Promise<Expertise[]> => {
  const payload = await client()
  const apercu = await enApercu()
  const { docs } = await payload.find({
    collection: 'expertises',
    where: await filtreStatut(),
    locale: 'all',
    sort: 'ordre',
    limit: 50,
    depth: 1,
  })
  return docs
    .map((d) => expertise(d as unknown as Record<string, any>, locale, apercu))
    .filter((e): e is Expertise => Boolean(e))
})

export async function trouverExpertise(locale: Locale, slug: string): Promise<Expertise | undefined> {
  return (await listerExpertises(locale)).find((e) => e.slug === slug)
}

// ---------- Réalisations ----------

export type Realisation = {
  id: number
  slug: string
  slugs: Partial<Record<Locale, string>>
  titre: string
  categorie: string
  annee?: number
  contexte: string
  apport: string
  medias: Image[]
  client?: string
  seoTitre?: string
  seoDescription?: string
}

function realisation(d: Record<string, any>, locale: Locale): Realisation | undefined {
  const complet = (l: Locale) =>
    Boolean(tr(d.titre, l) && tr(d.slug, l) && tr(d.contexte, l) && tr(d.apport, l))
  if (!complet(locale)) return undefined
  return {
    id: d.id,
    slug: tr<string>(d.slug, locale)!,
    slugs: slugs(d.slug, complet),
    titre: tr<string>(d.titre, locale)!,
    categorie: d.categorie,
    annee: d.annee || undefined,
    contexte: tr<string>(d.contexte, locale)!,
    apport: tr<string>(d.apport, locale)!,
    medias: images(d.medias, locale),
    // Le nom du client n'est affiché qu'avec un accord écrit joint.
    client: d.client && d.accord && d.accordDate ? d.client : undefined,
    seoTitre: tr<string>(d.seo?.titre, locale),
    seoDescription: tr<string>(d.seo?.description, locale),
  }
}

export const listerRealisations = cache(async (locale: Locale): Promise<Realisation[]> => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'realisations',
    where: await filtreStatut(),
    locale: 'all',
    sort: ['-annee', '-createdAt'],
    limit: 500,
    depth: 1,
  })
  return docs
    .map((d) => realisation(d as unknown as Record<string, any>, locale))
    .filter((r): r is Realisation => Boolean(r))
})

// ---------- Témoignages et logos ----------

export type Temoignage = { id: number; nom: string; texte?: string; logo?: Image }

export const listerTemoignages = cache(async (locale: Locale): Promise<Temoignage[]> => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'temoignages',
    where: await filtreStatut(),
    locale: 'all',
    sort: 'ordre',
    limit: 12,
    depth: 1,
  })
  return (docs as unknown as Record<string, any>[])
    .filter((d) => d.accord)
    .map((d) => ({ id: d.id, nom: d.nomPublic, texte: tr<string>(d.texte, locale), logo: image(d.logo, locale) }))
    .filter((t) => t.texte || t.logo)
})

// ---------- FAQ ----------

export const listerFaq = cache(async (locale: Locale): Promise<Question[]> => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'faq',
    where: await filtreStatut(),
    locale: 'all',
    sort: 'ordre',
    limit: 200,
    depth: 0,
  })
  return (docs as unknown as Record<string, any>[])
    .map((d) => question(d, locale))
    .filter((q): q is Question => Boolean(q))
})

// ---------- Pages ----------

export type Page = {
  cle: string
  titre: string
  chapeau?: string
  corps?: SerializedEditorState
  image?: Image
  /** Sources de la vidéo du hero, la plus légère en premier. */
  videos: { url: string; type: string }[]
  /** Version allégée, seule chargée sur mobile. */
  videoMobile?: { url: string; type: string }
  boutonPrincipal?: string
  aPropos: { titre?: string; texte?: string; image?: Image }
  approche: { titre: string; texte: string }[]
  galerie: Image[]
  appelFinal?: string
  dateMiseAJour?: string
  langues: Locale[]
  seoTitre?: string
  seoDescription?: string
}

export const trouverPage = cache(async (locale: Locale, cle: string): Promise<Page | undefined> => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ cle: { equals: cle } }, await filtreStatut()] },
    locale: 'all',
    limit: 1,
    depth: 1,
  })
  const d = docs[0] as unknown as Record<string, any> | undefined
  const titre = d && tr<string>(d.titre, locale)
  if (!d || !titre) return undefined
  const [videoMobile, ...videos] = [d.videoMobile, d.videoWebm, d.video]
    .map((v) => ({ media: image({ ...(v ?? {}), alt: { fr: 'vidéo' } }, locale), type: v?.mimeType as string }))
    .map((v) => (v.media?.video ? { url: v.media.url, type: v.type } : undefined))
  return {
    cle,
    titre,
    chapeau: tr<string>(d.chapeau, locale),
    corps: richeNonVide(tr<SerializedEditorState>(d.corps, locale)),
    image: image(d.image, locale),
    videos: videos.filter((v) => v !== undefined),
    videoMobile,
    boutonPrincipal: tr<string>(d.boutonPrincipal, locale),
    aPropos: {
      titre: tr<string>(d.aPropos?.titre, locale),
      texte: tr<string>(d.aPropos?.texte, locale),
      image: image(d.aPropos?.image, locale),
    },
    approche: tr<{ titre: string; texte: string }[]>(d.approche, locale) ?? [],
    galerie: images(d.galerie, locale).filter((m) => !m.video),
    appelFinal: tr<string>(d.appelFinal, locale),
    dateMiseAJour: d.dateMiseAJour || d.updatedAt,
    langues: LOCALES.filter((l) => Boolean(tr(d.titre, l))),
    seoTitre: tr<string>(d.seo?.titre, locale),
    seoDescription: tr<string>(d.seo?.description, locale),
  }
})
