import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Alternates } from '@/components/Alternates'
import { AppelFinal, Approche, CarteExpertise, CarteRealisation, FondSobre, Photo } from '@/components/Blocs'
import { Galerie } from '@/components/Galerie'
import { VideoHero } from '@/components/VideoHero'
import { href, isLocale, type Locale } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import {
  listerExpertises,
  listerRealisations,
  listerTemoignages,
  reglages,
  trouverPage,
} from '@/lib/contenu'
import { couper, metadonnees } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

function chemins(langues: Locale[]) {
  return Object.fromEntries(langues.map((l) => [l, href(l)])) as Partial<Record<Locale, string>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [page, r] = await Promise.all([trouverPage(locale, 'accueil'), reglages(locale)])
  if (!page) return {}
  return {
    ...metadonnees({
      locale,
      langues: r.langues,
      titre: page.seoTitre || page.titre,
      description: couper(page.seoDescription || page.chapeau) || messages(locale).meta.description,
      chemins: chemins(page.langues),
      image: page.image?.url,
    }),
    title: { absolute: page.seoTitre || `${page.titre} | Black Lion Prod` },
  }
}

export default async function Accueil({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const [page, aPropos, expertises, realisations, temoignages] = await Promise.all([
    trouverPage(locale, 'accueil'),
    trouverPage(locale, 'a-propos'),
    listerExpertises(locale),
    listerRealisations(locale),
    listerTemoignages(locale),
  ])
  if (!page) notFound()

  const devis = href(locale, 'devis')
  const confiance = realisations.length > 0 || temoignages.length > 0

  return (
    <>
      <Alternates chemins={chemins(page.langues)} />

      {/* 1. Hero : image plein cadre, sujet à droite, texte à gauche. */}
      <section className="relative isolate flex min-h-[min(100svh-72px,860px)] items-end overflow-hidden md:items-center">
        {page.image ? (
          <Image
            src={page.image.url}
            alt={page.image.alt}
            fill
            priority
            sizes="100vw"
            quality={70}
            className="-z-20 object-cover object-[75%_center]"
          />
        ) : (
          <FondSobre className="absolute inset-0 -z-20" />
        )}
        {(page.videos.length > 0 || page.videoMobile) && <VideoHero sources={page.videos} mobile={page.videoMobile} textes={{ pause: t.accueil.pause, lecture: t.accueil.lecture }} />}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-noir via-noir/70 to-noir/20 md:bg-gradient-to-r md:from-noir md:via-noir/75 md:to-transparent" />
        <div className="conteneur apparition relative py-10 md:py-24">
          <p className="surtitre mb-5">Black Lion Prod</p>
          <h1 className="h1 max-w-[13ch]">{page.titre}</h1>
          {page.chapeau && <p className="mt-6 max-w-[52ch] text-lg text-ivoire/90">{page.chapeau}</p>}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={devis} className="bouton bouton-or">
              {page.boutonPrincipal || t.accueil.appelBouton}
            </Link>
            <Link href={href(locale, 'expertises')} className="bouton bouton-ligne">
              {t.accueil.lienExpertises}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Expertises : une carte par expertise publiée. */}
      {expertises.length > 0 && (
        <section className="section" aria-labelledby="expertises">
          <div className="conteneur">
            <h2 id="expertises" className="h2">
              {t.accueil.expertises}
            </h2>
            <span className="filet mt-5" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {expertises.map((e) => (
                <li key={e.id}>
                  <CarteExpertise locale={locale} e={e} t={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 3. À propos : fond éditorial ivoire, or foncé pour le contraste. */}
      {page.aPropos.texte && (
        <section className="section clair" aria-labelledby="a-propos">
          <div className="conteneur grid items-center gap-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="surtitre">{t.accueil.aPropos}</p>
              <h2 id="a-propos" className="h2 mt-4">
                {page.aPropos.titre || t.accueil.aPropos}
              </h2>
              <p className="mt-6 max-w-[58ch] whitespace-pre-line text-noir/85">{page.aPropos.texte}</p>
              {aPropos && (
                <Link href={href(locale, 'a-propos')} className="bouton bouton-ligne mt-8">
                  {t.accueil.aProposLien}
                </Link>
              )}
            </div>
            {page.aPropos.image && (
              <div className="md:col-span-6">
                <Photo image={page.aPropos.image} sizes="(min-width: 768px) 50vw, 100vw" className="h-auto w-full rounded-sm" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Réalisations et confiance : bloc masqué sans contenu autorisé. */}
      {confiance && (
        <section className="section" aria-labelledby="realisations">
          <div className="conteneur">
            <h2 id="realisations" className="h2">
              {t.accueil.realisations}
            </h2>
            <span className="filet mt-5" />
            {realisations.length > 0 && (
              <>
                <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {realisations.slice(0, 3).map((r) => (
                    <li key={r.id}>
                      <CarteRealisation locale={locale} r={r} t={t} />
                    </li>
                  ))}
                </ul>
                <Link href={href(locale, 'realisations')} className="bouton bouton-ligne mt-8">
                  {t.accueil.toutesRealisations}
                </Link>
              </>
            )}
            {temoignages.length > 0 && (
              <ul className="mt-12 grid gap-6 md:grid-cols-3">
                {temoignages.map((x) => (
                  <li key={x.id} className="carte p-6">
                    {x.logo && <Image src={x.logo.url} alt={x.logo.alt} width={160} height={64} className="mb-4 h-12 w-auto object-contain" />}
                    {x.texte && (
                      <blockquote className="text-ivoire/90">
                        <p>« {x.texte} »</p>
                      </blockquote>
                    )}
                    <p className="mt-4 text-sm font-semibold text-or">{x.nom}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* 5. Notre approche. */}
      <Approche titre={t.accueil.approche} etapes={page.approche} />

      {/* 6. Galerie : masquée sous 4 images approuvées. */}
      {page.galerie.length >= 4 && (
        <section className="section border-t border-ivoire/10" aria-labelledby="galerie">
          <div className="conteneur">
            <h2 id="galerie" className="h2">
              {t.accueil.galerie}
            </h2>
            <span className="filet mb-10 mt-5" />
            <Galerie
              images={page.galerie.slice(0, 8)}
              textes={{
                agrandir: t.accueil.agrandir,
                fermer: t.accueil.fermer,
                precedent: t.accueil.precedent,
                suivant: t.accueil.suivant,
              }}
            />
          </div>
        </section>
      )}

      {/* 7. Appel final. */}
      {page.appelFinal && <AppelFinal phrase={page.appelFinal} bouton={t.accueil.appelBouton} lien={devis} />}
    </>
  )
}
