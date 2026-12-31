'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { LOCALE_COOKIE, LOCALE_LABELS, type Locale } from '@/i18n/config'

import { useAlternates } from './Alternates'

type Lien = { href: string; label: string }

type Props = {
  locale: Locale
  langues: Locale[]
  accueil: string
  liens: Lien[]
  devis: Lien
  textes: { menu: string; fermer: string; langue: string; principal: string; accueil: string }
}

function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image src="/logo-lion.png" alt="" width={28} height={56} className="h-12 w-auto" unoptimized priority />
      <span className="whitespace-nowrap font-titre text-[1.3rem] font-bold uppercase leading-none tracking-[0.08em] sm:text-[1.55rem]">
        Black Lion <span className="text-or">Prod</span>
      </span>
    </span>
  )
}

function Langues({ locale, langues, label }: { locale: Locale; langues: Locale[]; label: string }) {
  const alternates = useAlternates()
  if (langues.length < 2) return null
  return (
    <ul aria-label={label} className="flex items-center gap-1 text-sm">
      {langues.map((l) => (
        <li key={l}>
          <a
            // La page équivalente si elle est publiée dans cette langue, sinon l'accueil de cette langue.
            href={alternates[l] ?? `/${l}`}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? 'true' : undefined}
            title={LOCALE_LABELS[l]}
            onClick={() => {
              // Cookie nécessaire : retient la dernière langue choisie.
              document.cookie = `${LOCALE_COOKIE}=${l};path=/;max-age=31536000;samesite=lax`
            }}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 font-semibold uppercase tracking-wider ${
              l === locale ? 'text-or' : 'text-ivoire/70 hover:text-ivoire'
            }`}
          >
            {l}
            <span className="sr-only"> — {LOCALE_LABELS[l]}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Entete({ locale, langues, accueil, liens, devis, textes }: Props) {
  const chemin = usePathname()
  const [ouvert, setOuvert] = useState(false)

  useEffect(() => {
    if (!ouvert) return
    const fermer = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false)
    window.addEventListener('keydown', fermer)
    return () => window.removeEventListener('keydown', fermer)
  }, [ouvert])

  const actif = (href: string) => chemin === href || chemin.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-40 border-b border-ivoire/10 bg-noir/92 backdrop-blur-md">
      <div className="conteneur flex min-h-[72px] items-center justify-between gap-4">
        <Link href={accueil} aria-label={`Black Lion Prod — ${textes.accueil}`} className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>

        <nav aria-label={textes.principal} className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.92rem] font-medium">
            {liens.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={actif(l.href) ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center border-b transition-colors ${
                    actif(l.href) ? 'border-or text-or' : 'border-transparent text-ivoire/85 hover:text-or'
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Langues locale={locale} langues={langues} label={textes.langue} />
          <Link href={devis.href} className="bouton bouton-or">
            {devis.label}
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm text-sm font-semibold uppercase tracking-wider lg:hidden"
          aria-expanded={ouvert}
          aria-controls="menu-mobile"
          onClick={() => setOuvert((v) => !v)}
        >
          <span className="sr-only sm:not-sr-only">{ouvert ? textes.fermer : textes.menu}</span>
          <span aria-hidden className="relative block h-3 w-5">
            <span className={`absolute left-0 h-px w-5 bg-or transition-transform ${ouvert ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 h-px w-5 bg-or transition-transform ${ouvert ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </div>

      <div id="menu-mobile" hidden={!ouvert} className="border-t border-ivoire/10 bg-noir lg:hidden">
        <nav aria-label={textes.principal} className="conteneur flex flex-col gap-1 py-5">
          {liens.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOuvert(false)}
              aria-current={actif(l.href) ? 'page' : undefined}
              className={`flex min-h-12 items-center border-b border-ivoire/10 font-titre text-2xl font-semibold uppercase tracking-wide ${
                actif(l.href) ? 'text-or' : ''
              }`}
            >
              {l.label}
            </Link>
          ))}
          <div className="flex items-center justify-between pt-4">
            <Langues locale={locale} langues={langues} label={textes.langue} />
          </div>
          <Link href={devis.href} onClick={() => setOuvert(false)} className="bouton bouton-or mt-3 w-full">
            {devis.label}
          </Link>
        </nav>
      </div>
    </header>
  )
}
