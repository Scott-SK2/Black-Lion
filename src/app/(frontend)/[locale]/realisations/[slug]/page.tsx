import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { EnTetePage } from '@/components/Blocs'
import { Galerie } from '@/components/Galerie'
import { href, isLocale } from '@/i18n/config'
import { messages, type Messages } from '@/i18n/messages'
import { listerRealisations, reglages } from '@/lib/contenu'
import { cheminsFiche } from '@/lib/pages'
import { couper, metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const [liste, reg] = await Promise.all([listerRealisations(locale), reglages(locale)])
  const r = liste.find((x) => x.slug === slug)
  if (!r) return {}
  return metadonnees({
    locale,
    langues: reg.langues,
    titre: r.seoTitre || r.titre,
    description: couper(r.seoDescription || r.contexte),
    chemins: cheminsFiche('realisations', r.slugs),
    image: r.medias[0]?.url,
  })
}

export default async function Realisation({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const r = (await listerRealisations(locale)).find((x) => x.slug === slug)
  if (!r) notFound()
  const fiche = [
    [t.realisations.categorie, t.categories[r.categorie as keyof Messages['categories']] ?? r.categorie],
    [t.realisations.annee, r.annee],
    [t.realisations.client, r.client],
  ].filter(([, v]) => v)

  return (
    <>
      <Alternates chemins={cheminsFiche('realisations', r.slugs)} />
      <EnTetePage titre={r.titre}>
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          {fiche.map(([cle, valeur]) => (
            <div key={String(cle)}>
              <dt className="surtitre">{cle}</dt>
              <dd className="mt-1 text-lg">{valeur}</dd>
            </div>
          ))}
        </dl>
      </EnTetePage>
      <section className="section">
        <div className="conteneur grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="h3">{t.realisations.contexte}</h2>
            <p className="mt-4 whitespace-pre-line text-ivoire/90">{r.contexte}</p>
          </div>
          <div>
            <h2 className="h3">{t.realisations.apport}</h2>
            <p className="mt-4 whitespace-pre-line text-ivoire/90">{r.apport}</p>
          </div>
        </div>
        {r.medias.length > 0 && (
          <div className="conteneur mt-14">
            <Galerie
              images={r.medias}
              textes={{
                agrandir: t.accueil.agrandir,
                fermer: t.accueil.fermer,
                precedent: t.accueil.precedent,
                suivant: t.accueil.suivant,
              }}
            />
          </div>
        )}
        <div className="conteneur mt-14">
          <Link href={href(locale, 'realisations')} className="bouton bouton-ligne">
            ← {t.accueil.toutesRealisations}
          </Link>
        </div>
      </section>
    </>
  )
}
