import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { EnTetePage } from '@/components/Blocs'
import { FormulaireDevis } from '@/components/Formulaires'
import { href, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { listerExpertises, reglages, trouverPage } from '@/lib/contenu'
import { cheminsFixes } from '@/lib/pages'
import { metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = messages(locale)
  const r = await reglages(locale)
  return metadonnees({ locale, langues: r.langues, titre: t.devis.titre, description: t.devis.intro, chemins: cheminsFixes('devis') })
}

export default async function Devis({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const expertises = await listerExpertises(locale)
  return (
    <>
      <Alternates chemins={cheminsFixes('devis')} />
      <EnTetePage surtitre="Black Lion Prod" titre={t.devis.titre} intro={t.devis.intro} />
      <section className="section">
        <div className="conteneur max-w-[900px]">
          <FormulaireDevis
            locale={locale}
            t={t.formulaire}
            services={expertises.map((e) => ({ slug: e.slug, titre: e.titre, afficheTaille: e.afficheTaille }))}
            lienConfidentialite={(await trouverPage(locale, 'confidentialite')) ? href(locale, 'confidentialite') : undefined}
          />
        </div>
      </section>
    </>
  )
}
