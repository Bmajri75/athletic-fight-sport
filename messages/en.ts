// messages/en.ts
// All site texts in English. Must have exactly the same keys as fr.ts.
import type { Messages } from './fr'

const en: Messages = {
  meta: {
    title: 'Athletic Fight Sports – MMA, BJJ & Muay Thai club',
    description:
      'Combat sports association founded in 2019 and open to everyone: MMA, BJJ and Muay Thai with a state-certified (BPJEPS) coach.',
  },
  nav: {
    news: 'News',
    articles: 'Articles',
    languageLabel: 'Language',
  },
  home: {
    subtitle: (year: number) => `Combat sports association founded in ${year} 🥊`,
    intro: (disciplines: string) =>
      `${disciplines}: coached sessions led by a certified instructor, open to beginners and experienced fighters alike.`,
    and: 'and',
    ctaArticles: 'Latest articles',
    ctaNews: 'News',
    facts: {
      foundedLabel: 'Year the association was founded',
      openValue: 'For everyone',
      openLabel: 'Open to everyone, whatever your level',
      diplomaLabel: 'State-certified instructor',
    },
  },
  footer: {
    about: (disciplines: string, year: number) =>
      `Combat sports association (${disciplines}) founded in ${year}, open to everyone.`,
    navigation: 'Navigation',
    contact: 'Contact',
    rights: 'All rights reserved.',
  },
  articles: {
    title: 'MMA & BJJ articles',
    error: 'Articles are temporarily unavailable.',
    empty: 'No articles published yet.',
  },
  news: {
    title: 'News',
    rssTitle: 'MMA news (Sherdog)',
    rssEmpty: 'The news feed is temporarily unavailable.',
  },
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist or has been moved.',
    back: 'Back to home',
  },
}

export default en
