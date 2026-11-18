// messages/fr.ts
// Tous les textes du site en français.
// Le fichier anglais (en.ts) doit avoir EXACTEMENT les mêmes clés :
// TypeScript affiche une erreur s'il en manque une.

const fr = {
  meta: {
    title: 'Athletic Fight Sports – Association de MMA, BJJ et Muay Thaï',
    description:
      'Association de sports de combat fondée en 2019, ouverte à toutes et à tous : MMA, BJJ et Muay Thaï avec un instructeur diplômé BPJEPS.',
  },
  nav: {
    stages: 'Stages',
    news: 'Actualités',
    articles: 'Articles',
    languageLabel: 'Langue',
  },
  home: {
    subtitle: (year: number) => `Association de sports de combat fondée en ${year} 🥊`,
    intro: (disciplines: string) =>
      `${disciplines} : des entraînements encadrés par un instructeur diplômé, ouverts aux débutants comme aux confirmés.`,
    and: 'et',
    ctaStages: 'Nos stages à l’étranger',
    ctaArticles: 'Derniers articles',
    ctaNews: 'Actualités',
    facts: {
      foundedLabel: 'Année de création de l’association',
      openValue: 'Pour tous',
      openLabel: 'Ouverte à toutes et à tous, quel que soit le niveau',
      diplomaLabel: 'Instructeur diplômé d’État',
    },
  },
  footer: {
    about: (disciplines: string, year: number) =>
      `Association de sports de combat (${disciplines}) fondée en ${year}, ouverte à toutes et à tous.`,
    navigation: 'Navigation',
    contact: 'Contact',
    rights: 'Tous droits réservés.',
  },
  articles: {
    title: 'Articles MMA & BJJ',
    error: 'Les articles sont momentanément indisponibles.',
    empty: 'Aucun article publié pour le moment.',
  },
  news: {
    title: 'Actualités',
    rssTitle: 'Actualités MMA (Sherdog, en anglais)',
    rssEmpty: 'Le flux d’actualités est momentanément indisponible.',
  },
  stages: {
    listTitle: 'Nos stages à l’étranger',
    listIntro:
      'Des stages de MMA, BJJ et Muay Thaï d’une semaine, encadrés par notre instructeur diplômé, avec hébergement et repas.',
    listEmpty: 'Aucun stage programmé pour le moment.',
    metaListDescription:
      'Stages de MMA, BJJ et Muay Thaï à l’étranger organisés par Athletic Fight Sports : entraînements, hébergement, repas et transferts.',
    seeDetails: 'Voir le stage',
    tbc: 'À confirmer',
    datesLabel: 'Dates',
    locationLabel: 'Lieu',
    disciplinesLabel: 'Disciplines',
    placesLabel: 'Places',
    places: (n: number) => `${n} places`,
    levelLabel: 'Niveau requis',
    from: 'à partir de',
    perPerson: 'par personne',
    priceTbc: 'Prix à confirmer',
    deposit: (amount: string, percent: number) => `Acompte de ${percent} % à la réservation : ${amount}`,
    balance: (days: number) => `Solde à régler au plus tard ${days} jours avant le départ.`,
    included: 'Compris',
    notIncluded: 'Non compris',
    programTitle: 'Programme jour par jour',
    programIndicative: 'Programme indicatif, susceptible d’évoluer.',
    day: (n: number) => `Jour ${n}`,
    cancellationTitle: 'Conditions d’annulation',
    faqTitle: 'Questions fréquentes',
    book: 'Réserver',
    bookingSoon: 'Réservations bientôt ouvertes',
    bookingSoonText:
      'Les réservations ne sont pas encore ouvertes. Les dates et les dernières informations seront publiées ici.',
    full: 'Complet',
    backToList: '← Tous les stages',
  },
  notFound: {
    title: 'Page introuvable',
    text: 'Cette page n’existe pas ou a été déplacée.',
    back: 'Retour à l’accueil',
  },
}

export default fr

// Le "type" des messages est déduit du fichier français
export type Messages = typeof fr
