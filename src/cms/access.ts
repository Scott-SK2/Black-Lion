import type { Access, FieldAccess, PayloadRequest } from 'payload'

import { deuxFacteursValides } from '@/lib/deux-facteurs'

export type Role = 'admin' | 'editeur' | 'commercial'

type UserLike = { id: number | string; role?: Role | null } | null | undefined

/**
 * Renvoie l'utilisateur seulement si sa session a passé la double
 * authentification. Les appels internes (sans en-têtes HTTP) ne sont pas
 * concernés : ils n'ont pas de session navigateur.
 */
export function utilisateurVerifie(req: PayloadRequest): UserLike {
  const user = req.user as UserLike
  if (!user) return null
  if (!deuxFacteursValides(req.headers, user.id)) return null
  return user
}

export function aRole(req: PayloadRequest, ...roles: Role[]): boolean {
  const user = utilisateurVerifie(req)
  return Boolean(user?.role && roles.includes(user.role))
}

export const estAdmin: Access = ({ req }) => aRole(req, 'admin')
export const estAdminChamp: FieldAccess = ({ req }) => aRole(req, 'admin')
export const adminOuEditeur: Access = ({ req }) => aRole(req, 'admin', 'editeur')
export const adminOuCommercial: Access = ({ req }) => aRole(req, 'admin', 'commercial')
export const connecte: Access = ({ req }) => Boolean(utilisateurVerifie(req))
export const personne: Access = () => false

/**
 * Lecture des contenus : le back-office voit tout, le public ne reçoit par
 * l'API que ce qui est publié. Le site lui-même passe par l'API interne.
 */
export const lecturePublieOuEquipe: Access = ({ req }) => {
  if (aRole(req, 'admin', 'editeur')) return true
  return { statut: { equals: 'publie' } }
}
