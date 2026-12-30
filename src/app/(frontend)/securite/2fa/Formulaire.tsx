'use client'

import { useActionState } from 'react'

import { verifierCode } from './actions'

export function FormulaireCode() {
  const [etat, action, enCours] = useActionState(verifierCode, {})
  return (
    <form action={action} className="mt-8 grid gap-4">
      <label htmlFor="code" className="font-semibold">
        Code à 6 chiffres
      </label>
      <input
        id="code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]*"
        maxLength={7}
        autoFocus
        required
        aria-invalid={Boolean(etat.erreur)}
        aria-describedby={etat.erreur ? 'code-erreur' : undefined}
        className="champ text-center font-titre text-3xl tracking-[0.4em]"
      />
      {etat.erreur && (
        <p id="code-erreur" role="alert" className="text-sm font-medium text-erreur">
          {etat.erreur}
        </p>
      )}
      <button type="submit" className="bouton bouton-or" disabled={enCours}>
        {enCours ? 'Vérification…' : 'Valider'}
      </button>
    </form>
  )
}
