import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { AppelFinal, EnTetePage, ListeQuestions } from '@/components/Blocs'
import { JsonLd } from '@/components/JsonLd'
import { href, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { listerFaq, reglages } from '@/lib/contenu'
import { cheminsFixes } from '@/lib/pages'
import { metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = messages(locale)
  const r = await reglages(locale)
  return metadonnees({ locale, langues: r.langues, titre: t.faq.titre, description: t.faq.intro, chemins: cheminsFixes('faq') })
}

export default async function Faq({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const questions = await listerFaq(locale)
  const themes = Object.keys(t.faq.themes) as (keyof typeof t.faq.themes)[]
  return (
    <>
      <Alternates chemins={cheminsFixes('faq')} />
      <EnTetePage surtitre="Black Lion Prod" titre={t.faq.titre} intro={t.faq.intro} />
      <section className="section">
        <div className="conteneur max-w-[980px] space-y-14">
          {themes.map((theme) => {
            const liste = questions.filter((q) => q.theme === theme)
            if (!liste.length) return null
            return (
              <div key={theme}>
                <h2 className="h3 mb-5">{t.faq.themes[theme]}</h2>
                <ListeQuestions questions={liste} />
              </div>
            )
          })}
        </div>
      </section>
      <AppelFinal phrase={t.devis.intro} bouton={t.nav.devis} lien={href(locale, 'devis')} />
      {questions.length > 0 && (
        <JsonLd
          donnees={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: questions.map((q) => ({
              '@type': 'Question',
              name: q.question,
              acceptedAnswer: { '@type': 'Answer', text: q.reponse },
            })),
          }}
        />
      )}
    </>
  )
}
