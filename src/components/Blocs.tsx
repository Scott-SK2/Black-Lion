import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { href, type Locale } from '@/i18n/config'
import type { Messages } from '@/i18n/messages'
import type { Expertise, Image as Img, Question, Realisation } from '@/lib/contenu'

export function Photo({ image, sizes, className = '', priority = false }: { image: Img; sizes: string; className?: string; priority?: boolean }) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  )
}

/** Fond de remplacement quand la photo n'est pas encore fournie : jamais d'image factice. */
export function FondSobre({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`bg-[radial-gradient(120%_90%_at_85%_20%,#2a2620_0%,#141416_45%,#09090b_100%)] ${className}`}
    />
  )
}

export function EnTetePage({ surtitre, titre, intro, children }: { surtitre?: string; titre: string; intro?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-ivoire/10">
      <FondSobre className="absolute inset-0" />
      <div className="conteneur apparition relative py-16 md:py-24">
        {surtitre && <p className="surtitre mb-4">{surtitre}</p>}
        <h1 className="h1 max-w-[18ch]">{titre}</h1>
        <span className="filet mt-6" />
        {intro && <p className="mt-6 max-w-[62ch] text-lg text-ivoire/85">{intro}</p>}
        {children}
      </div>
    </section>
  )
}

export function CarteExpertise({ locale, e, t, niveau = 3 }: { locale: Locale; e: Expertise; t: Messages; niveau?: 2 | 3 }) {
  const Titre = niveau === 2 ? 'h2' : 'h3'
  return (
    <article className="carte group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden">
        {e.image ? (
          <Image
            src={e.image.carteUrl}
            alt={e.image.alt}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <FondSobre className="absolute inset-0" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-anthracite via-transparent" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Titre className="h3">
          <Link href={href(locale, 'expertises', e.slug)} className="after:absolute after:inset-0">
            {e.titre}
          </Link>
        </Titre>
        <p className="mt-3 flex-1 text-ivoire/80">{e.resume}</p>
        <p aria-hidden className="mt-5 text-sm font-semibold text-or">
          {t.accueil.enSavoirPlus} →
        </p>
      </div>
    </article>
  )
}

export function CarteRealisation({ locale, r, t }: { locale: Locale; r: Realisation; t: Messages }) {
  const visuel = r.medias[0]
  return (
    <article className="carte group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden">
        {visuel ? (
          <Image src={visuel.carteUrl} alt={visuel.alt} fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <FondSobre className="absolute inset-0" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="surtitre">
          {t.categories[r.categorie as keyof Messages['categories']] ?? r.categorie}
          {r.annee ? ` · ${r.annee}` : ''}
        </p>
        <h2 className="h3 mt-3">
          <Link href={href(locale, 'realisations', r.slug)} className="after:absolute after:inset-0">
            {r.titre}
          </Link>
        </h2>
      </div>
    </article>
  )
}

export function Approche({ titre, etapes }: { titre: string; etapes: { titre: string; texte: string }[] }) {
  if (!etapes.length) return null
  return (
    <section className="section border-t border-ivoire/10" aria-labelledby="approche">
      <div className="conteneur">
        <h2 id="approche" className="h2">
          {titre}
        </h2>
        <span className="filet mt-5" />
        <ol className="mt-10 grid gap-px overflow-hidden rounded bg-ivoire/10 sm:grid-cols-2 lg:grid-cols-4">
          {etapes.map((e, i) => (
            <li key={e.titre} className="bg-noir p-6 lg:p-8">
              <p aria-hidden className="font-titre text-4xl font-semibold text-or">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="h3 mt-4">{e.titre}</h3>
              <p className="mt-3 text-ivoire/80">{e.texte}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function ListeQuestions({ questions }: { questions: Question[] }) {
  return (
    <div className="divide-y divide-ivoire/15 border-y border-ivoire/15">
      {questions.map((q) => (
        <details key={q.id} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {q.question}
            <span aria-hidden className="text-2xl font-light text-or transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="max-w-[70ch] whitespace-pre-line pb-6 text-ivoire/85">{q.reponse}</p>
        </details>
      ))}
    </div>
  )
}

export function AppelFinal({ phrase, bouton, lien }: { phrase: string; bouton: string; lien: string }) {
  return (
    <section className="section relative overflow-hidden border-t border-ivoire/10">
      <FondSobre className="absolute inset-0" />
      <div className="conteneur relative text-center">
        <span className="filet mx-auto mb-8" />
        <h2 className="h2 mx-auto max-w-[22ch]">{phrase}</h2>
        <Link href={lien} className="bouton bouton-or mt-9">
          {bouton}
        </Link>
      </div>
    </section>
  )
}
