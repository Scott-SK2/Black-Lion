import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { FondSobre, ListeQuestions } from '@/components/Blocs'
import { JsonLd } from '@/components/JsonLd'
import { href, isLocale, siteUrl } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { reglages, trouverExpertise } from '@/lib/contenu'
import { cheminsFiche } from '@/lib/pages'
import { couper, metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [e, r] = await Promise.all([trouverExpertise(locale, slug), reglages(locale)])
  if (!e) return {}
  return metadonnees({
    locale,
    langues: r.langues,
    titre: e.seoTitre || e.titre,
    description: couper(e.seoDescription || e.resume),
    chemins: cheminsFiche('expertises', e.slugs),
    image: e.image?.url,
  })
}

export default async function Expertise({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const [e, r] = await Promise.all([trouverExpertise(locale, slug), reglages(locale)])
  if (!e) notFound()
  // Le bouton ouvre le devis avec ce service présélectionné.
  const devis = `${href(locale, 'devis')}?service=${encodeURIComponent(e.slug)}`

  return (
    <>
      <Alternates chemins={cheminsFiche('expertises', e.slugs)} />
      <section className="relative isolate overflow-hidden border-b border-ivoire/10">
        {e.image ? (
          <Image src={e.image.url} alt="" fill priority sizes="100vw" quality={70} className="-z-20 object-cover" />
        ) : (
          <FondSobre className="absolute inset-0 -z-20" />
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-noir via-noir/85 to-noir/40" />
        <div className="conteneur apparition py-16 md:py-28">
          <p className="surtitre mb-4">
            <Link href={href(locale, 'expertises')} className="hover:text-ivoire">
              {t.expertises.titre}
            </Link>
          </p>
          <h1 className="h1 max-w-[16ch]">{e.titre}</h1>
          <span className="filet mt-6" />
          <p className="mt-6 max-w-[58ch] text-lg text-ivoire/90">{e.resume}</p>
          <Link href={devis} className="bouton bouton-or mt-8">
            {t.expertises.devis}
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="conteneur grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-7">
            {e.corps && (
              <div>
                <h2 className="h2">{t.expertises.demarche}</h2>
                <span className="filet mb-6 mt-5" />
                <RichText data={e.corps} className="prose-blp max-w-[68ch] text-ivoire/90" />
              </div>
            )}
          </div>
          <aside className="space-y-6 lg:col-span-5">
            {e.clients && (
              <div className="carte p-6">
                <h2 className="surtitre">{t.expertises.clients}</h2>
                <p className="mt-3 whitespace-pre-line text-ivoire/90">{e.clients}</p>
              </div>
            )}
            {e.besoins.length > 0 && (
              <div className="carte p-6">
                <h2 className="surtitre">{t.expertises.besoins}</h2>
                <ul className="mt-3 space-y-2">
                  {e.besoins.map((b) => (
                    <li key={b} className="relative pl-5 text-ivoire/90 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-or">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      {e.questions.length > 0 && (
        <section className="section border-t border-ivoire/10">
          <div className="conteneur">
            <h2 className="h2">{t.expertises.questions}</h2>
            <span className="filet mb-8 mt-5" />
            <ListeQuestions questions={e.questions} />
          </div>
        </section>
      )}

      <section className="border-t border-ivoire/10 py-14 text-center">
        <div className="conteneur">
          <Link href={devis} className="bouton bouton-or">
            {t.expertises.devis}
          </Link>
        </div>
      </section>

      <JsonLd
        donnees={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: e.titre,
          description: e.resume,
          url: `${siteUrl()}${href(locale, 'expertises', e.slug)}`,
          provider: { '@type': 'Organization', name: r.denomination || 'Black Lion Prod' },
        }}
      />
    </>
  )
}
