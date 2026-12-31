'use server'

import config from '@payload-config'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { COOKIE_2FA, creerJeton2FA, DUREE_2FA_S } from '@/lib/deux-facteurs'
import { totp } from '@/lib/totp'

/** Vérifie le code à 6 chiffres, active la double authentification au premier passage, pose la preuve. */
export async function verifierCode(_etat: { erreur?: string }, formulaire: FormData): Promise<{ erreur?: string }> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin/login')

  const complet = await payload.findByID({ collection: 'users', id: user.id, depth: 0, showHiddenFields: true })
  const secret = complet.totpSecret
  const code = String(formulaire.get('code') || '').replace(/\s/g, '')
  if (!secret || !/^\d{6}$/.test(code)) return { erreur: 'Saisissez le code à 6 chiffres de votre application.' }

  // Tolérance d'une période (30 s) avant et après.
  if (totp(secret, complet.email).validate({ token: code, window: 1 }) === null) {
    payload.logger.warn({ msg: 'Double authentification : code refusé', user: user.id })
    return { erreur: 'Code incorrect ou expiré. Réessayez avec le code affiché maintenant.' }
  }

  if (!complet.totpActif) {
    await payload.update({ collection: 'users', id: user.id, data: { totpActif: true }, overrideAccess: true })
  }
  ;(await cookies()).set(COOKIE_2FA, creerJeton2FA(user.id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DUREE_2FA_S,
  })
  redirect('/admin')
}
