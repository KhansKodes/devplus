import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import RepoCard from '../components/dashboard/RepoCard';
import SectionHeading from '../components/ui/SectionHeading';
import StateNotice from '../components/ui/StateNotice';
import { useAuth } from '../hooks/useAuth';
import { useStacks } from '../hooks/useStacks';
import { useOfflineCache } from '../hooks/useOfflineCache';
import { searchRepositories } from '../services/githubApi';

const languages = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Go',
  'Rust',
  'Java',
  'C++',
  'C#',
  'PHP',
  'Ruby',
];
const licenses = ['mit', 'apache-2.0', 'gpl-3.0', 'bsd-3-clause', 'mpl-2.0'];

function readSearchFilters(searchParams) {
  return {
    q: searchParams.get('q') || '',
    sort: searchParams.get('sort') || 'best-match',
    language: searchParams.get('language') || '',
    license: searchParams.get('license') || '',
    minStars: searchParams.get('minStars') || '0',
  };
}

export default function ExploreRepos() {
  const { topics } = useAuth();
  const { stacks } = useStacks();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [filters, setFilters] = useState(() => readSearchFilters(searchParams));
  const [applied, setApplied] = useState(() => readSearchFilters(searchParams));
  useEffect(() => {
    if (!initialQuery && topics[0]) {
      setFilters((v) => ({ ...v, q: topics[0] }));
      setApplied((v) => ({ ...v, q: topics[0] }));
    }
  }, [initialQuery, topics]);
  const update = (key, val) => setFilters((v) => ({ ...v, [key]: val }));
  const submit = (event) => {
    event?.preventDefault();
    if (!filters.q.trim()) return;
    const next = { ...filters, q: filters.q.trim() };
    setApplied(next);
    setSearchParams(next, { replace: true });
  };
  const choose = (q) => {
    const next = { ...filters, q };
    setFilters(next);
    setApplied(next);
    setSearchParams(next, { replace: true });
  };
  const key = `repos:${JSON.stringify(applied).toLowerCase()}`;
  const { data, loading, error, fromCache, refresh } = useOfflineCache({
    table: 'cachedRepos',
    key,
    loader: () => searchRepositories(applied.q || 'react', applied.sort, applied),
  });
  return (
    <div className="shell py-12 sm:py-16">
      <SectionHeading
        eyebrow="GITHUB EXPLORER"
        title="Find your next great repository"
        description="Search public open-source projects and narrow results to the tools, licenses and maturity levels you prefer."
      />
      <div className="panel mb-6 p-5 sm:p-6">
        <form onSubmit={submit}>
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search size={19} className="absolute left-4 top-3.5 text-slate-500" />
              <input
                aria-label="Repository search"
                className="field !pl-12"
                type="search"
                required
                placeholder="Try: Next.js, developer tools, machine learning..."
                value={filters.q}
                onChange={(e) => update('q', e.target.value)}
              />
            </div>
            <button className="btn-primary" type="submit">
              <Search size={17} /> Search projects
            </button>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Primary language', key: 'language', options: ['', ...languages] },
              { label: 'Open-source license', key: 'license', options: ['', ...licenses] },
              { label: 'Minimum stars', key: 'minStars', options: ['0', '100', '1000', '10000'] },
              { label: 'Sort by', key: 'sort', options: ['best-match', 'stars', 'updated'] },
            ].map(({ label, key, options }) => (
              <label key={key} className="text-xs font-semibold text-slate-400">
                {label}
                <select
                  value={filters[key]}
                  onChange={(e) => update(key, e.target.value)}
                  className="field mt-2"
                  aria-label={label}
                >
                  {options.map((option) => (
                    <option value={option} key={option}>
                      {option || 'Any'}
                      {key === 'minStars' && option !== '0' ? '+ stars' : ''}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-[#879aae]">
            <SlidersHorizontal size={14} /> Set your filters and press Search to apply them. GitHub
            limits unauthenticated public API requests.
          </p>
        </form>
      </div>
      <div className="mb-7 flex flex-wrap items-center gap-2">
        <Sparkles size={15} className="mr-1 text-[#80edd8]" />
        <span className="mr-2 text-xs font-bold text-slate-400">Your interests</span>
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => choose(t)}
            className={`chip ${t === applied.q ? 'chip-selected' : ''}`}
          >
            #{t}
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">
          Results for <span className="text-[#7cead7]">{applied.q || 'react'}</span>
        </h2>
        <span className="text-xs text-slate-400">
          {fromCache ? 'Cached results' : 'GitHub search'} · {data.length} displayed{' '}
          <button
            onClick={refresh}
            className="ml-2 inline-flex items-center gap-1 text-[#8deedc] hover:underline"
          >
            Refresh <ArrowUpRight size={12} />
          </button>
        </span>
      </div>
      <StateNotice error={error} />
      {loading && !data.length && <p className="muted">Searching GitHub…</p>}
      {!loading && !data.length && !error && (
        <StateNotice empty>
          No repositories found. Try removing some filters or changing your query.
        </StateNotice>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map((repo) => (
          <RepoCard key={repo.id} repo={repo} stacks={stacks} />
        ))}
      </div>
    </div>
  );
}
