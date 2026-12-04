import { requestJson } from './http';
import { isSafeUrl } from '../utils/format';

async function fromDev(topic) {
  const params = new URLSearchParams({ tag: topic, per_page: '7' });
  const data = await requestJson(`https://dev.to/api/articles?${params}`);
  return data
    .filter((item) => isSafeUrl(item.url))
    .map((item) => ({
      id: `dev-${item.id}`,
      source: 'DEV Community',
      title: item.title,
      url: item.url,
      description: item.description || '',
      author: item.user?.name || 'Contributor',
      publishedAt: item.published_at,
      topic,
      reactions: item.public_reactions_count || 0,
    }));
}

async function fromHN(topic) {
  const params = new URLSearchParams({ query: topic, tags: 'story', hitsPerPage: '7' });
  const data = await requestJson(`https://hn.algolia.com/api/v1/search?${params}`);
  return (data.hits || [])
    .filter((item) => item.title && isSafeUrl(item.url))
    .map((item) => ({
      id: `hn-${item.objectID}`,
      source: 'Hacker News',
      title: item.title,
      url: item.url,
      description: '',
      author: item.author || 'Community',
      publishedAt: item.created_at,
      topic,
      reactions: item.points || 0,
    }));
}

export async function fetchTechNews(topics = ['react']) {
  const requests = topics.slice(0, 6).flatMap((topic) => [fromDev(topic), fromHN(topic)]);
  const results = await Promise.allSettled(requests);
  const articles = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
  if (!articles.length && results.every((result) => result.status === 'rejected'))
    throw results[0].reason;
  return [...new Map(articles.map((article) => [article.url, article])).values()]
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 24);
}
