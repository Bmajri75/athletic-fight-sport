// lib/rss.ts
// Récupère un flux RSS avec le fetch natif de Next.js, puis le lit avec fast-xml-parser.
// (On n'utilise plus "rss-to-json", qui embarquait une version vulnérable d'axios.)
import { XMLParser } from 'fast-xml-parser';

// Structure d'un article RSS affiché sur le site
export interface RssArticle {
  title: string;
  excerpt: string;
  link: string;
  pubDate: string;
}

// Structure brute d'un <item> dans le XML
interface RssItem {
  title?: string;
  description?: string;
  link?: string;
  pubDate?: string;
}

export async function fetchRssArticles(url: string): Promise<RssArticle[]> {
  try {
    // revalidate: 3600 = Next.js garde le flux en cache 1 heure
    const response = await fetch(url, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = await response.text();

    const parser = new XMLParser({ processEntities: true });
    const data = parser.parse(xml);

    // Un flux avec un seul article renvoie un objet au lieu d'un tableau
    const rawItems = data?.rss?.channel?.item ?? [];
    const items: RssItem[] = Array.isArray(rawItems) ? rawItems : [rawItems];

    return items.map((item) => ({
      title: cleanHtml(String(item.title ?? '')),
      excerpt: cleanHtml(String(item.description ?? '')).substring(0, 200) + '...',
      link: String(item.link ?? ''),
      pubDate: item.pubDate ?? new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error fetching RSS:', error);
    return [];
  }
}

function cleanHtml(text: string): string {
  return text
    .replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .trim();
}
