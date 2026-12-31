'use client'

import { useMemo, useState, type ReactNode } from 'react'

type Element = { id: number; categorie: string; carte: ReactNode }
type Textes = {
  toutes: string
  filtre: string
  pagination: string
  precedente: string
  suivante: string
  page: string
  categories: Record<string, string>
}

const PAR_PAGE = 9

/** Grille de 9 par page. Le filtre par catégorie apparaît dès la deuxième catégorie. */
export function GrilleRealisations({ elements, textes }: { elements: Element[]; textes: Textes }) {
  const categories = useMemo(() => [...new Set(elements.map((e) => e.categorie))], [elements])
  const [categorie, setCategorie] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const filtres = categorie ? elements.filter((e) => e.categorie === categorie) : elements
  const pages = Math.max(1, Math.ceil(filtres.length / PAR_PAGE))
  const courante = Math.min(page, pages)
  const visibles = filtres.slice((courante - 1) * PAR_PAGE, courante * PAR_PAGE)

  const choisir = (c: string | null) => {
    setCategorie(c)
    setPage(1)
  }

  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label={textes.filtre} className="mb-10 flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? 'toutes'}
              type="button"
              aria-pressed={categorie === c}
              onClick={() => choisir(c)}
              className={`bouton min-h-11 ${categorie === c ? 'bouton-or' : 'bouton-ligne'}`}
            >
              {c ? (textes.categories[c] ?? c) : textes.toutes}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibles.map((e) => (
          <li key={e.id}>{e.carte}</li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label={textes.pagination} className="mt-12 flex items-center justify-center gap-4">
          <button type="button" className="bouton bouton-ligne" disabled={courante === 1} onClick={() => setPage(courante - 1)}>
            ← <span className="sr-only">{textes.precedente}</span>
          </button>
          <p aria-live="polite" className="text-sm">
            {textes.page} {courante} / {pages}
          </p>
          <button type="button" className="bouton bouton-ligne" disabled={courante === pages} onClick={() => setPage(courante + 1)}>
            <span className="sr-only">{textes.suivante}</span> →
          </button>
        </nav>
      )}
    </>
  )
}
