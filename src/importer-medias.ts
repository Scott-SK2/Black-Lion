/**
 * Charge dans le back-office les médias décrits dans `medias-source/manifeste.json` : `pnpm medias:importer`.
 * Peut être relancé : un fichier déjà importé est mis à jour, pas dupliqué.
 * La case « autorisé » n'est écrite qu'à la création, pour ne pas écraser un accord saisi dans le back-office.
 */
import config from '@payload-config'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

type Entree = {
  fichier: string
  emplacement: string
  alt: string
  credit: string
  evenement: string
  origine: string
  autorise: boolean
}

const dossier = path.resolve(process.cwd(), 'medias-source')
const { medias } = JSON.parse(readFileSync(path.join(dossier, 'manifeste.json'), 'utf8')) as { medias: Entree[] }
const payload = await getPayload({ config })
const locale = 'fr' as const

const ids = new Map<string, number>()
for (const m of medias) {
  const chemin = path.join(dossier, m.fichier)
  // Les images sont réencodées en WebP à l'import : on les retrouve par leur nom sans extension.
  const base = path.parse(m.fichier)
  const nom = /\.(mp4|webm)$/.test(m.fichier) ? m.fichier : `${base.name}.webp`
  const { docs } = await payload.find({ collection: 'media', where: { filename: { equals: nom } }, limit: 1 })
  const donnees = { alt: m.alt, credit: m.credit, evenement: m.evenement, licence: m.origine }
  if (docs[0]) {
    await payload.update({ collection: 'media', id: docs[0].id, locale, data: donnees })
    ids.set(m.fichier, docs[0].id)
    continue
  }
  if (!existsSync(chemin)) {
    payload.logger.warn(`Fichier absent, ignoré : ${m.fichier}`)
    continue
  }
  const doc = await payload.create({
    collection: 'media',
    locale,
    filePath: chemin,
    data: { ...donnees, autorise: m.autorise },
  })
  ids.set(m.fichier, doc.id)
}

const pour = (emplacement: string) =>
  medias.filter((m) => m.emplacement === emplacement && ids.has(m.fichier)).map((m) => ids.get(m.fichier)!)

const accueil = (await payload.find({ collection: 'pages', where: { cle: { equals: 'accueil' } }, limit: 1 })).docs[0]
if (accueil) {
  await payload.update({
    collection: 'pages',
    id: accueil.id,
    locale,
    data: {
      image: pour('accueil.image')[0],
      video: pour('accueil.video')[0],
      videoWebm: pour('accueil.videoWebm')[0],
      videoMobile: pour('accueil.videoMobile')[0],
      galerie: pour('accueil.galerie'),
    },
  })
}

for (const m of medias) {
  const slug = m.emplacement.startsWith('expertise:') ? m.emplacement.slice('expertise:'.length) : null
  if (!slug || !ids.has(m.fichier)) continue
  const { docs } = await payload.find({ collection: 'expertises', locale, where: { slug: { equals: slug } }, limit: 1 })
  if (docs[0]) await payload.update({ collection: 'expertises', id: docs[0].id, locale, data: { image: ids.get(m.fichier) } })
  else payload.logger.warn(`Expertise introuvable : ${slug}`)
}

// Comptes officiels, relevés sur les profils publics. Ajoutés seulement si la liste est vide.
const reglages = await payload.findGlobal({ slug: 'reglages' })
if (!reglages.reseaux?.length) {
  await payload.updateGlobal({
    slug: 'reglages',
    data: {
      reseaux: [
        { plateforme: 'Instagram', url: 'https://www.instagram.com/black_lion_prod/' },
        { plateforme: 'Facebook', url: 'https://www.facebook.com/BLACKLIONPRODS/' },
        { plateforme: 'TikTok', url: 'https://www.tiktok.com/@black_lion_prod' },
      ],
    },
  })
}

payload.logger.info(`${ids.size} média(s) en place sur ${medias.length}`)
process.exit(0)
