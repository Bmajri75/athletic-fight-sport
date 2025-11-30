// lib/rss.ts
import { parse } from 'rss-to-json'

export async function fetchRssArticles(url: string) {
  try {
    const response = await parse(url)
    return response.items.map((item: any) => ({
      title: item.title,
      excerpt: item.description,
      link: item.link,
      pubDate: item.pubDate,
    }))
  } catch (error) {
    console.error('Error fetching RSS:', error)
    return []
  }
}
