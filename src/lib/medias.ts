/**
 * En production, seuls les médias marqués « autorisés » sont affichés et servis.
 * Hors production, tout est visible pour préparer les pages.
 */
export function mediasNonAutorisesVisibles(): boolean {
  return process.env.NODE_ENV !== 'production'
}

export function mediaAffichable(media: { autorise?: boolean | null }): boolean {
  return media.autorise === true || mediasNonAutorisesVisibles()
}
