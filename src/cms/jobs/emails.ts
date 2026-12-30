import type { Payload, TaskConfig } from 'payload'

import { DEFAULT_LOCALE, isLocale, siteUrl, type Locale } from '@/i18n/config'

export const NOUVELLES_TENTATIVES = 3

const TEXTES: Record<Locale, { objet: (ref: string) => string; corps: (nom: string, ref: string) => string[] }> = {
  fr: {
    objet: (ref) => `Votre demande ${ref} est bien reçue`,
    corps: (nom, ref) => [
      `Bonjour ${nom},`,
      `Nous avons bien reçu votre demande. Sa référence est ${ref}.`,
      'Notre équipe revient vers vous dans les meilleurs délais.',
      'Black Lion Prod',
    ],
  },
  en: {
    objet: (ref) => `We have received your request ${ref}`,
    corps: (nom, ref) => [
      `Hello ${nom},`,
      `We have received your request. Its reference is ${ref}.`,
      'Our team will get back to you as soon as possible.',
      'Black Lion Prod',
    ],
  },
  nl: {
    objet: (ref) => `Uw aanvraag ${ref} is goed ontvangen`,
    corps: (nom, ref) => [
      `Beste ${nom},`,
      `We hebben uw aanvraag goed ontvangen. De referentie is ${ref}.`,
      'Ons team neemt zo snel mogelijk contact met u op.',
      'Black Lion Prod',
    ],
  },
}

function html(lignes: string[], pied: string): string {
  const echapper = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#09090B">${lignes
    .map((l) => `<p>${echapper(l)}</p>`)
    .join('')}<hr style="border:none;border-top:1px solid #ddd"><p style="font-size:12px;color:#555">${echapper(pied)}</p></div>`
}

/**
 * Envoie la notification interne et l'accusé de réception d'une demande.
 * Chaque e-mail déjà parti n'est pas renvoyé. Lève une erreur si l'un des deux échoue.
 */
export async function envoyerEmailsDemande(payload: Payload, demandeId: number | string) {
  const demande = await payload.findByID({ collection: 'demandes', id: demandeId, depth: 0 })
  const langue: Locale = isLocale(demande.langue) ? demande.langue : DEFAULT_LOCALE
  const reglages = await payload.findGlobal({ slug: 'reglages', locale: langue, fallbackLocale: 'fr' })
  const identite = reglages.identite ?? {}
  // Art. 43 : la mention d'autorisation figure sur les e-mails automatiques.
  const pied = [identite.denomination, identite.numeroBCE && `BCE ${identite.numeroBCE}`, identite.mentionAutorisation]
    .filter(Boolean)
    .join(' · ')

  const etat = {
    emailNotification: demande.emailNotification ?? 'en_attente',
    emailAccuse: demande.emailAccuse ?? 'en_attente',
  }
  const tentative = (demande.emailTentatives ?? 0) + 1
  let erreur: string | null = null

  if (etat.emailNotification !== 'envoye') {
    const destinataires = (reglages.destinataires ?? []).map((d) => d.email).filter(Boolean)
    try {
      if (!destinataires.length) throw new Error('Aucun destinataire des notifications dans les réglages')
      // Ni description ni téléphone : la demande se lit dans le back-office.
      const lignes = [
        `Nouvelle demande ${demande.reference}`,
        `Type : ${demande.origine === 'devis' ? `devis — ${demande.typePrestation ?? 'Autre'}` : 'contact'}`,
        `Ouvrir dans le back-office : ${siteUrl()}/admin/collections/demandes/${demande.id}`,
      ]
      await payload.sendEmail({
        to: destinataires,
        subject: `Nouvelle demande ${demande.reference}`,
        text: `${lignes.join('\n')}\n\n${pied}`,
        html: html(lignes, pied),
      })
      etat.emailNotification = 'envoye'
    } catch (e) {
      erreur = `Notification : ${(e as Error).message}`
    }
  }

  if (etat.emailAccuse !== 'envoye') {
    try {
      const textes = TEXTES[langue]
      const lignes = textes.corps(demande.nom, demande.reference)
      await payload.sendEmail({
        to: demande.email,
        subject: textes.objet(demande.reference),
        text: `${lignes.join('\n\n')}\n\n${pied}`,
        html: html(lignes, pied),
      })
      etat.emailAccuse = 'envoye'
    } catch (e) {
      erreur = erreur ?? `Accusé de réception : ${(e as Error).message}`
    }
  }

  const epuise = Boolean(erreur) && tentative > NOUVELLES_TENTATIVES
  await payload.update({
    collection: 'demandes',
    id: demande.id,
    data: {
      emailNotification: epuise && etat.emailNotification !== 'envoye' ? 'echec' : etat.emailNotification,
      emailAccuse: epuise && etat.emailAccuse !== 'envoye' ? 'echec' : etat.emailAccuse,
      emailTentatives: tentative,
      emailErreur: erreur ? erreur.slice(0, 200) : null,
    },
    context: { silencieux: true },
  })

  if (epuise) {
    // Alerte : journal d'erreurs (surveillance) et e-mail à l'administrateur si possible.
    payload.logger.error({ msg: 'ALERTE e-mail : envoi impossible après nouvelles tentatives', reference: demande.reference })
    if (reglages.alerteAdmin) {
      await payload
        .sendEmail({
          to: reglages.alerteAdmin,
          subject: `Alerte : e-mails non envoyés pour ${demande.reference}`,
          text: `Les e-mails de la demande ${demande.reference} n’ont pas pu être envoyés après ${NOUVELLES_TENTATIVES} nouvelles tentatives. La demande est enregistrée : ${siteUrl()}/admin/collections/demandes/${demande.id}`,
        })
        .catch(() => undefined)
    }
  }

  if (erreur) throw new Error(erreur)
}

export const tacheEmails: TaskConfig<{ input: { demandeId: string }; output: object }> = {
  slug: 'envoyerEmailsDemande',
  label: 'E-mails d’une demande',
  inputSchema: [{ name: 'demandeId', type: 'text', required: true }],
  retries: { attempts: NOUVELLES_TENTATIVES, backoff: { type: 'fixed', delay: 60_000 } },
  handler: async ({ input, req }) => {
    await envoyerEmailsDemande(req.payload, input.demandeId)
    return { output: {} }
  },
}
