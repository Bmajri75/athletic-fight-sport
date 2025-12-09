// lib/rss.ts
import { parse } from 'rss-to-json';

// Interface TypeScript pour définir la structure d'un article RSS
// Cela remplace le "any" qui causait l'erreur
interface RssArticle {
  title: string;
  excerpt: string;
  link: string;
  pubDate: string;
}

// Interface pour un item brut du flux RSS
interface RssItem {
  title?: string;
  description?: string;
  link?: string;
  published?: string;
  pubDate?: string;
  [key: string]: unknown; // Permet d'autres propriétés inconnues
}

export async function fetchRssArticles(url: string): Promise<RssArticle[]> {
  try {
    const response = await parse(url);

    // On cast les items en RssItem[] au lieu de any
    return (response.items as RssItem[]).map((item) => ({
      title: cleanHtml(item.title || ''),
      excerpt: cleanHtml(item.description || '').substring(0, 200) + '...',
      link: item.link || '',
      pubDate: item.published || item.pubDate || new Date().toISOString(),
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
