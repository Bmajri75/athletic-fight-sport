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
    stages: 'Camps',
    news: 'News',
    articles: 'Articles',
    languageLabel: 'Language',
  },
  home: {
    subtitle: (year: number) => `Combat sports association founded in ${year} 🥊`,
    intro: (disciplines: string) =>
      `${disciplines}: coached sessions led by a certified instructor, open to beginners and experienced fighters alike.`,
    and: 'and',
    ctaStages: 'Our training camps abroad',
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
  stages: {
    listTitle: 'Our training camps abroad',
    listIntro:
      'One-week MMA, BJJ and Muay Thai camps, coached by our certified instructor, with accommodation and meals.',
    listEmpty: 'No camps scheduled at the moment.',
    metaListDescription:
      'MMA, BJJ and Muay Thai training camps abroad by Athletic Fight Sports: training, accommodation, meals and transfers.',
    seeDetails: 'View camp',
    tbc: 'To be confirmed',
    datesLabel: 'Dates',
    locationLabel: 'Location',
    disciplinesLabel: 'Disciplines',
    placesLabel: 'Spots',
    places: (n: number) => `${n} spots`,
    levelLabel: 'Required level',
    from: 'from',
    perPerson: 'per person',
    priceTbc: 'Price to be confirmed',
    deposit: (amount: string, percent: number) => `${percent}% deposit when booking: ${amount}`,
    balance: (days: number) => `Balance due no later than ${days} days before departure.`,
    included: 'Included',
    notIncluded: 'Not included',
    programTitle: 'Day-by-day programme',
    programIndicative: 'Indicative programme, subject to change.',
    day: (n: number) => `Day ${n}`,
    cancellationTitle: 'Cancellation policy',
    faqTitle: 'FAQ',
    book: 'Book now',
    bookingSoon: 'Bookings opening soon',
    bookingSoonText:
      'Bookings are not open yet. Dates and final details will be published here.',
    full: 'Sold out',
    backToList: '← All camps',
  },
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist or has been moved.',
    back: 'Back to home',
  },
}

export default en
