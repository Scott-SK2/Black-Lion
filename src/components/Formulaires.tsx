'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react'

import type { Locale } from '@/i18n/config'
import type { Messages } from '@/i18n/messages'
import {
  erreursParChamp,
  MESSAGE_MAX,
  schemaContact,
  schemaDevis,
  TAILLES,
  type ErreursChamps,
  type Origine,
  type ReponseFormulaire,
} from '@/lib/formulaires/schemas'

type T = Messages['formulaire']
type Valeurs = Record<string, string>
type Echec = keyof T['echecs']

async function chercherJeton(): Promise<string> {
  try {
    const reponse = await fetch('/api/public/jeton', { cache: 'no-store' })
    return ((await reponse.json()) as { jeton: string }).jeton
  } catch {
    return ''
  }
}

/** Logique commune : validation navigateur, envoi, erreurs, saisie conservée en cas d'échec. */
function useFormulaire(origine: Origine, locale: Locale, initial: Valeurs) {
  const [valeurs, setValeurs] = useState<Valeurs>(initial)
  const [erreurs, setErreurs] = useState<ErreursChamps>({})
  const [echec, setEchec] = useState<Echec | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [reference, setReference] = useState<string | null>(null)
  const jeton = useRef('')
  const cle = useRef('')
  const formulaire = useRef<HTMLFormElement>(null)

  useEffect(() => {
    cle.current = crypto.randomUUID()
    void chercherJeton().then((j) => (jeton.current = j))
  }, [])

  const changer = useCallback((nom: string, valeur: string) => {
    setValeurs((v) => ({ ...v, [nom]: valeur }))
    setErreurs((e) => {
      if (!e[nom]) return e
      const { [nom]: _retire, ...reste } = e
      return reste
    })
  }, [])

  const signaler = useCallback((e: ErreursChamps) => {
    setErreurs(e)
    const premier = Object.keys(e)[0]
    // Le focus va au premier champ en erreur.
    requestAnimationFrame(() => {
      const champ = formulaire.current?.elements.namedItem(premier)
      if (champ instanceof HTMLElement) champ.focus()
    })
  }, [])

  const envoyer = useCallback(
    async (evenement: FormEvent) => {
      evenement.preventDefault()
      if (envoi) return
      setEchec(null)
      if (!jeton.current) jeton.current = await chercherJeton()
      const charge = { ...valeurs, langue: locale, cleIdempotence: cle.current, jeton: jeton.current }
      const analyse = (origine === 'devis' ? schemaDevis : schemaContact).safeParse(charge)
      if (!analyse.success) {
        const parChamp = erreursParChamp(analyse.error)
        const visibles = Object.fromEntries(Object.entries(parChamp).filter(([c]) => c in valeurs))
        if (Object.keys(visibles).length) {
          setEchec('validation')
          signaler(visibles)
          return
        }
      }
      setEnvoi(true)
      try {
        const reponse = await fetch(`/api/public/${origine}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(charge),
        })
        const corps = (await reponse.json()) as ReponseFormulaire
        if (corps.ok) {
          setReference(corps.reference)
          setValeurs(initial)
          cle.current = crypto.randomUUID()
          jeton.current = await chercherJeton()
        } else {
          setEchec(corps.code)
          if (corps.erreurs) {
            // Jeton expiré : on en reprend un, la saisie reste en place.
            if (corps.erreurs.formulaire) jeton.current = await chercherJeton()
            signaler(corps.erreurs)
          }
        }
      } catch {
        setEchec('reseau')
      } finally {
        setEnvoi(false)
      }
    },
    [envoi, valeurs, locale, origine, initial, signaler],
  )

  return [{ valeurs, erreurs, echec, envoi, reference, setReference, changer, envoyer, setValeurs }, formulaire] as const
}

type PropsChamp = {
  nom: string
  label: string
  t: T
  obligatoire?: boolean
  aide?: ReactNode
  erreur?: string
  children: (attributs: {
    id: string
    name: string
    'aria-invalid': boolean
    'aria-describedby': string | undefined
    'aria-required': boolean
    className: string
  }) => ReactNode
}

function Champ({ nom, label, t, obligatoire = false, aide, erreur, children }: PropsChamp) {
  const id = useId()
  const decrit = [aide ? `${id}-aide` : null, erreur ? `${id}-erreur` : null].filter(Boolean).join(' ')
  const message = erreur ? ((t.erreurs as Record<string, string>)[erreur] ?? t.erreurs.technique) : null
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-[0.95rem] font-semibold">
        <span>{label}</span>
        <span className="text-xs font-normal text-ivoire/70">{obligatoire ? t.obligatoire : t.facultatif}</span>
      </label>
      {children({
        id,
        name: nom,
        'aria-invalid': Boolean(erreur),
        'aria-describedby': decrit || undefined,
        'aria-required': obligatoire,
        className: 'champ',
      })}
      {aide && (
        <p id={`${id}-aide`} className="mt-2 text-sm text-ivoire/70">
          {aide}
        </p>
      )}
      {message && (
        <p id={`${id}-erreur`} className="mt-2 text-sm font-medium text-erreur">
          {message}
        </p>
      )}
    </div>
  )
}

function Succes({ t, reference, recommencer }: { t: T; reference: string; recommencer: () => void }) {
  const titre = useRef<HTMLHeadingElement>(null)
  useEffect(() => titre.current?.focus(), [])
  return (
    <div role="status" className="carte border-or/60 p-8 text-center">
      <span className="filet mx-auto mb-6" />
      <h2 ref={titre} tabIndex={-1} className="h3 outline-none">
        {t.succesTitre}
      </h2>
      <p className="mt-4 text-ivoire/85">{t.succesTexte}</p>
      <p data-reference className="mt-3 font-titre text-4xl font-semibold tracking-[0.12em] text-or">
        {reference}
      </p>
      <p className="mt-4 text-sm text-ivoire/75">{t.succesMail}</p>
      <button type="button" className="bouton bouton-ligne mt-7" onClick={recommencer}>
        {t.nouvelle}
      </button>
    </div>
  )
}

function Cadre({
  f,
  refFormulaire,
  t,
  bouton,
  lienConfidentialite,
  children,
}: {
  f: ReturnType<typeof useFormulaire>[0]
  refFormulaire: RefObject<HTMLFormElement | null>
  t: T
  bouton: string
  lienConfidentialite?: string
  children: ReactNode
}) {
  if (f.reference) return <Succes t={t} reference={f.reference} recommencer={() => f.setReference(null)} />
  return (
    <form ref={refFormulaire} onSubmit={f.envoyer} noValidate className="carte grid gap-6 p-6 md:p-9">
      {f.echec && (
        <p role="alert" className="rounded-sm border border-erreur/70 bg-erreur/10 p-4 text-[0.95rem] text-erreur">
          {t.echecs[f.echec]}
        </p>
      )}
      {children}
      {/* Champ piège anti-spam : hors écran, hors tabulation, ignoré des lecteurs d'écran. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          {t.siteWeb}
          <input
            type="text"
            name="siteWeb"
            tabIndex={-1}
            autoComplete="off"
            value={f.valeurs.siteWeb ?? ''}
            onChange={(e) => f.changer('siteWeb', e.target.value)}
          />
        </label>
      </div>
      <p className="text-sm text-ivoire/75">
        {t.donnees}{' '}
        {lienConfidentialite && (
          <Link href={lienConfidentialite} className="lien">
            {t.donneesLien}
          </Link>
        )}
      </p>
      <div>
        <button type="submit" className="bouton bouton-or w-full sm:w-auto" disabled={f.envoi}>
          {f.envoi ? t.envoi : bouton}
        </button>
      </div>
    </form>
  )
}

type Service = { slug: string; titre: string; afficheTaille: boolean }

const DEVIS_VIDE: Valeurs = {
  typePrestation: '',
  nom: '',
  organisation: '',
  email: '',
  telephone: '',
  ville: '',
  pays: '',
  periode: '',
  taille: '',
  description: '',
  siteWeb: '',
}

export function FormulaireDevis({
  locale,
  t,
  services,
  lienConfidentialite,
}: {
  locale: Locale
  t: T
  services: Service[]
  lienConfidentialite?: string
}) {
  const [f, refFormulaire] = useFormulaire('devis', locale, DEVIS_VIDE)
  const { setValeurs } = f

  // Présélection depuis une page d'expertise : /devis?service=slug
  useEffect(() => {
    const demande = new URLSearchParams(window.location.search).get('service')
    if (demande && services.some((s) => s.slug === demande)) {
      setValeurs((v) => ({ ...v, typePrestation: demande }))
    }
  }, [services, setValeurs])

  const service = services.find((s) => s.slug === f.valeurs.typePrestation)
  const avecTaille = service ? service.afficheTaille : true
  const longueur = f.valeurs.description.length
  const lier = (nom: string) => ({
    value: f.valeurs[nom],
    onChange: (e: { target: { value: string } }) => f.changer(nom, e.target.value),
  })

  return (
    <Cadre f={f} refFormulaire={refFormulaire} t={t} bouton={t.envoyer} lienConfidentialite={lienConfidentialite}>
      <Champ nom="typePrestation" label={t.typePrestation} t={t} obligatoire erreur={f.erreurs.typePrestation}>
        {(a) => (
          <select {...a} {...lier('typePrestation')}>
            <option value="">{t.choisir}</option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.titre}
              </option>
            ))}
            <option value="autre">{t.autre}</option>
          </select>
        )}
      </Champ>
      <div className="grid gap-6 md:grid-cols-2">
        <Champ nom="nom" label={t.nom} t={t} obligatoire erreur={f.erreurs.nom}>
          {(a) => <input {...a} {...lier('nom')} type="text" autoComplete="name" maxLength={100} />}
        </Champ>
        <Champ nom="organisation" label={t.organisation} t={t} erreur={f.erreurs.organisation}>
          {(a) => <input {...a} {...lier('organisation')} type="text" autoComplete="organization" maxLength={150} />}
        </Champ>
        <Champ nom="email" label={t.email} t={t} obligatoire erreur={f.erreurs.email}>
          {(a) => <input {...a} {...lier('email')} type="email" autoComplete="email" inputMode="email" maxLength={254} />}
        </Champ>
        <Champ nom="telephone" label={t.telephone} t={t} aide={t.telephoneAide} erreur={f.erreurs.telephone}>
          {(a) => <input {...a} {...lier('telephone')} type="tel" autoComplete="tel" inputMode="tel" maxLength={30} />}
        </Champ>
        <Champ nom="ville" label={t.ville} t={t} aide={t.villeAide} erreur={f.erreurs.ville}>
          {(a) => <input {...a} {...lier('ville')} type="text" autoComplete="address-level2" maxLength={100} />}
        </Champ>
        <Champ nom="pays" label={t.pays} t={t} erreur={f.erreurs.pays}>
          {(a) => <input {...a} {...lier('pays')} type="text" autoComplete="country-name" maxLength={100} />}
        </Champ>
        <Champ nom="periode" label={t.periode} t={t} aide={t.periodeAide} erreur={f.erreurs.periode}>
          {(a) => <input {...a} {...lier('periode')} type="text" maxLength={60} />}
        </Champ>
        {avecTaille && (
          <Champ nom="taille" label={t.taille} t={t} erreur={f.erreurs.taille}>
            {(a) => (
              <select {...a} {...lier('taille')}>
                <option value="">{t.choisir}</option>
                {TAILLES.map((x) => (
                  <option key={x} value={x}>
                    {t.tailles[x]}
                  </option>
                ))}
              </select>
            )}
          </Champ>
        )}
      </div>
      <Champ
        nom="description"
        label={t.description}
        t={t}
        obligatoire
        erreur={f.erreurs.description}
        aide={
          <>
            {t.descriptionAide}{' '}
            <span className={longueur > MESSAGE_MAX ? 'font-semibold text-erreur' : ''}>
              {longueur} / {MESSAGE_MAX} {t.caracteres}
            </span>
          </>
        }
      >
        {(a) => <textarea {...a} {...lier('description')} rows={7} />}
      </Champ>
    </Cadre>
  )
}

const CONTACT_VIDE: Valeurs = { nom: '', email: '', objet: '', message: '', siteWeb: '' }

export function FormulaireContact({ locale, t, lienConfidentialite }: { locale: Locale; t: T; lienConfidentialite?: string }) {
  const [f, refFormulaire] = useFormulaire('contact', locale, CONTACT_VIDE)
  const longueur = f.valeurs.message.length
  const lier = (nom: string) => ({
    value: f.valeurs[nom],
    onChange: (e: { target: { value: string } }) => f.changer(nom, e.target.value),
  })
  return (
    <Cadre f={f} refFormulaire={refFormulaire} t={t} bouton={t.envoyerMessage} lienConfidentialite={lienConfidentialite}>
      <div className="grid gap-6 md:grid-cols-2">
        <Champ nom="nom" label={t.nom} t={t} obligatoire erreur={f.erreurs.nom}>
          {(a) => <input {...a} {...lier('nom')} type="text" autoComplete="name" maxLength={100} />}
        </Champ>
        <Champ nom="email" label={t.email} t={t} obligatoire erreur={f.erreurs.email}>
          {(a) => <input {...a} {...lier('email')} type="email" autoComplete="email" inputMode="email" maxLength={254} />}
        </Champ>
      </div>
      <Champ nom="objet" label={t.objet} t={t} obligatoire erreur={f.erreurs.objet}>
        {(a) => <input {...a} {...lier('objet')} type="text" maxLength={150} />}
      </Champ>
      <Champ
        nom="message"
        label={t.message}
        t={t}
        obligatoire
        erreur={f.erreurs.message}
        aide={
          <span className={longueur > MESSAGE_MAX ? 'font-semibold text-erreur' : ''}>
            {longueur} / {MESSAGE_MAX} {t.caracteres}
          </span>
        }
      >
        {(a) => <textarea {...a} {...lier('message')} rows={7} />}
      </Champ>
    </Cadre>
  )
}
