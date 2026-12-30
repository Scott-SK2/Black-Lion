import type { Payload } from 'payload'

import { isLocale } from '@/i18n/config'

import {
  creerReference,
  empreinteIp,
  LIMITE_PAR_HEURE,
  verifierJeton,
} from './antispam'
import {
  erreursParChamp,
  schemaContact,
  schemaDevis,
  type DonneesContact,
  type DonneesDevis,
  type Origine,
  type ReponseFormulaire,
} from './schemas'

type Resultat = { statut: number; corps: ReponseFormulaire; demandeId?: number | string }

const echec = (statut: number, corps: Extract<ReponseFormulaire, { ok: false }>): Resultat => ({
  statut,
  corps,
})

async function parCle(payload: Payload, cle: string) {
  const { docs } = await payload.find({
    collection: 'demandes',
    where: { cleIdempotence: { equals: cle } },
    limit: 1,
    depth: 0,
  })
  return docs[0]
}

/**
 * Traitement commun aux deux formulaires :
 * validation serveur → anti-spam → enregistrement idempotent → mise en file des e-mails.
 * L'enregistrement précède toujours l'envoi : une panne d'e-mail ne perd aucune demande.
 */
export async function traiterFormulaire(
  payload: Payload,
  origine: Origine,
  saisie: unknown,
  ip: string,
  maintenant = Date.now(),
): Promise<Resultat> {
  // 1. Même schéma que dans le navigateur.
  const analyse = (origine === 'devis' ? schemaDevis : schemaContact).safeParse(saisie)
  if (!analyse.success) {
    return echec(400, { ok: false, code: 'validation', erreurs: erreursParChamp(analyse.error) })
  }
  const donnees = analyse.data
  if (!isLocale(donnees.langue)) return echec(400, { ok: false, code: 'validation' })

  // 2. Champ piège : on répond comme si tout allait bien, sans rien enregistrer.
  if (donnees.siteWeb) return { statut: 200, corps: { ok: true, reference: creerReference() } }

  const jeton = verifierJeton(donnees.jeton, maintenant)
  if (jeton === 'trop_rapide') return echec(400, { ok: false, code: 'trop_rapide' })
  if (jeton === 'invalide') return echec(400, { ok: false, code: 'validation', erreurs: { formulaire: 'technique' } })

  // 3. Idempotence : le même envoi rejoué renvoie la même référence.
  const existante = await parCle(payload, donnees.cleIdempotence)
  if (existante) return { statut: 200, corps: { ok: true, reference: existante.reference } }

  const empreinte = empreinteIp(ip)
  const { totalDocs } = await payload.count({
    collection: 'envois',
    where: {
      and: [
        { empreinte: { equals: empreinte } },
        { date: { greater_than: new Date(maintenant - 60 * 60 * 1000).toISOString() } },
      ],
    },
  })
  if (totalDocs >= LIMITE_PAR_HEURE) return echec(429, { ok: false, code: 'limite' })

  // Le type de prestation doit être une expertise publiée, ou « autre ».
  let expertiseId: number | string | undefined
  let typePrestation: string | undefined
  if (origine === 'devis') {
    const devis = donnees as DonneesDevis
    if (devis.typePrestation === 'autre') {
      typePrestation = 'Autre'
    } else {
      const { docs } = await payload.find({
        collection: 'expertises',
        where: { and: [{ statut: { equals: 'publie' } }, { slug: { equals: devis.typePrestation } }] },
        locale: devis.langue,
        limit: 1,
        depth: 0,
      })
      const expertise = docs[0]
      if (!expertise) {
        return echec(400, { ok: false, code: 'validation', erreurs: { typePrestation: 'requis' } })
      }
      expertiseId = expertise.id
      const fr = await payload.findByID({ collection: 'expertises', id: expertise.id, locale: 'fr', depth: 0 })
      typePrestation = fr.titre || expertise.titre || devis.typePrestation
    }
  }

  // 4. Enregistrement. La contrainte d'unicité couvre deux envois simultanés.
  let demande
  for (let essai = 0; essai < 5 && !demande; essai++) {
    try {
      const devis = donnees as DonneesDevis
      const contact = donnees as DonneesContact
      demande = await payload.create({
        collection: 'demandes',
        data: {
          reference: creerReference(),
          origine,
          cleIdempotence: donnees.cleIdempotence,
          nom: donnees.nom,
          email: donnees.email,
          langue: donnees.langue,
          statut: 'nouvelle',
          ...(origine === 'devis'
            ? {
                typePrestation,
                expertise: expertiseId as number | undefined,
                organisation: devis.organisation,
                telephone: devis.telephone,
                ville: devis.ville,
                pays: devis.pays,
                periode: devis.periode,
                taille: devis.taille,
                message: devis.description,
              }
            : { objet: contact.objet, message: contact.message }),
        },
      })
    } catch (erreur) {
      const doublon = await parCle(payload, donnees.cleIdempotence)
      if (doublon) return { statut: 200, corps: { ok: true, reference: doublon.reference } }
      // Collision de référence (rarissime) : on retente avec une autre.
      if (essai === 4) {
        payload.logger.error({ msg: 'Formulaire : enregistrement impossible', erreur: (erreur as Error).message })
        return echec(500, { ok: false, code: 'serveur' })
      }
    }
  }
  if (!demande) return echec(500, { ok: false, code: 'serveur' })

  await payload.create({
    collection: 'envois',
    data: { empreinte, date: new Date(maintenant).toISOString() },
  })

  // 5. Les e-mails partent dans une tâche de fond, après l'enregistrement.
  try {
    await payload.jobs.queue({ task: 'envoyerEmailsDemande', input: { demandeId: String(demande.id) } })
  } catch (erreur) {
    payload.logger.error({ msg: 'Formulaire : mise en file des e-mails impossible', erreur: (erreur as Error).message })
  }

  return { statut: 201, corps: { ok: true, reference: demande.reference }, demandeId: demande.id }
}
