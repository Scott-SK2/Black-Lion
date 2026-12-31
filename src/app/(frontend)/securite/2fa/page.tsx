import config from '@payload-config'
import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import QRCode from 'qrcode'

import { deuxFacteursValides } from '@/lib/deux-facteurs'
import { nouveauSecret, totp } from '@/lib/totp'

import { FormulaireCode } from './Formulaire'

export const dynamic = 'force-dynamic'

/** Double authentification (TOTP), exigée pour tous les comptes après le mot de passe. */
export default async function Page() {
  const payload = await getPayload({ config })
  const entetes = await headers()
  const { user } = await payload.auth({ headers: entetes })
  if (!user) redirect('/admin/login')
  if (deuxFacteursValides(entetes, user.id)) redirect('/admin')

  let complet = await payload.findByID({ collection: 'users', id: user.id, depth: 0, showHiddenFields: true })
  let qr: string | null = null
  let secret: string | null = null

  // Premier passage : on génère le secret et on affiche le QR code d'enrôlement.
  if (!complet.totpActif) {
    if (!complet.totpSecret) {
      complet = await payload.update({
        collection: 'users',
        id: user.id,
        data: { totpSecret: nouveauSecret() },
        overrideAccess: true,
        showHiddenFields: true,
        context: { silencieux: true },
      })
    }
    secret = complet.totpSecret!
    qr = await QRCode.toDataURL(totp(secret, complet.email).toString(), { margin: 1, width: 220 })
  }

  return (
    <main className="conteneur flex min-h-dvh max-w-[520px] flex-col justify-center py-16">
      <p className="surtitre">Black Lion Prod · Back-office</p>
      <h1 className="h2 mt-4">Double authentification</h1>
      <span className="filet mt-5" />
      {qr ? (
        <>
          <p className="mt-6 text-ivoire/85">
            Scannez ce QR code avec une application d’authentification (Google Authenticator, Microsoft
            Authenticator, 1Password…), puis saisissez le code affiché.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code d’enrôlement" width={220} height={220} className="mt-6 rounded-sm bg-white p-2" />
          <p className="mt-4 text-sm text-ivoire/75">
            Saisie manuelle : <code className="break-all text-ivoire">{secret}</code>
          </p>
        </>
      ) : (
        <p className="mt-6 text-ivoire/85">Saisissez le code affiché par votre application d’authentification.</p>
      )}
      <FormulaireCode />
      <p className="mt-8 text-sm text-ivoire/70">
        Téléphone perdu ? Un administrateur peut réinitialiser votre double authentification.{' '}
        <Link href="/admin/logout" prefetch={false} className="lien">
          Se déconnecter
        </Link>
      </p>
    </main>
  )
}
