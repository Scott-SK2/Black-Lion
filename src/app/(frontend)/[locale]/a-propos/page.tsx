import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { AppelFinal, Approche, EnTetePage, Photo } from '@/components/Blocs'
import { href, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { reglages, trouverPage } from '@/lib/contenu'
import { cheminsFixes } from '@/lib/pages'
import { couper, metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, r] = await Promise.all([trouverPage(locale, 'a-propos'), reglages(locale)])
  if (!page) return {}
  return metadonnees({
    locale,
    langues: r.langues,
    titre: page.seoTitre || page.titre,
    description: couper(page.seoDescription || page.chapeau),
    chemins: cheminsFixes('a-propos', page.langues),
    image: page.image?.url,
  })
}

export default async function APropos({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const page = await trouverPage(locale, 'a-propos')
  if (!page) notFound()
  return (
    <>
      <Alternates chemins={cheminsFixes('a-propos', page.langues)} />
      <EnTetePage surtitre={t.aPropos.titre} titre={page.titre} intro={page.chapeau} />
      {(page.corps || page.image) && (
        <section className="section clair">
          <div className="conteneur grid items-start gap-12 lg:grid-cols-12">
            {page.corps && <RichText data={page.corps} className="prose-blp max-w-[68ch] lg:col-span-7" />}
            {page.image && (
              <div className="lg:col-span-5">
                <Photo image={page.image} sizes="(min-width: 1024px) 40vw, 100vw" className="h-auto w-full rounded-sm" />
              </div>
            )}
          </div>
        </section>
      )}
      <Approche titre={t.aPropos.approche} etapes={page.approche} />
      <AppelFinal phrase={t.devis.intro} bouton={t.nav.devis} lien={href(locale, 'devis')} />
    </>
  )
}
