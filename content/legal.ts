// content/legal.ts
// ─────────────────────────────────────────────────────────────────────────────
// MODÈLES de pages légales : mentions légales, CGV, politique de confidentialité.
//
//   ⚠️  À FAIRE RELIRE PAR UN PROFESSIONNEL (avocat, juriste, ou fédération /
//       réseau associatif) AVANT D'OUVRIR LES VENTES.  ⚠️
//
// Ces textes sont une base de travail, pas un avis juridique. Les passages
// « [À COMPLÉTER : …] » / « [À VÉRIFIER : …] » sont surlignés en jaune sur le site.
// La version française fait foi ; l'anglais est une traduction informative.
//
// Mise en forme : chaque section = un titre + des paragraphes.
// Un paragraphe qui commence par "• " s'affiche comme un élément de liste.
// ─────────────────────────────────────────────────────────────────────────────
import { site } from '@/config/site'
import type { Locale } from '@/lib/i18n/config'

// Version des CGV, enregistrée avec chaque réservation.
// À CHANGER à chaque modification des CGV (ex. '2027-01').
export const CGV_VERSION = 'brouillon-2026-11-v3'
export const LEGAL_UPDATED = '2026-11-18'

export type LegalKey = 'mentions' | 'cgv' | 'privacy'
export interface LegalSection {
  title: string
  body: string[]
}
export interface LegalDoc {
  title: string
  intro?: string
  sections: LegalSection[]
}

const L = site.legal
const todo = (fr: string) => `[À COMPLÉTER : ${fr}]`
const address = L.address ?? todo('adresse du siège ou de domiciliation')
const director = L.publicationDirector ?? todo('nom du/de la président(e)')
const hostAddress = L.host.address ?? '[À VÉRIFIER : adresse de l’hébergeur sur o2switch.fr]'
const hostPhone = L.host.phone ?? '[À VÉRIFIER : téléphone de l’hébergeur]'
const mediator = L.mediator ?? todo('nom et site du médiateur de la consommation choisi')

const identityFr = [
  `• Dénomination : ${L.name}`,
  `• Forme : ${L.form}`,
  `• N° RNA : ${L.rna} · SIRET : ${L.siret}`,
  `• Siège : ${address}`,
  `• E-mail : ${L.email}`,
]
const identityEn = [
  `• Name: ${L.name}`,
  `• Legal form: non-profit association (French law of 1 July 1901)`,
  `• RNA no.: ${L.rna} · SIRET: ${L.siret}`,
  `• Registered office: ${address}`,
  `• Email: ${L.email}`,
]

// ─── Mentions légales ───────────────────────────────────────────────────────

const mentionsFr: LegalDoc = {
  title: 'Mentions légales',
  sections: [
    { title: 'Éditeur du site', body: identityFr },
    { title: 'Directeur de la publication', body: [director] },
    {
      title: 'Hébergeur',
      body: [`• ${L.host.name}`, `• Adresse : ${hostAddress}`, `• Téléphone : ${hostPhone}`],
    },
    {
      title: 'Propriété intellectuelle',
      body: [
        `Les textes, logos et photos de ce site appartiennent à ${L.name} ou sont utilisés avec l’accord de leurs auteurs. Toute reproduction sans autorisation est interdite.`,
        'Les actualités issues de flux RSS externes restent la propriété de leurs éditeurs respectifs.',
      ],
    },
    {
      title: 'Données personnelles',
      body: ['Le traitement des données personnelles est décrit dans la page « Politique de confidentialité ».'],
    },
  ],
}

const mentionsEn: LegalDoc = {
  title: 'Legal notice',
  sections: [
    { title: 'Publisher', body: identityEn },
    { title: 'Publication director', body: [director] },
    { title: 'Hosting provider', body: [`• ${L.host.name}`, `• Address: ${hostAddress}`, `• Phone: ${hostPhone}`] },
    {
      title: 'Intellectual property',
      body: [
        `Texts, logos and photos on this website belong to ${L.name} or are used with their authors’ permission. Any reproduction without permission is prohibited.`,
        'News from external RSS feeds remains the property of their respective publishers.',
      ],
    },
    { title: 'Personal data', body: ['How personal data is handled is described on the “Privacy policy” page.'] },
  ],
}

// ─── Conditions générales de vente ──────────────────────────────────────────

const cgvFr: LegalDoc = {
  title: 'Conditions générales de vente – Adhésions et séjours sportifs',
  intro: `Version ${CGV_VERSION}. Ces conditions s’appliquent à toute réservation, sur ce site, d’un séjour sportif (« stage ») organisé par l’association pour ses adhérents. En réservant, le participant déclare les avoir lues et acceptées.`,
  sections: [
    {
      title: '1. Organisateur et cadre associatif',
      body: [
        'Les séjours sportifs sont organisés par :',
        ...identityFr,
        'Ils sont organisés par l’association dans le cadre de son objet sportif, à titre occasionnel et au seul profit de ses adhérents. L’association n’est pas une agence de voyage et ne vend pas de voyages au public.',
        '[À VÉRIFIER : conditions de l’exception prévue pour les associations par le Code du tourisme (art. L211-18) — objet non touristique, séjours réservés aux adhérents, à titre occasionnel — et obligations qui restent applicables. À défaut : immatriculation Atout France, garantie financière et assurance de responsabilité civile professionnelle.]',
      ],
    },
    {
      title: '2. Contenu des stages',
      body: [
        'Le programme, les dates, le lieu, le prix et la liste précise de ce qui est compris et non compris figurent sur la page de chaque stage, au moment de la réservation. Ces informations font partie du contrat.',
        'Formule « séjour sportif complet » : entraînements, hébergement, repas et transfert aéroport aller-retour, selon le détail affiché sur la page du stage.',
        'Formule « entraînements seuls » (si proposée) : uniquement les séances d’entraînement.',
        'NE SONT PAS COMPRIS, sauf mention contraire sur la page du stage :',
        '• le billet de transport jusqu’à la destination (avion, bateau, train…) ;',
        '• les sorties et activités sur place ;',
        '• les assurances personnelles (annulation, rapatriement, individuelle accident) ;',
        '• les dépenses personnelles et les frais de formalités (passeport, visa…).',
        'Le programme est indicatif : l’association peut l’adapter (météo, niveau du groupe, sécurité) sans que cela modifie le contenu essentiel du stage.',
      ],
    },
    {
      title: '3. Conditions de participation',
      body: [
        '• Être âgé(e) de 18 ans ou plus à la date du stage.',
        '• Être adhérent(e) de l’association à la date de la réservation (adhésion annuelle ou adhésion « séjours sportifs » en cours de validité, voir article 11). Le participant qui n’est pas adhérent prend l’adhésion « séjours sportifs » lors de la réservation ; elle s’ajoute au prix du séjour.',
        `• Niveau requis : indiqué sur la page du stage. ${todo('préciser si un niveau minimum est exigé')}`,
        `• ${todo('certificat médical de non contre-indication à la pratique des sports de combat : exigé ou non, et à quel moment le fournir')}`,
        '• Respecter les consignes de sécurité des encadrants. L’association peut exclure un participant dont le comportement met en danger les autres, sans remboursement.',
      ],
    },
    {
      title: '4. Réservation',
      body: [
        'La réservation se fait en ligne : formulaire, acceptation des présentes conditions, puis paiement de l’acompte (ou du prix total, voir article 5). Elle est définitive dès la confirmation du paiement, envoyée par e-mail.',
        'Le nombre de places est limité. Une place est bloquée pendant 36 minutes au maximum le temps du paiement ; sans paiement, elle est remise en vente.',
      ],
    },
    {
      title: '5. Prix et paiement',
      body: [
        `Les prix sont indiqués en euros, par personne. ${todo('mention TVA, par ex. « TVA non applicable, art. 261 du CGI » ou autre selon la situation fiscale de l’association')}`,
        '• Acompte : 30 % du prix, payé à la réservation.',
        '• Solde : à payer au plus tard à la date limite indiquée sur la page du stage et dans l’e-mail de confirmation (par défaut 30 jours avant le départ). Un lien de paiement sécurisé est envoyé par e-mail, avec des rappels.',
        '• Réservation après cette date limite : le prix total est payé en une seule fois.',
        'Les paiements sont traités par Stripe (carte bancaire). L’association n’a jamais accès aux numéros de carte.',
        `Solde non payé à la date limite : après relance restée sans réponse, l’association pourra considérer la réservation comme annulée par le participant (article 7). ${todo('confirmer cette règle et le délai de relance')}`,
      ],
    },
    {
      title: '6. Droit de rétractation',
      body: [
        'Conformément à l’article L221-28 12° du Code de la consommation, le droit de rétractation de 14 jours ne s’applique pas aux prestations d’hébergement, de transport, de restauration et de loisirs fournies à une date déterminée.',
        '[À VÉRIFIER : si le stage relève du régime des voyages à forfait, ce sont les règles d’annulation du Code du tourisme (art. L211-14) qui s’appliquent.]',
      ],
    },
    {
      title: '7. Annulation par le participant',
      body: [
        'Toute annulation doit être envoyée par e-mail à l’adresse de l’association. Les frais d’annulation dépendent de la date de réception de la demande :',
        `• ${todo('plus de X jours avant le départ : … (ex. acompte conservé)')}`,
        `• ${todo('entre X et Y jours avant le départ : … % du prix')}`,
        `• ${todo('moins de Y jours avant le départ ou absence : … % du prix')}`,
        'Le participant peut proposer une autre personne remplissant les conditions de participation pour le remplacer, en prévenant l’association au moins 7 jours avant le départ.',
        'Le remboursement éventuel est effectué sur le moyen de paiement utilisé, dans un délai de 14 jours.',
      ],
    },
    {
      title: '8. Annulation ou modification par l’association',
      body: [
        `L’association peut annuler un stage si le nombre minimum de participants (${todo('nombre minimum')}) n’est pas atteint, en prévenant au plus tard ${todo('X jours')} avant le départ, ou en cas de circonstances exceptionnelles et inévitables (catastrophe naturelle, troubles graves, décision des autorités…).`,
        'Dans ces cas, les sommes versées sont intégralement remboursées dans un délai de 14 jours. Les frais engagés par le participant et non compris dans le stage (billet d’avion notamment) ne sont pas remboursés par l’association : il est conseillé de choisir des billets modifiables ou une assurance annulation.',
        'Si un élément essentiel du stage doit être modifié avant le départ, le participant en est informé et peut accepter la modification ou annuler avec remboursement intégral.',
      ],
    },
    {
      title: '9. Assurances',
      body: [
        `L’association est assurée en responsabilité civile auprès de ${todo('nom de l’assureur et n° de contrat — vérifier que les stages à l’étranger sont couverts')}.`,
        'Il est vivement recommandé au participant de souscrire une assurance annulation, rapatriement et individuelle accident couvrant la pratique des sports de combat à l’étranger.',
      ],
    },
    {
      title: '10. Responsabilité et santé',
      body: [
        'Les sports de combat comportent des risques de blessure. Le participant déclare être en bonne santé et apte à leur pratique intensive. Il signale à l’encadrement toute blessure ou problème de santé.',
        'Les sorties et activités non comprises dans le stage se font sous la seule responsabilité du participant et de leurs prestataires.',
        'Le participant est responsable de ses formalités (passeport en cours de validité, visa éventuel, formalités sanitaires) : un défaut de document ne donne lieu à aucun remboursement.',
      ],
    },
    {
      title: '11. Adhésions',
      body: [
        'L’association propose deux adhésions, payables sur ce site :',
        '• Adhésion annuelle – cours toute l’année : 250 €. Elle donne accès aux entraînements du club et aux séjours sportifs.',
        '• Adhésion « séjours sportifs » : 20 €. Elle permet uniquement de participer aux séjours sportifs de l’association.',
        'Chaque adhésion est valable 12 mois à compter du jour du paiement. En cas de renouvellement avant l’échéance, la nouvelle période commence à la fin de la période en cours.',
        'Une adhésion déjà en cours est reconnue avec l’adresse e-mail utilisée lors de l’adhésion. L’adhésion en ligne est réservée aux personnes majeures.',
        'L’adhérent s’engage à respecter les statuts et le règlement intérieur de l’association. [À COMPLÉTER : lien vers les statuts / le règlement intérieur]',
        '[À VÉRIFIER : la cotisation est-elle remboursable (ex. en cas d’annulation du séjour par l’association, ou dans les 14 jours suivant l’adhésion en ligne) ? Préciser la règle.]',
      ],
    },
    {
      title: '12. Données personnelles',
      body: ['Les données collectées lors de l’adhésion et de la réservation sont traitées comme décrit dans la « Politique de confidentialité ».'],
    },
    {
      title: '13. Réclamations et médiation',
      body: [
        `Toute réclamation peut être adressée par e-mail à ${L.email}. L’association s’engage à répondre dans un délai de 30 jours.`,
        `En cas de désaccord persistant, le participant peut recourir gratuitement au médiateur de la consommation : ${mediator}.`,
      ],
    },
    {
      title: '14. Droit applicable',
      body: [
        'Les présentes conditions sont soumises au droit français. La version française fait foi. À défaut d’accord amiable, les tribunaux compétents sont ceux désignés par la loi.',
      ],
    },
  ],
}

const cgvEn: LegalDoc = {
  title: 'Terms and conditions of sale – Memberships and sports stays',
  intro: `Version ${CGV_VERSION}. This English text is a translation provided for information: the French version prevails. These terms apply to any booking on this website of a sports stay (“camp”) organised by the association for its members; by booking, participants confirm they have read and accepted them.`,
  sections: [
    {
      title: '1. Organiser and association framework',
      body: [
        'Sports stays are organised by:',
        ...identityEn,
        'They are organised by the association as part of its sporting purpose, occasionally and solely for its members. The association is not a travel agency and does not sell trips to the public.',
        '[À VÉRIFIER : exception associative du Code du tourisme (art. L211-18), sinon immatriculation Atout France et garantie financière.]',
      ],
    },
    {
      title: '2. What the camp includes',
      body: [
        'The programme, dates, location, price and exact list of what is included and not included are shown on each camp page at the time of booking and form part of the contract.',
        '“Full sports stay” option: training, accommodation, meals and return airport transfer, as detailed on the camp page.',
        '“Training only” option (if offered): training sessions only.',
        'NOT INCLUDED unless stated otherwise on the camp page:',
        '• your travel ticket to the destination (flight, ferry, train…);',
        '• outings and activities on site;',
        '• personal insurance (cancellation, repatriation, personal accident);',
        '• personal expenses and travel formalities (passport, visa…).',
        'The programme is indicative and may be adapted (weather, group level, safety) without changing the essential content of the camp.',
      ],
    },
    {
      title: '3. Who can take part',
      body: [
        '• Participants must be 18 or older on the camp dates.',
        '• Participants must be members of the association when booking (annual membership or current “sports stays” membership, see section 11). Non-members take the “sports stays” membership when booking; it is added to the price of the stay.',
        `• Required level: shown on the camp page. ${todo('niveau minimum')}`,
        `• ${todo('certificat médical : exigé ou non')}`,
        '• Participants must follow the coaches’ safety instructions. Anyone whose behaviour endangers others may be excluded without refund.',
      ],
    },
    {
      title: '4. Booking',
      body: [
        'Booking is made online: form, acceptance of these terms, then payment of the deposit (or full price, see section 5). It is final once payment is confirmed by email.',
        'Places are limited. A place is held for up to 36 minutes during payment; without payment it is released.',
      ],
    },
    {
      title: '5. Price and payment',
      body: [
        `Prices are in euros, per person. ${todo('mention TVA')}`,
        '• Deposit: 30% of the price, paid when booking.',
        '• Balance: due by the deadline shown on the camp page and in the confirmation email (by default 30 days before departure). A secure payment link is sent by email, with reminders.',
        '• Bookings made after that deadline: the full price is paid at once.',
        'Payments are processed by Stripe (card). The association never has access to card numbers.',
        `Unpaid balance at the deadline: after an unanswered reminder, the association may treat the booking as cancelled by the participant (section 7). ${todo('confirmer')}`,
      ],
    },
    {
      title: '6. Right of withdrawal',
      body: [
        'Under article L221-28 12° of the French Consumer Code, the 14-day right of withdrawal does not apply to accommodation, transport, catering and leisure services provided on a specific date.',
        '[À VÉRIFIER : Code du tourisme L211-14 if the package-travel regime applies.]',
      ],
    },
    {
      title: '7. Cancellation by the participant',
      body: [
        'Cancellations must be sent by email to the association. Cancellation fees depend on when the request is received:',
        `• ${todo('plus de X jours avant le départ')}`,
        `• ${todo('entre X et Y jours')}`,
        `• ${todo('moins de Y jours / absence')}`,
        'Participants may transfer their place to another person meeting the participation conditions, by informing the association at least 7 days before departure.',
        'Any refund is made to the original payment method within 14 days.',
      ],
    },
    {
      title: '8. Cancellation or changes by the association',
      body: [
        `The association may cancel a camp if the minimum number of participants (${todo('nombre minimum')}) is not reached, with notice of at least ${todo('X jours')} before departure, or in case of unavoidable and extraordinary circumstances.`,
        'In these cases, all amounts paid are refunded in full within 14 days. Costs incurred by the participant that are not included in the camp (flights in particular) are not refunded by the association: flexible tickets or cancellation insurance are recommended.',
        'If an essential element of the camp must change before departure, participants are informed and may accept the change or cancel with a full refund.',
      ],
    },
    {
      title: '9. Insurance',
      body: [
        `The association holds civil liability insurance with ${todo('assureur et n° de contrat')}.`,
        'Participants are strongly advised to take out cancellation, repatriation and personal accident insurance covering combat sports abroad.',
      ],
    },
    {
      title: '10. Liability and health',
      body: [
        'Combat sports carry a risk of injury. Participants confirm they are in good health and fit for intensive practice, and report any injury or health issue to the coaches.',
        'Outings and activities not included in the camp are under the sole responsibility of the participant and their providers.',
        'Participants are responsible for their travel documents (valid passport, visa if needed, health formalities): missing documents give no right to a refund.',
      ],
    },
    {
      title: '11. Memberships',
      body: [
        'The association offers two memberships, payable on this website:',
        '• Annual membership – classes all year round: €250. It gives access to the club’s training sessions and to the sports stays.',
        '• “Sports stays” membership: €20. It only allows taking part in the association’s sports stays.',
        'Each membership is valid for 12 months from the day of payment. When renewing early, the new period starts at the end of the current one.',
        'A current membership is recognised with the email address used when joining. Online membership is for adults only.',
        'Members agree to comply with the association’s statutes and internal rules. [À COMPLÉTER : lien vers les statuts]',
        '[À VÉRIFIER : règle de remboursement de la cotisation]',
      ],
    },
    { title: '12. Personal data', body: ['Data collected when joining and booking is handled as described in the “Privacy policy”.'] },
    {
      title: '13. Complaints and mediation',
      body: [
        `Complaints can be sent by email to ${L.email}. The association will reply within 30 days.`,
        `If the disagreement persists, consumers may use the consumer mediator free of charge: ${mediator}.`,
      ],
    },
    {
      title: '14. Governing law',
      body: ['These terms are governed by French law. The French version prevails. Failing an amicable agreement, the courts designated by law have jurisdiction.'],
    },
  ],
}

// ─── Politique de confidentialité ───────────────────────────────────────────

const privacyFr: LegalDoc = {
  title: 'Politique de confidentialité',
  sections: [
    { title: 'Responsable du traitement', body: identityFr },
    {
      title: 'Données collectées',
      body: [
        'Lors d’une réservation : prénom, nom, e-mail, téléphone, niveau, discipline principale, confirmation d’avoir 18 ans ou plus, adhésion à l’association, formule choisie, montants payés et historique de paiement.',
        'Lors d’une adhésion : prénom, nom, e-mail, téléphone, type d’adhésion, montant payé et dates de validité. Les adhérents sont inscrits au registre des adhérents de l’association.',
        'Les données de carte bancaire sont saisies directement chez Stripe : l’association n’y a jamais accès.',
      ],
    },
    {
      title: 'Pourquoi et sur quelle base',
      body: [
        '• Gérer la réservation, les paiements et l’organisation du stage (transferts, groupes de niveau) : exécution du contrat.',
        '• Envoyer les e-mails liés à la réservation (confirmation, solde, rappels) : exécution du contrat.',
        '• Conserver les justificatifs comptables : obligation légale.',
        'Aucune donnée n’est vendue ni utilisée pour de la publicité.',
      ],
    },
    {
      title: 'Destinataires et prestataires',
      body: [
        'Les données sont accessibles aux seuls responsables de l’association chargés des stages, et à ses prestataires techniques :',
        '• Stripe (paiement) – Irlande / États-Unis ;',
        '• Supabase (base de données) – serveurs situés à Paris (Union européenne) ;',
        '• Resend (envoi des e-mails) – États-Unis ;',
        `• ${L.host.name} (hébergement du site) – France.`,
        `Les transferts hors de l’Union européenne sont encadrés par les clauses contractuelles types de la Commission européenne ou le cadre UE–États-Unis de protection des données. ${'[À VÉRIFIER : garanties exactes de chaque prestataire]'}`,
        `${todo('si les noms des participants sont transmis à l’hôtel / au club partenaire sur place, l’indiquer ici')}`,
      ],
    },
    {
      title: 'Durée de conservation',
      body: [
        '• Données de réservation : pendant la relation, puis 3 ans après le stage.',
        '• Données d’adhésion : pendant l’adhésion, puis 3 ans après sa fin.',
        '• Pièces comptables (paiements) : 10 ans (obligation légale).',
        '• Paiements abandonnés (réservation non payée) : supprimés au bout de 6 mois. [À METTRE EN PLACE : suppression automatique]',
      ],
    },
    {
      title: 'Cookies',
      body: [
        'Ce site utilise un seul cookie, « NEXT_LOCALE », qui mémorise la langue choisie (1 an). Il est strictement nécessaire au fonctionnement et ne demande donc pas de consentement. Aucun cookie publicitaire ni de mesure d’audience.',
        'La page de paiement Stripe, sur le site de Stripe, utilise ses propres cookies (sécurité, lutte contre la fraude).',
      ],
    },
    {
      title: 'Vos droits',
      body: [
        `Vous pouvez demander l’accès, la rectification, l’effacement ou la portabilité de vos données, ou vous opposer à leur traitement, en écrivant à ${L.email}. Réponse sous un mois.`,
        'Vous pouvez aussi adresser une réclamation à la CNIL (www.cnil.fr).',
      ],
    },
  ],
}

const privacyEn: LegalDoc = {
  title: 'Privacy policy',
  sections: [
    { title: 'Data controller', body: identityEn },
    {
      title: 'Data we collect',
      body: [
        'When you book: first name, last name, email, phone, level, main discipline, confirmation that you are 18 or older, membership of the association, chosen package, amounts paid and payment history.',
        'When joining: first name, last name, email, phone, membership type, amount paid and validity dates. Members are added to the association’s register of members.',
        'Card details are entered directly with Stripe: the association never has access to them.',
      ],
    },
    {
      title: 'Why, and on what legal basis',
      body: [
        '• Managing the booking, payments and camp organisation (transfers, level groups): performance of the contract.',
        '• Sending booking-related emails (confirmation, balance, reminders): performance of the contract.',
        '• Keeping accounting records: legal obligation.',
        'No data is sold or used for advertising.',
      ],
    },
    {
      title: 'Recipients and service providers',
      body: [
        'Data is only accessible to the association members in charge of camps, and to its technical providers:',
        '• Stripe (payments) – Ireland / United States;',
        '• Supabase (database) – servers in Paris (European Union);',
        '• Resend (emails) – United States;',
        `• ${L.host.name} (website hosting) – France.`,
        'Transfers outside the EU rely on the European Commission’s standard contractual clauses or the EU–US Data Privacy Framework. [À VÉRIFIER]',
      ],
    },
    {
      title: 'Retention',
      body: [
        '• Booking data: during the relationship, then 3 years after the camp.',
        '• Membership data: during the membership, then 3 years after it ends.',
        '• Accounting records (payments): 10 years (legal obligation).',
        '• Abandoned payments: deleted after 6 months.',
      ],
    },
    {
      title: 'Cookies',
      body: [
        'This website uses a single cookie, “NEXT_LOCALE”, which remembers your language (1 year). It is strictly necessary and does not require consent. No advertising or analytics cookies.',
        'The Stripe payment page, on Stripe’s website, uses its own cookies (security, fraud prevention).',
      ],
    },
    {
      title: 'Your rights',
      body: [
        `You can request access to, correction, deletion or portability of your data, or object to its processing, by writing to ${L.email}. We reply within one month.`,
        'You can also lodge a complaint with the French data protection authority, the CNIL (www.cnil.fr).',
      ],
    },
  ],
}

export const legalDocs: Record<LegalKey, Record<Locale, LegalDoc>> = {
  mentions: { fr: mentionsFr, en: mentionsEn },
  cgv: { fr: cgvFr, en: cgvEn },
  privacy: { fr: privacyFr, en: privacyEn },
}
