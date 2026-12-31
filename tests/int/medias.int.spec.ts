import { afterEach, describe, expect, it, vi } from 'vitest'

import { image } from '@/lib/contenu'
import { mediaAffichable } from '@/lib/medias'

const media = { url: '/api/media/file/a.webp', alt: { fr: 'Une salle vide' }, width: 800, height: 600 }

describe('médias autorisés', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('en production, un média non autorisé n’est pas affiché', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(image({ ...media, autorise: false }, 'fr')).toBeUndefined()
    expect(image(media, 'fr')).toBeUndefined()
    expect(image({ ...media, autorise: true }, 'fr')?.url).toBe(media.url)
  })

  it('hors production, tous les médias restent visibles pour préparer les pages', () => {
    expect(mediaAffichable({ autorise: false })).toBe(true)
    expect(image({ ...media, autorise: false }, 'fr')?.alt).toBe('Une salle vide')
  })

  it('l’adresse du fichier est relative, pour passer par l’optimiseur d’images', () => {
    const m = image({ ...media, url: 'https://exemple.be/api/media/file/a.webp', autorise: true }, 'fr')
    expect(m?.url).toBe('/api/media/file/a.webp')
    expect(m?.carteUrl).toBe('/api/media/file/a.webp')
  })

  it('un média autorisé reste masqué sans texte alternatif ou droits expirés', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(image({ ...media, alt: {}, autorise: true }, 'fr')).toBeUndefined()
    expect(image({ ...media, autorise: true, droitsFin: '2020-01-01' }, 'fr')).toBeUndefined()
  })
})
