import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

/** Écrit une ligne du journal d'audit. Ne contient jamais de donnée de formulaire. */
export async function journaliser(req: PayloadRequest, action: string, objet: string) {
  try {
    await req.payload.create({
      collection: 'journal',
      data: {
        utilisateur: req.user?.id ?? null,
        action,
        objet,
        date: new Date().toISOString(),
      },
      req,
    })
  } catch (erreur) {
    req.payload.logger.error({ msg: 'Journal : écriture impossible', action, objet, erreur })
  }
}

export const journalApresModification: CollectionAfterChangeHook = async ({
  collection,
  doc,
  operation,
  req,
}) => {
  await journaliser(req, operation === 'create' ? 'création' : 'modification', `${collection.slug}#${doc.id}`)
  return doc
}

export const journalApresSuppression: CollectionAfterDeleteHook = async ({ collection, id, req }) => {
  await journaliser(req, 'suppression', `${collection.slug}#${id}`)
}

export const journalGlobal: GlobalAfterChangeHook = async ({ global, doc, req }) => {
  await journaliser(req, 'modification', `global:${global.slug}`)
  return doc
}
