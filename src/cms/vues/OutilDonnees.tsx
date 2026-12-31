'use client'

import { Button } from '@payloadcms/ui'
import { useState, type FormEvent } from 'react'

type Demande = {
  id: number
  reference: string
  origine: string
  statut: string
  createdAt: string
  nom: string
}
type Etat =
  | { etape: 'repos' }
  | { etape: 'charge' }
  | { etape: 'resultat'; email: string; demandes: Demande[] }
  | { etape: 'efface'; email: string; nombre: number }
  | { etape: 'erreur'; message: string }

const champ = {
  width: '100%',
  maxWidth: 420,
  padding: '0.6rem 0.75rem',
  border: '1px solid var(--theme-elevation-250)',
  borderRadius: 4,
  background: 'var(--theme-input-bg)',
  color: 'var(--theme-text)',
  font: 'inherit',
} as const
const cellule = { padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--theme-elevation-150)', textAlign: 'left' } as const

const adresse = (email: string) => `/api/demandes/personne?email=${encodeURIComponent(email)}`

export function OutilDonnees() {
  const [email, setEmail] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [etat, setEtat] = useState<Etat>({ etape: 'repos' })

  async function appeler(method: 'GET' | 'DELETE', cible: string) {
    const reponse = await fetch(adresse(cible), { method, credentials: 'include' })
    if (!reponse.ok) throw new Error(reponse.status === 403 || reponse.status === 401 ? 'Accès refusé.' : 'La demande a échoué.')
    return reponse.json()
  }

  async function chercher(evenement: FormEvent) {
    evenement.preventDefault()
    const cible = email.trim().toLowerCase()
    if (!cible) return
    setEtat({ etape: 'charge' })
    setConfirmation('')
    try {
      const { demandes } = (await appeler('GET', cible)) as { demandes: Demande[] }
      setEtat({ etape: 'resultat', email: cible, demandes })
    } catch (erreur) {
      setEtat({ etape: 'erreur', message: (erreur as Error).message })
    }
  }

  async function exporter(cible: string) {
    try {
      const donnees = await appeler('GET', cible)
      const lien = document.createElement('a')
      lien.href = URL.createObjectURL(new Blob([JSON.stringify(donnees, null, 2)], { type: 'application/json' }))
      lien.download = `donnees-${cible.replace(/[^a-z0-9]+/g, '-')}.json`
      lien.click()
      URL.revokeObjectURL(lien.href)
    } catch (erreur) {
      setEtat({ etape: 'erreur', message: (erreur as Error).message })
    }
  }

  async function effacer(cible: string) {
    try {
      const { supprimees } = (await appeler('DELETE', cible)) as { supprimees: number }
      setEtat({ etape: 'efface', email: cible, nombre: supprimees })
      setEmail('')
      setConfirmation('')
    } catch (erreur) {
      setEtat({ etape: 'erreur', message: (erreur as Error).message })
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <p style={{ marginBottom: '1.5rem' }}>
        Retrouvez toutes les demandes d’une personne à partir de son e-mail, pour lui en remettre une copie
        (droit d’accès) ou les effacer (droit à l’effacement). Chaque action est inscrite au journal.
      </p>

      <form onSubmit={chercher} style={{ display: 'flex', gap: '0.75rem', alignItems: 'end', flexWrap: 'wrap' }}>
        <label style={{ flex: '1 1 280px', maxWidth: 420 }}>
          <span style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>E-mail de la personne</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            style={champ}
          />
        </label>
        <Button type="submit" disabled={etat.etape === 'charge'} margin={false}>
          {etat.etape === 'charge' ? 'Recherche…' : 'Rechercher'}
        </Button>
      </form>

      <div aria-live="polite" style={{ marginTop: '2rem' }}>
        {etat.etape === 'erreur' && <p role="alert" style={{ color: 'var(--theme-error-500)' }}>{etat.message}</p>}

        {etat.etape === 'efface' && (
          <p data-resultat="efface">
            {etat.nombre} demande{etat.nombre > 1 ? 's' : ''} effacée{etat.nombre > 1 ? 's' : ''} pour {etat.email}. Il n’en reste
            aucune trace dans le back-office.
          </p>
        )}

        {etat.etape === 'resultat' && etat.demandes.length === 0 && (
          <p data-resultat="vide">Aucune demande enregistrée pour {etat.email}.</p>
        )}

        {etat.etape === 'resultat' && etat.demandes.length > 0 && (
          <>
            <h2 style={{ marginBottom: '0.75rem' }}>
              {etat.demandes.length} demande{etat.demandes.length > 1 ? 's' : ''} pour {etat.email}
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem' }}>
              <thead>
                <tr>
                  {['Référence', 'Date', 'Origine', 'Statut', 'Nom'].map((t) => (
                    <th key={t} scope="col" style={cellule}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {etat.demandes.map((d) => (
                  <tr key={d.id}>
                    <td style={cellule}>
                      <a href={`/admin/collections/demandes/${d.id}`}>{d.reference}</a>
                    </td>
                    <td style={cellule}>{new Date(d.createdAt).toLocaleDateString('fr-BE')}</td>
                    <td style={cellule}>{d.origine}</td>
                    <td style={cellule}>{d.statut}</td>
                    <td style={cellule}>{d.nom}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Button buttonStyle="secondary" onClick={() => exporter(etat.email)} margin={false}>
              Exporter une copie (JSON)
            </Button>

            <div style={{ marginTop: '2rem', padding: '1.25rem', border: '1px solid var(--theme-error-500)', borderRadius: 4 }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Effacer ces données</h3>
              <p style={{ marginBottom: '1rem' }}>
                L’effacement est définitif. Pour confirmer, recopiez l’e-mail de la personne.
              </p>
              <label>
                <span style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Confirmation</span>
                <input
                  type="text"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  autoComplete="off"
                  style={champ}
                />
              </label>
              <div style={{ marginTop: '1rem' }}>
                <Button
                  buttonStyle="error"
                  disabled={confirmation.trim().toLowerCase() !== etat.email}
                  onClick={() => effacer(etat.email)}
                  margin={false}
                >
                  Effacer définitivement
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
