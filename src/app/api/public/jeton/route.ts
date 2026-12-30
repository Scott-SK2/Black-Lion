import { creerJeton } from '@/lib/formulaires/antispam'

export const dynamic = 'force-dynamic'

/** Jeton horodaté et signé, remis à l'affichage d'un formulaire (délai minimal anti-spam). */
export function GET() {
  return Response.json({ jeton: creerJeton() }, { headers: { 'Cache-Control': 'no-store' } })
}
