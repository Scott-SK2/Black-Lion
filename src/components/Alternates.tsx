'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import type { Locale } from '@/i18n/config'

type Chemins = Partial<Record<Locale, string>>
const Contexte = createContext<{ chemins: Chemins; definir: (c: Chemins) => void }>({
  chemins: {},
  definir: () => undefined,
})

export function FournisseurAlternates({ children }: { children: ReactNode }) {
  const [chemins, definir] = useState<Chemins>({})
  return <Contexte.Provider value={{ chemins, definir }}>{children}</Contexte.Provider>
}

/** Chaque page déclare son adresse dans les autres langues ; le sélecteur s'en sert. */
export function Alternates({ chemins }: { chemins: Chemins }) {
  const { definir } = useContext(Contexte)
  const cle = JSON.stringify(chemins)
  useEffect(() => {
    definir(JSON.parse(cle))
    return () => definir({})
  }, [cle, definir])
  return null
}

export function useAlternates(): Chemins {
  return useContext(Contexte).chemins
}
