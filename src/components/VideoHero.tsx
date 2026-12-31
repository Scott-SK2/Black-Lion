'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Vidéo du hero : chargée après l'image fixe, jamais si l'utilisateur réduit les animations.
 * Sur mobile, seule la version allégée est chargée ; sans elle, l'image fixe reste.
 * Muette, avec bouton pause.
 */
export function VideoHero({
  sources,
  mobile,
  textes,
}: {
  sources: { url: string; type: string }[]
  mobile?: { url: string; type: string }
  textes: { pause: string; lecture: string }
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [choix, setChoix] = useState<{ url: string; type: string }[]>([])
  const [enPause, setEnPause] = useState(false)

  useEffect(() => {
    const large = window.matchMedia('(min-width: 768px)').matches
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const retenues = large ? sources : mobile ? [mobile] : []
    if (reduit || retenues.length === 0) return
    const lancer = () => setChoix(retenues)
    if (document.readyState === 'complete') lancer()
    else window.addEventListener('load', lancer, { once: true })
    return () => window.removeEventListener('load', lancer)
  }, [sources, mobile])

  if (choix.length === 0) return null
  return (
    <>
      <video
        ref={video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        className="apparition absolute inset-0 -z-20 h-full w-full object-cover object-right"
      >
        {choix.map((s) => (
          <source key={s.url} src={s.url} type={s.type} />
        ))}
      </video>
      <button
        type="button"
        className="bouton bouton-ligne absolute right-3 top-3 z-10 bg-noir/60 md:bottom-5 md:right-5 md:top-auto"
        onClick={() => {
          const v = video.current
          if (!v) return
          if (v.paused) void v.play()
          else v.pause()
          setEnPause(v.paused)
        }}
      >
        {enPause ? textes.lecture : textes.pause}
      </button>
    </>
  )
}
