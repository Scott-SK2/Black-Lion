import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { CarteExpertise, EnTetePage } from '@/components/Blocs'
import { href, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { listerExpertises, reglages } from '@/lib/contenu'
import { cheminsFixes } from '@/lib/pages'
import { metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = messages(locale)
  const r = await reglages(locale)
  return metadonnees({
    locale,
    langues: r.langues,
    titre: t.expertises.titre,
    description: t.expertises.intro,
    chemins: cheminsFixes('expertises'),
  })
}

export default async function Expertises({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const expertises = await listerExpertises(locale)
  return (
    <>
      <Alternates chemins={cheminsFixes('expertises')} />
      <EnTetePage surtitre="Black Lion Prod" titre={t.expertises.titre} intro={t.expertises.intro} />
      <section className="section">
        <div className="conteneur">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {expertises.map((e) => (
              <li key={e.id}>
                <CarteExpertise locale={locale} e={e} t={t} niveau={2} />
              </li>
            ))}
          </ul>
          <Link href={href(locale, 'devis')} className="bouton bouton-or mt-12">
            {t.nav.devis}
          </Link>
        </div>
      </section>
    </>
  )
}
