import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { FournisseurAlternates } from '@/components/Alternates'
import { Entete } from '@/components/Entete'
import { JsonLd } from '@/components/JsonLd'
import { Pied } from '@/components/Pied'
import { href, isLocale, LEGAL_KEYS, siteUrl } from '@/i18n/config'
import { messages } from '@/i18n/messages'
import { enApercu, listerFaq, listerRealisations, reglages, trouverPage } from '@/lib/contenu'

import '../styles.css'

// Pages rendues à la demande puis mises en cache ; le cache est vidé à chaque modification dans le CMS.
export const revalidate = 3600
export function generateStaticParams() {
  return []
}

type Props = { children: ReactNode; params: Promise<{ locale: string }> }

export const viewport: Viewport = { themeColor: '#09090b', colorScheme: 'dark' }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const [t, r] = [messages(locale), await reglages(locale)]
  const indexable = r.sitePublic && process.env.SITE_NOINDEX !== 'true'
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.marque, template: `%s | ${t.meta.marque}` },
    description: t.meta.description,
    robots: indexable ? undefined : { index: false, follow: false },
    formatDetection: { telephone: false },
  }
}

export default async function Layout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = messages(locale)
  const [r, realisations, apercu, faq, aPropos, ...legales] = await Promise.all([
    reglages(locale),
    listerRealisations(locale),
    enApercu(),
    listerFaq(locale),
    trouverPage(locale, 'a-propos'),
    ...LEGAL_KEYS.map((cle) => trouverPage(locale, cle)),
  ])
  // Un lien n'existe que si sa page est publiée dans cette langue : jamais de lien mort.
  const liensPied = [
    ...(faq.length ? [{ href: href(locale, 'faq'), label: t.pied.faq }] : []),
    { href: href(locale, 'contact'), label: t.nav.contact },
    ...LEGAL_KEYS.filter((_, i) => legales[i]).map((cle) => ({ href: href(locale, cle), label: t.legal[cle] })),
  ]

  const liens = [
    { href: href(locale, 'expertises'), label: t.nav.expertises },
    ...(aPropos ? [{ href: href(locale, 'a-propos'), label: t.nav.aPropos }] : []),
    // « Réalisations » disparaît du menu tant qu'aucune réalisation n'est publiée.
    ...(realisations.length ? [{ href: href(locale, 'realisations'), label: t.nav.realisations }] : []),
    { href: href(locale, 'contact'), label: t.nav.contact },
  ]
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN

  return (
    <html lang={locale}>
      <body>
        <a
          href="#contenu"
          className="bouton bouton-or absolute left-4 top-4 z-50 -translate-y-24 focus-visible:translate-y-0"
        >
          {t.nav.evitement}
        </a>
        {apercu && (
          <p className="bg-or px-4 py-2 text-center text-sm font-semibold text-noir">
            {t.apercu.bandeau}{' '}
            <Link href="/api/public/apercu/quitter" prefetch={false} className="underline">
              {t.apercu.quitter}
            </Link>
          </p>
        )}
        <FournisseurAlternates>
          <Entete
            locale={locale}
            langues={r.langues}
            accueil={href(locale)}
            liens={liens}
            devis={{ href: href(locale, 'devis'), label: t.nav.devis }}
            textes={{
              menu: t.nav.menu,
              fermer: t.nav.fermer,
              langue: t.nav.langue,
              principal: t.nav.principal,
              accueil: t.nav.accueil,
            }}
          />
          <main id="contenu" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Pied t={t} r={r} liens={liensPied} />
        </FournisseurAlternates>
        <JsonLd
          donnees={{
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: r.denomination || t.meta.marque,
            url: `${siteUrl()}${href(locale)}`,
            description: t.meta.description,
            ...(r.email ? { email: r.email } : {}),
            ...(r.telephone ? { telephone: r.telephone } : {}),
            ...(r.numeroBCE ? { vatID: r.numeroBCE } : {}),
            ...(r.reseaux.length ? { sameAs: r.reseaux.map((x) => x.url) } : {}),
          }}
        />
        {/* Statistiques sans cookie : aucun champ de formulaire n'y est envoyé. */}
        {plausible && (
          <script defer data-domain={plausible} src={process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js'} />
        )}
      </body>
    </html>
  )
}
