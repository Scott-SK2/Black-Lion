import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { CarteRealisation, EnTetePage } from '@/components/Blocs'
import { GrilleRealisations } from '@/components/GrilleRealisations'
import { isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { listerRealisations, reglages } from '@/lib/contenu'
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
    titre: t.realisations.titre,
    description: t.realisations.intro,
    chemins: cheminsFixes('realisations'),
  })
}

export default async function Realisations({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const realisations = await listerRealisations(locale)
  // Tant qu'aucune réalisation n'est publiée, la route répond 404.
  if (!realisations.length) notFound()
  return (
    <>
      <Alternates chemins={cheminsFixes('realisations')} />
      <EnTetePage surtitre="Black Lion Prod" titre={t.realisations.titre} intro={t.realisations.intro} />
      <section className="section">
        <div className="conteneur">
          <GrilleRealisations
            elements={realisations.map((r) => ({
              id: r.id,
              categorie: r.categorie,
              carte: <CarteRealisation locale={locale} r={r} t={t} />,
            }))}
            textes={{
              toutes: t.realisations.toutes,
              filtre: t.realisations.filtre,
              pagination: t.realisations.pagination,
              precedente: t.realisations.precedente,
              suivante: t.realisations.suivante,
              page: t.realisations.page,
              categories: t.categories,
            }}
          />
        </div>
      </section>
    </>
  )
}
