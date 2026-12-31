import { mkdtempSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Payload } from 'payload'
import sharp from 'sharp'
import { beforeAll, describe, expect, it } from 'vitest'

import { aRole } from '@/cms/access'
import { celluleCsv } from '@/cms/collections/Demandes'
import { COOKIE_2FA, creerJeton2FA, verifierJeton2FA } from '@/lib/deux-facteurs'
import { traiterFormulaire } from '@/lib/formulaires/traiter'

import { creerComptes, demarrer, devisValide, vider } from './aide'

let payload: Payload
let comptes: Awaited<ReturnType<typeof creerComptes>>
let demandeId: number

beforeAll(async () => {
  payload = await demarrer()
  await vider(payload)
  comptes = await creerComptes(payload)
  const r = await traiterFormulaire(payload, 'devis', devisValide(), '10.0.0.1')
  demandeId = r.demandeId as number
})

const en = (user: unknown) => ({ user, overrideAccess: false }) as { user: never; overrideAccess: false }

describe('droits sur les demandes (contrôlés côté serveur)', () => {
  it('R09 — refuse l’éditeur et le visiteur non connecté', async () => {
    await expect(payload.findByID({ collection: 'demandes', id: demandeId, ...en(comptes.editeur) })).rejects.toThrow()
    await expect(payload.findByID({ collection: 'demandes', id: demandeId, ...en(null) })).rejects.toThrow()
    await expect(payload.find({ collection: 'demandes', ...en(comptes.editeur) })).rejects.toThrow()
  })

  it('personne ne crée de demande par l’API, pas même un administrateur', async () => {
    await expect(
      payload.create({
        collection: 'demandes',
        data: { reference: 'BLP-AAAAAA', origine: 'contact', nom: 'x', email: 'x@example.com', message: 'x', statut: 'nouvelle' },
        ...en(comptes.admin),
      }),
    ).rejects.toThrow()
  })

  it('le commercial lit et traite, sans modifier la saisie du visiteur ni supprimer', async () => {
    const lue = await payload.findByID({ collection: 'demandes', id: demandeId, ...en(comptes.commercial) })
    expect(lue.nom).toBe('Camille Dupont')
    const maj = await payload.update({
      collection: 'demandes',
      id: demandeId,
      data: { statut: 'en_cours', noteInterne: 'Rappel prévu', email: 'pirate@example.com' },
      ...en(comptes.commercial),
    })
    expect(maj).toMatchObject({ statut: 'en_cours', noteInterne: 'Rappel prévu', email: 'camille@example.com' })
    await expect(payload.delete({ collection: 'demandes', id: demandeId, ...en(comptes.commercial) })).rejects.toThrow()
  })

  it('le commercial ne touche pas aux contenus, l’éditeur ne touche pas aux comptes', async () => {
    await expect(
      payload.create({ collection: 'faq', locale: 'fr', data: { question: 'Q ?', theme: 'devis', statut: 'brouillon' }, ...en(comptes.commercial) }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'users',
        data: { nom: 'x', email: 'x@example.com', password: 'Mot-de-passe-de-test-1', role: 'admin' },
        ...en(comptes.editeur),
      }),
    ).rejects.toThrow()
    // Un éditeur ne peut pas se promouvoir lui-même.
    const moi = await payload.update({ collection: 'users', id: comptes.editeur.id, data: { role: 'admin' }, ...en(comptes.editeur) })
    expect(moi.role).toBe('editeur')
    await expect(payload.findGlobal({ slug: 'reglages', ...en(comptes.editeur) })).rejects.toThrow()
  })

  it('le journal trace les actions et n’est lisible que par l’administrateur', async () => {
    const journal = await payload.find({ collection: 'journal', limit: 100, ...en(comptes.admin) })
    expect(journal.docs.some((j) => j.objet === `demandes#${demandeId}` && j.action === 'modification')).toBe(true)
    await expect(payload.find({ collection: 'journal', ...en(comptes.commercial) })).rejects.toThrow()
  })

  it('R18 — l’administrateur supprime une demande', async () => {
    await payload.delete({ collection: 'demandes', id: demandeId, ...en(comptes.admin) })
    expect((await payload.count({ collection: 'demandes' })).totalDocs).toBe(0)
  })
})

describe('règles de publication', () => {
  it('l’éditeur crée et modifie, mais ne publie que si l’administrateur l’active', async () => {
    const faq = await payload.create({
      collection: 'faq',
      locale: 'fr',
      data: { question: 'Comment demander un devis ?', reponse: 'En ligne.', theme: 'devis', statut: 'relecture' },
      ...en(comptes.editeur),
    })
    await expect(
      payload.update({ collection: 'faq', id: faq.id, data: { statut: 'publie' }, ...en(comptes.editeur) }),
    ).rejects.toThrow()

    await payload.update({ collection: 'faq', id: faq.id, data: { statut: 'publie' }, ...en(comptes.admin) })
    // Publié : l'éditeur ne peut ni le modifier ni le dépublier.
    await expect(
      payload.update({ collection: 'faq', id: faq.id, data: { statut: 'brouillon' }, ...en(comptes.editeur) }),
    ).rejects.toThrow()

    await payload.updateGlobal({ slug: 'reglages', data: { editeursPeuventPublier: true } })
    const depublie = await payload.update({ collection: 'faq', id: faq.id, data: { statut: 'archive' }, ...en(comptes.editeur) })
    expect(depublie.statut).toBe('archive')
    await payload.updateGlobal({ slug: 'reglages', data: { editeursPeuventPublier: false } })
  })

  it('R10 — un témoignage ne se publie pas sans accord écrit joint', async () => {
    const temoignage = await payload.create({
      collection: 'temoignages',
      locale: 'fr',
      data: { nomPublic: 'Salle X', texte: 'Une équipe sérieuse.', statut: 'brouillon' },
    })
    await expect(
      payload.update({ collection: 'temoignages', id: temoignage.id, data: { statut: 'publie' }, ...en(comptes.admin) }),
    ).rejects.toThrow(/accord écrit/)
  })

  it('une réalisation qui nomme un client exige l’accord et sa date', async () => {
    await expect(
      payload.create({
        collection: 'realisations',
        locale: 'fr',
        data: { titre: 'Festival', categorie: 'concerts', contexte: 'c', apport: 'a', client: 'Client SA', statut: 'publie' },
      }),
    ).rejects.toThrow(/accord écrit/)
    const sansClient = await payload.create({
      collection: 'realisations',
      locale: 'fr',
      data: { titre: 'Festival', categorie: 'concerts', contexte: 'c', apport: 'a', statut: 'publie' },
    })
    expect(sansClient).toMatchObject({ statut: 'publie', slug: 'festival' })
  })

  it('un média sans texte alternatif ou aux droits expirés bloque la publication ; les métadonnées sont retirées', async () => {
    const fichier = path.join(mkdtempSync(path.join(os.tmpdir(), 'blp-')), 'test-source.jpg')
    await sharp({ create: { width: 64, height: 48, channels: 3, background: '#b69761' } })
      .withExif({ IFD0: { Copyright: 'secret', ImageDescription: 'lieu sensible' } })
      .jpeg()
      .toFile(fichier)

    const media = await payload.create({ collection: 'media', data: {}, filePath: fichier })
    expect(media.mimeType).toBe('image/webp')
    const meta = await sharp(path.resolve('media', media.filename!)).metadata()
    expect(meta.exif).toBeUndefined()

    const donnees = { titre: 'Expo', slug: 'expo', resume: 'r', image: media.id, statut: 'publie' as const }
    await expect(payload.create({ collection: 'expertises', locale: 'fr', data: donnees })).rejects.toThrow(/texte alternatif/)

    await payload.update({ collection: 'media', id: media.id, locale: 'fr', data: { alt: 'Scène vide', droitsFin: '2020-01-01' } })
    await expect(payload.create({ collection: 'expertises', locale: 'fr', data: donnees })).rejects.toThrow(/droits/)

    await payload.update({ collection: 'media', id: media.id, data: { droitsFin: null } })
    expect((await payload.create({ collection: 'expertises', locale: 'fr', data: donnees })).statut).toBe('publie')
  })
})

describe('verrou de conformité', () => {
  it('R15 — « site public » refuse de s’activer sans numéro BCE ni mention d’autorisation', async () => {
    await expect(payload.updateGlobal({ slug: 'reglages', locale: 'fr', data: { sitePublic: true } })).rejects.toThrow()
    await expect(
      payload.updateGlobal({ slug: 'reglages', locale: 'fr', data: { sitePublic: true, identite: { numeroBCE: '0123.456.789' } } }),
    ).rejects.toThrow()
    expect((await payload.findGlobal({ slug: 'reglages' })).sitePublic).toBe(false)

    const ouvert = await payload.updateGlobal({
      slug: 'reglages',
      locale: 'fr',
      data: { sitePublic: true, identite: { numeroBCE: '0123.456.789', mentionAutorisation: 'Entreprise autorisée…' } },
    })
    expect(ouvert.sitePublic).toBe(true)
  })
})

describe('double authentification', () => {
  it('une session HTTP sans preuve valide n’a aucun droit', () => {
    const user = { id: 7, role: 'admin' as const }
    const requete = (cookie?: string) =>
      ({ user, headers: new Headers(cookie ? { cookie } : {}) }) as never
    expect(aRole(requete('payload-token=abc'), 'admin')).toBe(false)
    expect(aRole(requete(`payload-token=abc; ${COOKIE_2FA}=${creerJeton2FA(8)}`), 'admin')).toBe(false)
    expect(aRole(requete(`payload-token=abc; ${COOKIE_2FA}=${creerJeton2FA(7)}`), 'admin')).toBe(true)
  })

  it('la preuve expire et ne se falsifie pas', () => {
    const jeton = creerJeton2FA(7)
    expect(verifierJeton2FA(jeton, 7)).toBe(true)
    expect(verifierJeton2FA(jeton, 7, Date.now() + 13 * 60 * 60 * 1000)).toBe(false)
    expect(verifierJeton2FA(jeton.replace(/^7\./, '9.'), 9)).toBe(false)
  })
})

describe('export CSV', () => {
  it('neutralise les formules de tableur', () => {
    expect(celluleCsv('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`)
    expect(celluleCsv('Dupont')).toBe('"Dupont"')
  })
})
