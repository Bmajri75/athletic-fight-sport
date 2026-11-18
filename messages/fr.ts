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
    news: 'Actualités',
    articles: 'Articles',
    languageLabel: 'Langue',
  },
  home: {
    subtitle: (year: number) => `Association de sports de combat fondée en ${year} 🥊`,
    intro: (disciplines: string) =>
      `${disciplines} : des entraînements encadrés par un instructeur diplômé, ouverts aux débutants comme aux confirmés.`,
    and: 'et',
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
  notFound: {
    title: 'Page introuvable',
    text: 'Cette page n’existe pas ou a été déplacée.',
    back: 'Retour à l’accueil',
  },
}

export default fr

// Le "type" des messages est déduit du fichier français
export type Messages = typeof fr
