'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

type Img = { url: string; carteUrl: string; alt: string; width: number; height: number }
type Textes = { agrandir: string; fermer: string; precedent: string; suivant: string }

/** Grille d'images avec ouverture en plein écran (dialogue natif, navigable au clavier). */
export function Galerie({ images, textes }: { images: Img[]; textes: Textes }) {
  const dialogue = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)

  const aller = useCallback(
    (pas: number) => setIndex((i) => (i === null ? i : (i + pas + images.length) % images.length)),
    [images.length],
  )

  useEffect(() => {
    const d = dialogue.current
    if (!d) return
    if (index !== null && !d.open) d.showModal()
    if (index === null && d.open) d.close()
  }, [index])

  const active = index === null ? null : images[index]

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {images.map((img, i) => (
          <li key={img.url} className={i % 5 === 0 ? 'col-span-2 row-span-2' : ''}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${textes.agrandir} : ${img.alt}`}
              className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-sm"
            >
              <Image
                src={img.carteUrl}
                alt=""
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogue}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') aller(1)
          if (e.key === 'ArrowLeft') aller(-1)
        }}
        onClick={(e) => e.target === dialogue.current && setIndex(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-noir/95 p-0 text-ivoire backdrop:bg-noir/80"
      >
        {active && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 p-4">
              <p className="text-sm text-ivoire/80" aria-live="polite">
                {index! + 1} / {images.length} — {active.alt}
              </p>
              <button type="button" autoFocus className="bouton bouton-ligne" onClick={() => setIndex(null)}>
                {textes.fermer}
              </button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image src={active.url} alt={active.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <div className="flex justify-center gap-3 p-4">
              <button type="button" className="bouton bouton-ligne" onClick={() => aller(-1)} aria-label={textes.precedent}>
                ←
              </button>
              <button type="button" className="bouton bouton-ligne" onClick={() => aller(1)} aria-label={textes.suivant}>
                →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
