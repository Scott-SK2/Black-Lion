import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

/** Anti-spam sans CAPTCHA : champ piège, délai minimal signé, limite par IP. */
export const DELAI_MIN_MS = 3_000
export const DELAI_MAX_MS = 6 * 60 * 60 * 1000
export const LIMITE_PAR_HEURE = 5

function secret(): string {
  return process.env.PAYLOAD_SECRET || 'dev'
}

function signer(horodatage: number): string {
  return createHmac('sha256', secret()).update(`formulaire:${horodatage}`).digest('base64url')
}

/** Jeton remis à l'affichage du formulaire : il prouve l'heure d'ouverture. */
export function creerJeton(maintenant = Date.now()): string {
  return `${maintenant}.${signer(maintenant)}`
}

export function verifierJeton(jeton: string, maintenant = Date.now()): 'ok' | 'trop_rapide' | 'invalide' {
  const [brut, signature] = jeton.split('.')
  const horodatage = Number(brut)
  if (!Number.isFinite(horodatage) || !signature) return 'invalide'
  const attendu = Buffer.from(signer(horodatage))
  const recu = Buffer.from(signature)
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) return 'invalide'
  const age = maintenant - horodatage
  if (age < DELAI_MIN_MS) return 'trop_rapide'
  if (age > DELAI_MAX_MS) return 'invalide'
  return 'ok'
}

/** Empreinte de l'IP : on ne conserve jamais l'adresse elle-même. */
export function empreinteIp(ip: string): string {
  return createHmac('sha256', secret()).update(`ip:${ip}`).digest('base64url')
}

export function ipDepuisEntetes(headers: Headers): string {
  const transmis = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return transmis || headers.get('x-real-ip') || 'inconnue'
}

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

/** Référence non prédictible, sans caractères ambigus : BLP-7F3K9Q. */
export function creerReference(): string {
  let code = ''
  for (let i = 0; i < 6; i++) code += ALPHABET[randomInt(ALPHABET.length)]
  return `BLP-${code}`
}
