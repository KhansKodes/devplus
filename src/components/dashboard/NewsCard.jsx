import { memo, useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, Heart } from 'lucide-react';
import SaveToStack from '../ui/SaveToStack';
import { useAuth } from '../../hooks/useAuth';
import { date, number } from '../../utils/format';

function getBookmarks(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

const NewsCard = memo(function NewsCard({ article, stacks = [] }) {
  const { user } = useAuth();
  const key = `devpulse:bookmarks:${user?.id || 'guest'}`;
  const [bookmarked, setBookmarked] = useState(() =>
    getBookmarks(key).some((item) => item.url === article.url),
  );
  useEffect(() => {
    setBookmarked(getBookmarks(key).some((item) => item.url === article.url));
  }, [key, article.url]);
  const toggle = () => {
    const current = getBookmarks(key);
    const next = bookmarked
      ? current.filter((item) => item.url !== article.url)
      : [...current, article];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setBookmarked(!bookmarked);
      window.dispatchEvent(new Event('devpulse:bookmarks'));
    } catch {
      /* private browsing or blocked storage */
    }
  };
  return (
    <article className="panel flex h-full flex-col p-5 transition hover:border-[#395765]">
      <div className="mb-3 flex items-center justify-between gap-2 text-xs">
        <span className="rounded-full bg-[#253b46] px-2.5 py-1 font-bold text-[#78ead4]">
          {article.source}
        </span>
        <span className="text-slate-500">{date(article.publishedAt)}</span>
      </div>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group mb-2 text-base font-bold leading-snug text-white hover:text-[#7eeed9]"
      >
        {article.title}
        <ArrowUpRight
          size={14}
          className="ml-1 inline opacity-0 transition group-hover:opacity-100"
        />
      </a>
      <p className="mb-5 line-clamp-2 min-h-9 text-xs leading-relaxed text-slate-400">
        {article.description || `From ${article.author} · A fresh perspective on ${article.topic}.`}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#293950] pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Heart size={13} />
          {number(article.reactions)}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
            className={`rounded-lg p-2 ${bookmarked ? 'bg-[#1b534e] text-[#73ead3]' : 'text-slate-400 hover:bg-white/10'}`}
          >
            <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
          <SaveToStack type="article" item={article} stacks={stacks} />
        </div>
      </div>
    </article>
  );
});

export default NewsCard;
