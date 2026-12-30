import type { Payload } from 'payload'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { demandesDe, effacerPersonne } from '@/cms/collections/Demandes'
import { envoyerEmailsDemande, NOUVELLES_TENTATIVES } from '@/cms/jobs/emails'
import { purger } from '@/cms/jobs/purge'
import { creerJeton } from '@/lib/formulaires/antispam'
import { traiterFormulaire } from '@/lib/formulaires/traiter'

import { demarrer, devisValide, vider } from './aide'

let payload: Payload
const compter = async () => (await payload.count({ collection: 'demandes' })).totalDocs

beforeAll(async () => {
  payload = await demarrer()
})
beforeEach(async () => {
  await vider(payload)
  vi.restoreAllMocks()
})

describe('formulaire de devis', () => {
  it('enregistre une demande valide avec une référence non prédictible', async () => {
    const r = await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.1')
    expect(r.statut).toBe(201)
    expect(r.corps.ok && r.corps.reference).toMatch(/^BLP-[2-9A-HJ-NP-Z]{6}$/)
    const { docs } = await payload.find({ collection: 'demandes' })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({
      origine: 'devis',
      email: 'camille@example.com',
      telephone: '+32470123456', // E.164
      statut: 'nouvelle',
      langue: 'fr',
    })
  })

  it('R05 — refuse une saisie invalide côté serveur, avec des erreurs par champ', async () => {
    const r = await traiterFormulaire(
      payload,
      'devis',
      devisValide({ nom: 'A', email: 'pas-un-email', telephone: '12', description: 'trop court' }),
      '10.0.0.1',
    )
    expect(r.statut).toBe(400)
    expect(r.corps).toMatchObject({
      ok: false,
      code: 'validation',
      erreurs: { nom: 'nom', email: 'email', telephone: 'telephone', description: 'description' },
    })
    expect(await compter()).toBe(0)
  })

  it('refuse un type de prestation qui n’est pas une expertise publiée', async () => {
    await payload.create({
      collection: 'expertises',
      locale: 'fr',
      data: { titre: 'Brouillon', slug: 'brouillon', resume: 'x', statut: 'brouillon' },
    })
    const r = await traiterFormulaire(payload, 'devis', devisValide({ typePrestation: 'brouillon' }), '10.0.0.1')
    expect(r.statut).toBe(400)
    expect(await compter()).toBe(0)
  })

  it('R04 — rattache la demande à l’expertise publiée choisie', async () => {
    const expertise = await payload.create({
      collection: 'expertises',
      locale: 'fr',
      data: { titre: 'Concerts & festivals', slug: 'evenementiel', resume: 'x', statut: 'publie' },
    })
    const r = await traiterFormulaire(payload, 'devis', devisValide({ typePrestation: 'evenementiel' }), '10.0.0.1')
    expect(r.statut).toBe(201)
    const { docs } = await payload.find({ collection: 'demandes', depth: 0 })
    expect(docs[0]).toMatchObject({ expertise: expertise.id, typePrestation: 'Concerts & festivals' })
  })

  it('R06 — un double envoi ne crée qu’une demande et renvoie la même référence', async () => {
    const saisie = devisValide()
    const [a, b] = await Promise.all([
      traiterFormulaire(payload, 'devis', saisie, '10.0.0.1'),
      traiterFormulaire(payload, 'devis', saisie, '10.0.0.1'),
    ])
    const c = await traiterFormulaire(payload, 'devis', saisie, '10.0.0.1')
    expect(await compter()).toBe(1)
    const references = [a, b, c].map((r) => r.corps.ok && r.corps.reference)
    expect(new Set(references).size).toBe(1)
  })

  it('R08 — la sixième demande en une heure depuis la même IP est refusée', async () => {
    for (let i = 0; i < 5; i++) {
      expect((await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.9')).statut).toBe(201)
    }
    const sixieme = await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.9')
    expect(sixieme.statut).toBe(429)
    expect(sixieme.corps).toMatchObject({ ok: false, code: 'limite' })
    // Une autre adresse n'est pas touchée.
    expect((await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.10')).statut).toBe(201)
    expect(await compter()).toBe(6)
  })

  it('anti-spam — refuse un envoi en moins de 3 secondes et un jeton falsifié', async () => {
    const rapide = await traiterFormulaire(payload, 'devis', devisValide({ jeton: creerJeton() }), '10.0.0.1')
    expect(rapide.corps).toMatchObject({ ok: false, code: 'trop_rapide' })
    const faux = await traiterFormulaire(payload, 'devis', devisValide({ jeton: `${Date.now() - 10_000}.faux` }), '10.0.0.1')
    expect(faux.statut).toBe(400)
    expect(await compter()).toBe(0)
  })

  it('anti-spam — le champ piège rempli n’enregistre rien', async () => {
    const r = await traiterFormulaire(payload, 'devis', devisValide({ siteWeb: 'https://spam.example' }), '10.0.0.1')
    expect(r.corps.ok).toBe(true)
    expect(await compter()).toBe(0)
  })
})

describe('formulaire de contact', () => {
  it('enregistre un message valide et refuse un message incomplet', async () => {
    const base = devisValide()
    const valide = { nom: 'Sam', email: 'sam@example.com', objet: 'Partenariat', message: 'Bonjour, une question générale.', langue: 'nl', cleIdempotence: base.cleIdempotence, jeton: base.jeton }
    expect((await traiterFormulaire(payload, 'contact', valide, '10.0.0.2')).statut).toBe(201)
    const refus = await traiterFormulaire(payload, 'contact', { ...valide, cleIdempotence: devisValide().cleIdempotence, objet: '' }, '10.0.0.2')
    expect(refus.corps).toMatchObject({ ok: false, erreurs: { objet: 'objet' } })
    const { docs } = await payload.find({ collection: 'demandes' })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({ origine: 'contact', objet: 'Partenariat', langue: 'nl' })
  })
})

describe('e-mails', () => {
  it('la notification interne ne contient ni la description ni le téléphone ; l’accusé est dans la langue du visiteur', async () => {
    const envoi = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)
    const r = await traiterFormulaire(payload, 'devis', devisValide({ langue: 'en' }), '10.0.0.1')
    await envoyerEmailsDemande(payload, r.demandeId!)
    expect(envoi).toHaveBeenCalledTimes(2)
    const [notification, accuse] = envoi.mock.calls.map((c) => c[0] as { to: unknown; subject: string; text: string })
    const reference = r.corps.ok ? r.corps.reference : ''
    expect(notification.to).toEqual(['equipe@example.com'])
    expect(notification.text).toContain(reference)
    expect(notification.text).toContain('/admin/collections/demandes/')
    expect(notification.text).not.toContain('800 personnes')
    expect(notification.text).not.toContain('+32470123456')
    expect(accuse.to).toBe('camille@example.com')
    expect(accuse.subject).toContain('We have received your request')
    const demande = await payload.findByID({ collection: 'demandes', id: r.demandeId! })
    expect(demande).toMatchObject({ emailNotification: 'envoye', emailAccuse: 'envoye', emailTentatives: 1 })
  })

  it('R07 — service d’e-mail coupé : demande conservée, tentatives visibles, alerte après trois nouvelles tentatives', async () => {
    const r = await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.1')
    expect(r.statut).toBe(201)
    vi.spyOn(payload, 'sendEmail').mockRejectedValue(new Error('SMTP indisponible'))
    const alerte = vi.spyOn(payload.logger, 'error').mockImplementation(() => undefined)

    for (let i = 1; i <= NOUVELLES_TENTATIVES; i++) {
      await expect(envoyerEmailsDemande(payload, r.demandeId!)).rejects.toThrow()
      const d = await payload.findByID({ collection: 'demandes', id: r.demandeId! })
      expect(d).toMatchObject({ emailTentatives: i, emailNotification: 'en_attente' })
    }
    expect(alerte).not.toHaveBeenCalled()

    await expect(envoyerEmailsDemande(payload, r.demandeId!)).rejects.toThrow()
    const finale = await payload.findByID({ collection: 'demandes', id: r.demandeId! })
    expect(finale).toMatchObject({ emailTentatives: 4, emailNotification: 'echec', emailAccuse: 'echec' })
    expect(finale.emailErreur).toContain('SMTP indisponible')
    expect(alerte).toHaveBeenCalledWith(expect.objectContaining({ msg: expect.stringContaining('ALERTE') }))
    expect(await compter()).toBe(1)
  })
})

describe('conservation des données', () => {
  it('supprime automatiquement les demandes au-delà de la durée réglée', async () => {
    await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.1')
    expect(await purger(payload)).toBe(0)
    const dansTreizeMois = new Date()
    dansTreizeMois.setMonth(dansTreizeMois.getMonth() + 13)
    expect(await purger(payload, dansTreizeMois)).toBe(1)
    expect(await compter()).toBe(0)
  })
})

describe('droits des personnes', () => {
  it('R18 — retrouve puis efface toutes les demandes d’une personne, sans toucher aux autres', async () => {
    await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.1')
    await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.2')
    await traiterFormulaire(payload, 'devis', devisValide({ email: 'autre@example.com' }), '10.0.0.3')

    expect(await demandesDe(payload, ' CAMILLE@example.com ')).toHaveLength(2)
    expect(await effacerPersonne(payload, 'Camille@Example.com')).toBe(2)
    expect(await demandesDe(payload, 'camille@example.com')).toHaveLength(0)
    expect(await demandesDe(payload, 'autre@example.com')).toHaveLength(1)

    // Le journal ne contient jamais l'adresse e-mail.
    const journal = await payload.find({ collection: 'journal', limit: 200 })
    expect(JSON.stringify(journal.docs)).not.toContain('camille@example.com')
  })
})
