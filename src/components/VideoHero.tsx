'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Vidéo du hero : chargée après l'image fixe, jamais sur mobile,
 * jamais si l'utilisateur réduit les animations. Muette, avec bouton pause.
 */
export function VideoHero({
  sources,
  textes,
}: {
  sources: { url: string; type: string }[]
  textes: { pause: string; lecture: string }
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)
  const [enPause, setEnPause] = useState(false)

  useEffect(() => {
    const large = window.matchMedia('(min-width: 768px)').matches
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!large || reduit) return
    const lancer = () => setActive(true)
    if (document.readyState === 'complete') lancer()
    else window.addEventListener('load', lancer, { once: true })
    return () => window.removeEventListener('load', lancer)
  }, [])

  if (!active) return null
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
        {sources.map((s) => (
          <source key={s.url} src={s.url} type={s.type} />
        ))}
      </video>
      <button
        type="button"
        className="bouton bouton-ligne absolute bottom-5 right-5 z-10 bg-noir/60"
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
