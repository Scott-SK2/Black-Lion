'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import { DEFAULT_LOCALE, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'

export default function Introuvable() {
  const params = useParams<{ locale?: string }>()
  const locale = isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE
  const t = messages(locale).erreurs
  return (
    <section className="conteneur flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="surtitre">404</p>
      <h1 className="h1 mt-4">{t.titre404}</h1>
      <span className="filet mt-6" />
      <p className="mt-6 text-lg text-ivoire/85">{t.texte404}</p>
      <Link href={`/${locale}`} className="bouton bouton-or mt-8">
        {t.accueil}
      </Link>
    </section>
  )
}
