import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { EnTetePage } from '@/components/Blocs'
import { FormulaireContact } from '@/components/Formulaires'
import { href, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { reglages, trouverPage } from '@/lib/contenu'
import { cheminsFixes } from '@/lib/pages'
import { metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = messages(locale)
  const r = await reglages(locale)
  return metadonnees({ locale, langues: r.langues, titre: t.contact.titre, description: t.contact.intro, chemins: cheminsFixes('contact') })
}

export default async function Contact({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const r = await reglages(locale)
  const lignes = [
    r.email && { cle: t.contact.email, valeur: r.email, lien: `mailto:${r.email}` },
    r.telephone && { cle: t.contact.telephone, valeur: r.telephone, lien: `tel:${r.telephone.replace(/[^+\d]/g, '')}` },
    r.zone && { cle: t.contact.zone, valeur: r.zone },
    r.horaires && { cle: t.contact.horaires, valeur: r.horaires },
  ].filter(Boolean) as { cle: string; valeur: string; lien?: string }[]

  return (
    <>
      <Alternates chemins={cheminsFixes('contact')} />
      <EnTetePage surtitre="Black Lion Prod" titre={t.contact.titre} intro={t.contact.intro} />
      <section className="section">
        <div className="conteneur grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="h3">{t.contact.coordonnees}</h2>
            <span className="filet mt-4" />
            <dl className="mt-6 space-y-5">
              {lignes.map((l) => (
                <div key={l.cle}>
                  <dt className="surtitre">{l.cle}</dt>
                  <dd className="mt-1 whitespace-pre-line">
                    {l.lien ? (
                      <a href={l.lien} className="lien inline-flex min-h-11 items-center">
                        {l.valeur}
                      </a>
                    ) : (
                      l.valeur
                    )}
                  </dd>
                </div>
              ))}
              {r.reseaux.length > 0 && (
                <div>
                  <dt className="surtitre">{t.contact.reseaux}</dt>
                  <dd className="mt-1 flex flex-wrap gap-x-5">
                    {r.reseaux.map((x) => (
                      <a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer" className="lien inline-flex min-h-11 items-center">
                        {x.plateforme}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-8 border-l border-or pl-4 text-ivoire/85">
              {t.contact.versDevis}{' '}
              <Link href={href(locale, 'devis')} className="lien">
                {t.nav.devis}
              </Link>
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="h3 mb-6">{t.contact.formulaire}</h2>
            <FormulaireContact locale={locale} t={t.formulaire} lienConfidentialite={(await trouverPage(locale, 'confidentialite')) ? href(locale, 'confidentialite') : undefined} />
          </div>
        </div>
      </section>
    </>
  )
}
