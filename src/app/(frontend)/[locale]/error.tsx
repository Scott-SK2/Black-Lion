'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import { DEFAULT_LOCALE, isLocale } from '@/i18n/config'
import { messages } from '@/i18n/messages'

export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  const params = useParams<{ locale?: string }>()
  const locale = isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE
  const t = messages(locale).erreurs
  return (
    <section className="conteneur flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="surtitre">500</p>
      <h1 className="h1 mt-4">{t.titre500}</h1>
      <span className="filet mt-6" />
      <p className="mt-6 text-lg text-ivoire/85">{t.texte500}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="bouton bouton-or" onClick={reset}>
          {t.reessayer}
        </button>
        <Link href={`/${locale}`} className="bouton bouton-ligne">
          {t.accueil}
        </Link>
      </div>
    </section>
  )
}
