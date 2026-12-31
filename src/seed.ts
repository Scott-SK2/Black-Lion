/**
 * Contenus de départ, en français : `pnpm seed`.
 * Les textes sont des propositions à faire valider par le client.
 * Aucune réalisation, aucun témoignage, aucune image : ils exigent des accords écrits.
 * Les pages légales restent en brouillon tant que les textes du client ne sont pas fournis.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

type Noeud = { [k: string]: unknown; type: string; version: number }
const texte = (t: string): Noeud => ({ type: 'text', text: t, version: 1, detail: 0, format: 0, mode: 'normal', style: '' })
const bloc = (type: string, t: string, extra: Record<string, unknown> = {}): Noeud => ({
  type,
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children: [texte(t)],
  ...extra,
})
const riche = (...noeuds: Noeud[]) => ({
  root: { type: 'root', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, children: noeuds },
})
const p = (t: string) => bloc('paragraph', t, { textFormat: 0 })
const h2 = (t: string) => bloc('heading', t, { tag: 'h2' })

const payload = await getPayload({ config })
const locale = 'fr' as const

async function existe(collection: 'expertises' | 'faq' | 'pages') {
  return (await payload.count({ collection })).totalDocs > 0
}

if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
  if ((await payload.count({ collection: 'users' })).totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: {
        nom: 'Administrateur',
        email: process.env.SEED_ADMIN_EMAIL,
        password: process.env.SEED_ADMIN_PASSWORD,
        role: 'admin',
      },
    })
    payload.logger.info('Compte administrateur créé')
  }
}

if (!(await existe('faq'))) {
  const questions = [
    ['devis', 'Comment demander un devis ?', 'Remplissez la demande de devis en ligne : quelques minutes suffisent. Indiquez le type d’événement, la période envisagée et le contexte général. Nous revenons vers vous avec une proposition adaptée.'],
    ['devis', 'Sous quel délai recevrai-je une réponse ?', 'Chaque demande reçoit un accusé de réception avec une référence. Notre équipe vous recontacte ensuite dans les meilleurs délais pour préciser votre besoin.'],
    ['confidentialite', 'Quelles informations dois-je éviter de transmettre ?', 'N’indiquez rien de confidentiel dans le formulaire : ni adresse précise, ni itinéraire, ni nom d’une personne à accompagner. Ces éléments se partagent ensuite, dans un cadre sécurisé.'],
    ['confidentialite', 'Que deviennent mes données ?', 'Elles servent uniquement à répondre à votre demande. Elles ne sont ni revendues ni utilisées à d’autres fins, et sont supprimées automatiquement à l’issue de la durée de conservation.'],
  ] as const
  const ids: number[] = []
  for (const [i, [theme, question, reponse]] of questions.entries()) {
    const doc = await payload.create({
      collection: 'faq',
      locale,
      data: { theme, question, reponse, ordre: i + 1, statut: 'publie' },
    })
    ids.push(doc.id)
  }

  if (!(await existe('expertises'))) {
    const expertises = [
      {
        titre: 'Artistes & VIP',
        slug: 'protection-artistes',
        resume: 'Un accompagnement discret des artistes et de leurs équipes, avant, pendant et après l’événement.',
        clients: 'Artistes, managers, labels et tourneurs.',
        besoins: ['Accompagnement en tournée et en promotion', 'Coordination avec la production et le lieu', 'Présence discrète et professionnelle'],
        afficheTaille: false,
      },
      {
        titre: 'Concerts & festivals',
        slug: 'evenementiel',
        resume: 'Un encadrement adapté au public, au lieu et au format de chaque concert ou festival.',
        clients: 'Organisateurs de concerts, festivals et salles de spectacle.',
        besoins: ['Accueil et orientation du public', 'Coordination avec l’organisateur et les services compétents', 'Encadrement des zones techniques et artistiques'],
        afficheTaille: true,
      },
      {
        titre: 'Événements privés',
        slug: 'evenements-prives',
        resume: 'Des soirées, lancements et réceptions qui se déroulent sereinement, pour vos invités comme pour vous.',
        clients: 'Agences événementielles, entreprises et particuliers.',
        besoins: ['Accueil des invités', 'Présence adaptée au ton de l’événement', 'Interlocuteur unique pendant toute la mission'],
        afficheTaille: true,
      },
    ]
    for (const [i, e] of expertises.entries()) {
      await payload.create({
        collection: 'expertises',
        locale,
        data: {
          ...e,
          besoins: e.besoins.map((b) => ({ texte: b })),
          corps: riche(
            p('Chaque mission commence par un échange : comprendre votre événement, votre public et vos contraintes.'),
            p('Nous préparons ensuite notre intervention avec vos équipes, nous vous accompagnons le jour venu, puis nous faisons le point avec vous après l’événement.'),
          ),
          questionsLiees: ids.slice(0, 2),
          seo: { titre: e.titre, description: e.resume },
          ordre: i + 1,
          statut: 'publie',
        },
      })
    }
  }
}

if (!(await existe('pages'))) {
  const approche = [
    { titre: 'Comprendre', texte: 'Nous écoutons votre projet, son public et ses contraintes avant toute proposition.' },
    { titre: 'Préparer', texte: 'Nous organisons notre intervention avec vos équipes et vos partenaires.' },
    { titre: 'Accompagner', texte: 'Le jour venu, une équipe présente, attentive et discrète à vos côtés.' },
    { titre: 'Évaluer', texte: 'Après l’événement, nous faisons le point ensemble pour progresser.' },
  ]
  await payload.create({
    collection: 'pages',
    locale,
    data: {
      cle: 'accueil',
      titre: 'Protéger ceux qui font vibrer le monde.',
      chapeau: 'Sécurité événementielle et accompagnement d’artistes, avec exigence et discrétion.',
      boutonPrincipal: 'Parlons de votre projet',
      aPropos: {
        titre: 'Une équipe à votre écoute',
        texte: 'Black Lion Prod accompagne les professionnels du spectacle et de l’événement. Notre priorité : comprendre votre projet et y répondre avec sérieux, humanité et discrétion.',
      },
      approche,
      appelFinal: 'Chaque grand événement mérite une sécurité à la hauteur.',
      seo: {
        titre: 'Black Lion Prod | Sécurité événementielle et accompagnement d’artistes',
        description: 'Black Lion Prod accompagne artistes, organisateurs et agences : concerts, festivals et événements privés. Décrivez votre projet et demandez un devis.',
      },
      statut: 'publie',
    },
  })
  await payload.create({
    collection: 'pages',
    locale,
    data: {
      cle: 'a-propos',
      titre: 'Une équipe engagée à vos côtés',
      chapeau: 'Black Lion Prod met son sens du service au profit des artistes, des organisateurs et de leurs publics.',
      corps: riche(
        h2('Nos valeurs'),
        p('Écoute, fiabilité et discrétion guident chacune de nos missions.'),
        h2('Notre histoire'),
        p('Texte à fournir par Black Lion Prod : histoire, équipe et qualifications, avec leurs preuves.'),
      ),
      approche,
      seo: {
        titre: 'À propos de Black Lion Prod',
        description: 'Découvrez Black Lion Prod : nos valeurs, notre approche et notre façon de travailler avec les professionnels du spectacle.',
      },
      // À publier une fois l'histoire et les qualifications fournies et prouvées.
      statut: 'relecture',
    },
  })
  for (const [cle, titre] of [
    ['mentions-legales', 'Mentions légales'],
    ['confidentialite', 'Politique de confidentialité'],
    ['cookies', 'Cookies'],
  ] as const) {
    await payload.create({
      collection: 'pages',
      locale,
      data: {
        cle,
        titre,
        corps: riche(p('Texte à fournir par le client et à faire valider par son juriste ou son référent données.')),
        dateMiseAJour: new Date().toISOString(),
        statut: 'brouillon',
      },
    })
  }
}

payload.logger.info('Contenus de départ en place')
process.exit(0)
