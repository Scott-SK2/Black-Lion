import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { siteUrl } from '@/i18n/config'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const payload = await getPayload({ config })
  const reglages = await payload.findGlobal({ slug: 'reglages', depth: 0 })
  // Site non public ou préproduction : rien n'est indexable.
  if (!reglages.sitePublic || process.env.SITE_NOINDEX === 'true') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/securite'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
