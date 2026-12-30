import config from '@payload-config'
import { randomUUID } from 'node:crypto'
import { getPayload, type Payload } from 'payload'

import { creerJeton, DELAI_MIN_MS } from '@/lib/formulaires/antispam'
import type { User } from '@/payload-types'

let instance: Payload | null = null

export async function demarrer(): Promise<Payload> {
  instance ??= await getPayload({ config })
  return instance
}

const COLLECTIONS = [
  'demandes',
  'envois',
  'temoignages',
  'realisations',
  'expertises',
  'faq',
  'pages',
  'accords',
  'media',
  'journal',
  'payload-jobs',
  'users',
] as const

export async function vider(payload: Payload) {
  for (const collection of COLLECTIONS) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: { silencieux: true } })
  }
  await payload.updateGlobal({
    slug: 'reglages',
    locale: 'fr',
    data: {
      sitePublic: false,
      editeursPeuventPublier: false,
      identite: { numeroBCE: null, mentionAutorisation: null },
      destinataires: [{ email: 'equipe@example.com' }],
      alerteAdmin: 'admin@example.com',
      dureeConservationMois: 12,
    },
  })
}

export async function creerComptes(payload: Payload) {
  const creer = (role: User['role']) =>
    payload.create({
      collection: 'users',
      data: { nom: role, email: `${role}@example.com`, password: 'Mot-de-passe-de-test-1', role },
    })
  // Le premier compte créé est toujours administrateur.
  const admin = await creer('admin')
  const editeur = await creer('editeur')
  const commercial = await creer('commercial')
  return { admin, editeur, commercial }
}

/** Saisie valide d'un devis, ouverte il y a plus de 3 secondes. */
export function devisValide(surcharge: Record<string, unknown> = {}) {
  return {
    typePrestation: 'autre',
    nom: 'Camille Dupont',
    email: 'Camille@Example.com',
    telephone: '0470 12 34 56',
    description: 'Concert en salle au printemps, environ 800 personnes attendues.',
    langue: 'fr',
    cleIdempotence: randomUUID(),
    jeton: creerJeton(Date.now() - DELAI_MIN_MS - 1000),
    ...surcharge,
  }
}
