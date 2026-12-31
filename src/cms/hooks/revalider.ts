import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Vide le cache des pages publiques après toute modification de contenu.
 * Hors du serveur Next (tests, scripts), il n'y a pas de cache : on ignore.
 */
export async function revaliderSite() {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Pas de cache Next dans ce contexte.
  }
}

export const revaliderApresModification: CollectionAfterChangeHook = async ({ doc }) => {
  await revaliderSite()
  return doc
}

export const revaliderApresSuppression: CollectionAfterDeleteHook = async () => {
  await revaliderSite()
}

export const revaliderGlobal: GlobalAfterChangeHook = async ({ doc }) => {
  await revaliderSite()
  return doc
}
