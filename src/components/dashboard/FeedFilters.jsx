import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import Link from '../ui/Link';

export default function FeedFilters({
  topics,
  tab,
  setTab,
  bookmarks,
  topic,
  setTopic,
  source,
  setSource,
  text,
  setText,
}) {
  return (
    <div className="panel mb-6 flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('latest')}
            className={`chip ${tab === 'latest' ? 'chip-selected' : ''}`}
          >
            For you
          </button>
          <button
            onClick={() => setTab('bookmarked')}
            className={`chip ${tab === 'bookmarked' ? 'chip-selected' : ''}`}
          >
            Saved articles ({bookmarks})
          </button>
        </div>
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <SlidersHorizontal size={15} className="text-[#7aeed5]" /> Personalized feed controls
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_2fr]">
        <label className="text-xs font-semibold text-slate-400">
          <span className="mb-2 block">Technology</span>
          <select
            aria-label="Filter by technology"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="field"
          >
            <option value="all">All interests</option>
            {topics.map((name) => (
              <option value={name} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-400">
          <span className="mb-2 block">Source</span>
          <select
            className="field"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            aria-label="Filter by source"
          >
            <option value="all">All sources</option>
            <option value="DEV Community">DEV Community</option>
            <option value="Hacker News">Hacker News</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-400">
          <span className="mb-2 block">Search headlines</span>
          <span className="relative block">
            <Search size={17} className="absolute left-3 top-3.5 text-slate-500" />
            <input
              className="field !pl-10"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Keywords, frameworks, ideas..."
              aria-label="Search article headlines"
            />
          </span>
        </label>
      </div>
      <p className="flex items-center gap-2 text-xs text-[#869db0]">
        <Filter size={13} /> Change your interests anytime from{' '}
        <Link className="font-bold text-[#83edd9] hover:underline" to="/settings/">
          My interests
        </Link>
        .
      </p>
    </div>
  );
}
