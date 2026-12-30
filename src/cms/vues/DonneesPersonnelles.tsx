import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'

import { aRole } from '../access'
import { OutilDonnees } from './OutilDonnees'

/** Écran « Données personnelles » : exercice des droits d'une personne à partir de son e-mail. */
export default function DonneesPersonnelles({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  // Le droit est contrôlé ici et, de nouveau, par l'API que l'écran appelle.
  const autorise = aRole(req, 'admin')
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user || undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <h1 style={{ marginBottom: '0.5rem' }}>Données personnelles</h1>
        {autorise ? (
          <OutilDonnees />
        ) : (
          <p>Cet écran est réservé à l’administrateur.</p>
        )}
      </Gutter>
    </DefaultTemplate>
  )
}
