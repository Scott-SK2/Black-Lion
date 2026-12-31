import type { ServerProps } from 'payload'

import Link from 'next/link'

const estAdmin = (user: ServerProps['user']) => (user as { role?: string } | null)?.role === 'admin'

/** Lien de menu vers l'écran « Données personnelles », visible de l'administrateur seulement. */
export default function LienDonnees({ user }: ServerProps) {
  if (!estAdmin(user)) return null
  return (
    <Link href="/admin/donnees-personnelles" className="nav__link" style={{ marginTop: '0.5rem' }}>
      <span className="nav__link-label">Données personnelles</span>
    </Link>
  )
}

/** Raccourci sur le tableau de bord : le menu latéral est replié par défaut. */
export function RaccourciDonnees({ user }: ServerProps) {
  if (!estAdmin(user)) return null
  return (
    <p style={{ marginTop: '2rem' }}>
      Droits des personnes (accès, effacement) :{' '}
      <Link href="/admin/donnees-personnelles">ouvrir l’écran « Données personnelles »</Link>
    </p>
  )
}
