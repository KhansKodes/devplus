import { requestJson } from './http';

const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };

export function cleanRepo(repo) {
  return {
    id: repo.id,
    full_name: repo.full_name,
    name: repo.name,
    description: repo.description || '',
    html_url: repo.html_url,
    stargazers_count: repo.stargazers_count || 0,
    forks_count: repo.forks_count || 0,
    open_issues_count: repo.open_issues_count || 0,
    language: repo.language || 'Other',
    license: repo.license ? { spdx_id: repo.license.spdx_id, name: repo.license.name } : null,
    pushed_at: repo.pushed_at,
    archived: Boolean(repo.archived),
    topics: repo.topics || [],
  };
}

export async function searchRepositories(query, sort = 'best-match', filters = {}) {
  const terms = [query.trim()];
  if (filters.language) terms.push(`language:${filters.language}`);
  if (filters.license) terms.push(`license:${filters.license}`);
  if (Number(filters.minStars) > 0) terms.push(`stars:>=${Math.floor(Number(filters.minStars))}`);
  const params = new URLSearchParams({ q: terms.join(' '), per_page: '18' });
  if (sort !== 'best-match') {
    params.set('sort', sort);
    params.set('order', 'desc');
  }
  const data = await requestJson(`https://api.github.com/search/repositories?${params}`, {
    headers,
  });
  return (data.items || []).map(cleanRepo);
}

export async function searchContributionIssues(languages = ['javascript']) {
  const queries = [...new Set(languages)].slice(0, 2);
  const results = await Promise.allSettled(
    queries.map((language) => {
      const q = `label:"good first issue" state:open is:issue language:${language}`;
      const params = new URLSearchParams({ q, sort: 'updated', order: 'desc', per_page: '6' });
      return requestJson(`https://api.github.com/search/issues?${params}`, { headers });
    }),
  );
  const issues = results.flatMap((result) =>
    result.status === 'fulfilled' ? result.value.items || [] : [],
  );
  if (!issues.length && results.every((result) => result.status === 'rejected'))
    throw results[0].reason;
  return [
    ...new Map(
      issues.map((issue) => [
        issue.id,
        {
          id: issue.id,
          title: issue.title,
          html_url: issue.html_url,
          repo: issue.repository_url?.split('/').slice(-2).join('/') || 'GitHub',
          comments: issue.comments || 0,
          created_at: issue.created_at,
        },
      ]),
    ).values(),
  ].slice(0, 8);
}

export const TOPIC_LANGUAGES = {
  react: 'javascript',
  ai: 'python',
  cloud: 'go',
  cybersecurity: 'python',
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  rust: 'rust',
  devops: 'go',
};

export async function fetchRepositoryByName(fullName) {
  if (!/^[a-z\d_.-]+\/[a-z\d_.-]+$/i.test(fullName.trim())) {
    throw new Error('Enter a repository as owner/repository.');
  }
  const path = fullName.trim().split('/').map(encodeURIComponent).join('/');
  const data = await requestJson(`https://api.github.com/repos/${path}`, { headers });
  return cleanRepo(data);
}
