import type { Payload, TaskConfig } from 'payload'

/** Supprime les demandes au-delà de la durée de conservation, et les compteurs anti-abus anciens. */
export async function purger(payload: Payload, maintenant = new Date()) {
  const reglages = await payload.findGlobal({ slug: 'reglages' })
  const mois = reglages.dureeConservationMois ?? 12
  const limite = new Date(maintenant)
  limite.setMonth(limite.getMonth() - mois)

  // « Dernier échange » = dernière modification de la demande.
  const demandes = await payload.delete({
    collection: 'demandes',
    where: { updatedAt: { less_than: limite.toISOString() } },
    context: { silencieux: true },
  })
  await payload.delete({
    collection: 'envois',
    where: { date: { less_than: new Date(maintenant.getTime() - 24 * 60 * 60 * 1000).toISOString() } },
  })
  if (demandes.docs.length) {
    await payload.create({
      collection: 'journal',
      data: {
        action: 'suppression automatique (durée de conservation)',
        objet: `demandes (${demandes.docs.length})`,
        date: maintenant.toISOString(),
      },
    })
  }
  return demandes.docs.length
}

export const tachePurge: TaskConfig<{ input: object; output: object }> = {
  slug: 'purgerDonnees',
  label: 'Purge des données expirées',
  schedule: [{ cron: '0 3 * * *', queue: 'default' }],
  handler: async ({ req }) => {
    await purger(req.payload)
    return { output: {} }
  },
}
