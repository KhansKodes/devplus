import { useEffect, useState } from 'react';
import { ArrowUpRight, GitPullRequest, MessageCircle, SlidersHorizontal } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import StateNotice from '../ui/StateNotice';
import { useOfflineCache } from '../../hooks/useOfflineCache';
import { searchContributionIssues, TOPIC_LANGUAGES } from '../../services/githubApi';

export default function IssueRadar({ topics }) {
  const languages = [...new Set(topics.map((topic) => TOPIC_LANGUAGES[topic] || 'javascript'))];
  const [language, setLanguage] = useState('');
  useEffect(() => {
    if (language && !languages.includes(language)) setLanguage('');
  }, [topics.join(',')]);
  const selection = language ? [language] : languages.slice(0, 2);
  const { data, loading, error, fromCache, refresh } = useOfflineCache({
    table: 'cachedRepos',
    key: `issues:${selection.join(',')}`,
    loader: () => searchContributionIssues(selection),
  });
  return (
    <section className="mt-12">
      <SectionHeading
        eyebrow="READY TO CODE"
        title="Contribution radar"
        description="Live open good-first-issue opportunities in languages matching your interests."
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <SlidersHorizontal size={16} className="text-[#8aeed9]" /> Preferred language
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="field !w-auto"
            aria-label="Issue language"
          >
            <option value="">Top matching languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>
        <button onClick={refresh} className="text-xs font-bold text-[#80eed9] hover:underline">
          Refresh issue search
        </button>
      </div>
      {fromCache && <p className="mb-3 text-xs text-amber-300">Showing cached opportunities.</p>}
      <StateNotice error={error} />
      {loading && !data.length && <p className="muted">Scanning open GitHub issues…</p>}
      {!loading && !data.length && !error && (
        <StateNotice empty>
          No matching good-first-issues were found for these languages.
        </StateNotice>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((issue) => (
          <a
            key={issue.id}
            href={issue.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="panel-soft group flex items-start gap-3 p-4 transition hover:border-[#568b89]"
          >
            <span className="rounded-lg bg-[#1c4548] p-2.5 text-[#81efdb]">
              <GitPullRequest size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs text-slate-500">{issue.repo}</p>
              <h3 className="line-clamp-2 text-sm font-semibold text-slate-100 group-hover:text-[#7debd8]">
                {issue.title}
              </h3>
              <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                <MessageCircle size={12} />
                {issue.comments} comments
              </p>
            </div>
            <ArrowUpRight
              size={17}
              className="shrink-0 text-slate-500 group-hover:text-[#7debd8]"
            />
          </a>
        ))}
      </div>
    </section>
  );
}
