import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Preuve de double authentification : un cookie signé, lié à l'utilisateur,
 * posé après la vérification du code TOTP. Le contrôle est fait côté serveur
 * dans toutes les règles d'accès.
 */
export const COOKIE_2FA = 'blp_2fa'
export const DUREE_2FA_S = 12 * 60 * 60

function secret(): string {
  return process.env.PAYLOAD_SECRET || ''
}

/** La double authentification ne peut être coupée qu'hors production (tests, démo locale). */
export function deuxFacteursExiges(): boolean {
  if (process.env.NODE_ENV === 'production') return true
  return process.env.DISABLE_2FA !== 'true'
}

function signer(userId: string, expire: number): string {
  return createHmac('sha256', secret()).update(`2fa:${userId}:${expire}`).digest('base64url')
}

export function creerJeton2FA(userId: number | string, maintenant = Date.now()): string {
  const expire = Math.floor(maintenant / 1000) + DUREE_2FA_S
  return `${userId}.${expire}.${signer(String(userId), expire)}`
}

export function verifierJeton2FA(
  jeton: string | undefined | null,
  userId: number | string,
  maintenant = Date.now(),
): boolean {
  if (!jeton || !secret()) return false
  const [id, expire, signature] = jeton.split('.')
  if (!id || !expire || !signature) return false
  if (id !== String(userId)) return false
  const exp = Number(expire)
  if (!Number.isFinite(exp) || exp * 1000 < maintenant) return false
  const attendu = Buffer.from(signer(id, exp))
  const recu = Buffer.from(signature)
  return attendu.length === recu.length && timingSafeEqual(attendu, recu)
}

export function lireCookie(headers: Headers | undefined, nom: string): string | null {
  const brut = headers?.get?.('cookie')
  if (!brut) return null
  for (const morceau of brut.split(';')) {
    const [cle, ...reste] = morceau.trim().split('=')
    if (cle === nom) return decodeURIComponent(reste.join('='))
  }
  return null
}

/**
 * Vrai si la requête n'est pas une session HTTP (appel interne), si la double
 * authentification est coupée hors production, ou si le cookie est valide.
 */
export function deuxFacteursValides(headers: Headers | undefined, userId: number | string): boolean {
  if (!deuxFacteursExiges()) return true
  const session = Boolean(headers?.get?.('cookie') || headers?.get?.('authorization'))
  if (!session) return true
  return verifierJeton2FA(lireCookie(headers, COOKIE_2FA), userId)
}
