import Image from 'next/image'
import Link from 'next/link'

import type { Messages } from '@/i18n/messages'
import type { Reglages } from '@/lib/contenu'

export function Pied({ t, r, liens }: { t: Messages; r: Reglages; liens: { href: string; label: string }[] }) {
  const identite = [r.denomination, r.formeJuridique].filter(Boolean).join(' · ')
  return (
    <footer className="border-t border-ivoire/10 bg-noir text-[0.9rem] text-ivoire/80">
      <div className="conteneur grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="flex items-center gap-3 font-titre text-2xl font-bold uppercase tracking-[0.08em] text-ivoire">
            <Image src="/logo-lion.png" alt="" width={36} height={72} className="h-[72px] w-auto" unoptimized />
            <span>
              Black Lion <span className="text-or">Prod</span>
            </span>
          </p>
          <h2 className="sr-only">{t.pied.legal}</h2>
          <div className="mt-4 space-y-1">
            {identite && <p>{identite}</p>}
            {r.numeroBCE && (
              <p>
                {t.legal.bce} : {r.numeroBCE}
              </p>
            )}
            {r.adresseSiege && <p className="whitespace-pre-line">{r.adresseSiege}</p>}
          </div>
          {/* Art. 43 de la loi du 2 octobre 2017 : mention de l'autorisation sur le site. */}
          {r.mentionAutorisation && (
            <p data-mention-autorisation className="mt-4 border-l border-or pl-3 text-ivoire">
              {r.mentionAutorisation}
            </p>
          )}
        </div>

        <div className="md:col-span-3">
          <h2 className="surtitre">{t.pied.coordonnees}</h2>
          <ul className="mt-4 space-y-1">
            {r.email && (
              <li>
                <a className="inline-flex min-h-11 items-center hover:text-or" href={`mailto:${r.email}`}>
                  {r.email}
                </a>
              </li>
            )}
            {r.telephone && (
              <li>
                <a className="inline-flex min-h-11 items-center hover:text-or" href={`tel:${r.telephone.replace(/[^+\d]/g, '')}`}>
                  {r.telephone}
                </a>
              </li>
            )}
            {r.reseaux.map((x) => (
              <li key={x.url}>
                <a className="inline-flex min-h-11 items-center hover:text-or" href={x.url} rel="noopener noreferrer" target="_blank">
                  {x.plateforme}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t.pied.liens} className="md:col-span-4">
          <h2 className="surtitre">{t.pied.liens}</h2>
          <ul className="mt-4 grid grid-cols-1 gap-x-6 xs:grid-cols-2">
            {liens.map((l) => (
              <li key={l.href}>
                <Link className="inline-flex min-h-11 items-center hover:text-or" href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-ivoire/10">
        <p className="conteneur py-5 text-[0.8rem] text-ivoire/70">
          © {new Date().getFullYear()} {r.denomination || 'Black Lion Prod'}. {t.pied.droits}
        </p>
      </div>
    </footer>
  )
}
