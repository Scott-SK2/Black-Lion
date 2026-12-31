import config from '@payload-config'
import { getPayload } from 'payload'

import { DEFAULT_LOCALE, LOCALES } from '@/i18n/config'

export const dynamic = 'force-dynamic'

/** État lu par le proxy : site public ou non, langues actives. Rien de confidentiel. */
export async function GET() {
  const payload = await getPayload({ config })
  const reglages = await payload.findGlobal({ slug: 'reglages', depth: 0 })
  const actives = new Set<string>([DEFAULT_LOCALE, ...(reglages.languesActives ?? [])])
  return Response.json(
    { sitePublic: Boolean(reglages.sitePublic), langues: LOCALES.filter((l) => actives.has(l)) },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
