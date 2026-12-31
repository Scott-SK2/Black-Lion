import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { EnTetePage } from '@/components/Blocs'
import { isLocale, LEGAL_KEYS, type LegalKey } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { reglages, trouverPage } from '@/lib/contenu'
import { cheminsFixes } from '@/lib/pages'
import { couper, metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; legal: string }> }

export function generateStaticParams() {
  return []
}

const estLegale = (cle: string): cle is LegalKey => (LEGAL_KEYS as readonly string[]).includes(cle)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, legal } = await params
  if (!isLocale(locale) || !estLegale(legal)) return {}
  const [page, r] = await Promise.all([trouverPage(locale, legal), reglages(locale)])
  if (!page) return {}
  return metadonnees({
    locale,
    langues: r.langues,
    titre: page.seoTitre || page.titre,
    description: couper(page.seoDescription || page.chapeau),
    chemins: cheminsFixes(legal, page.langues),
  })
}

/** Pages légales : textes fournis par le client, avec date de mise à jour. */
export default async function Legale({ params }: Props) {
  const { locale, legal } = await params
  if (!isLocale(locale) || !estLegale(legal)) notFound()
  const t = messages(locale)
  const [page, r] = await Promise.all([trouverPage(locale, legal), reglages(locale)])
  if (!page) notFound()
  const date = page.dateMiseAJour
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'Europe/Brussels' }).format(new Date(page.dateMiseAJour))
    : null
  return (
    <>
      <Alternates chemins={cheminsFixes(legal, page.langues)} />
      <EnTetePage titre={page.titre} intro={page.chapeau} />
      <section className="section clair">
        <div className="conteneur max-w-[860px]">
          {legal === 'mentions-legales' && (
            <div className="mb-10 border-l-2 border-or-fonce pl-5">
              <h2 className="h3">{t.legal.identite}</h2>
              <ul className="mt-3 space-y-1">
                {r.denomination && <li>{[r.denomination, r.formeJuridique].filter(Boolean).join(' · ')}</li>}
                {r.numeroBCE && (
                  <li>
                    {t.legal.bce} : {r.numeroBCE}
                  </li>
                )}
                {r.adresseSiege && (
                  <li className="whitespace-pre-line">
                    {t.legal.siege} : {r.adresseSiege}
                  </li>
                )}
                {r.mentionAutorisation && (
                  <li data-mention-autorisation className="pt-2 font-semibold">
                    {r.mentionAutorisation}
                  </li>
                )}
              </ul>
            </div>
          )}
          {page.corps && <RichText data={page.corps} className="prose-blp" />}
          {date && (
            <p className="mt-12 text-sm text-noir/75">
              {t.legal.miseAJour} <time dateTime={page.dateMiseAJour}>{date}</time>
            </p>
          )}
        </div>
      </section>
    </>
  )
}
