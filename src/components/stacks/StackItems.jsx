import { ArrowUpRight, FileText, Github, Trash2 } from 'lucide-react';
import HealthBadge from '../ui/HealthBadge';
import { isSafeUrl, number } from '../../utils/format';

export default function StackItems({ items, canEdit, online, onRemove }) {
  const repos = items.filter((item) => item.item_type === 'repo');
  const articles = items.filter((item) => item.item_type === 'article');
  return (
    <section className="mt-10 grid gap-5 lg:grid-cols-2">
      <div className="panel p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <Github size={19} className="text-[#7eead5]" />
          <h2 className="text-lg font-extrabold">
            Saved repositories <span className="text-slate-500">({repos.length})</span>
          </h2>
        </div>
        {!repos.length && (
          <p className="muted">No repositories yet. Find and save projects from Explore.</p>
        )}
        <div className="space-y-3">
          {repos.map((item) => (
            <div key={item.id} className="rounded-xl border border-[#2b3b53] bg-[#0d1727] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.payload.full_name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.payload.language || 'Other'} · {number(item.payload.stargazers_count)}{' '}
                    stars
                  </p>
                </div>
                <HealthBadge repo={item.payload} showScore />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <a
                  href={isSafeUrl(item.payload.html_url) ? item.payload.html_url : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#85ebd8]"
                >
                  Open repository <ArrowUpRight size={13} />
                </a>
                {canEdit && (
                  <button
                    disabled={!online}
                    aria-label={`Remove ${item.payload.full_name}`}
                    onClick={() => onRemove(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="panel p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <FileText size={19} className="text-[#7eead5]" />
          <h2 className="text-lg font-extrabold">
            Reading list <span className="text-slate-500">({articles.length})</span>
          </h2>
        </div>
        {!articles.length && (
          <p className="muted">No articles yet. Save useful reading from your Dashboard.</p>
        )}
        <div className="space-y-3">
          {articles.map((item) => (
            <div key={item.id} className="rounded-xl border border-[#2b3b53] bg-[#0d1727] p-4">
              <p className="mb-2 text-[11px] font-semibold text-[#7de9d5]">{item.payload.source}</p>
              <h3 className="text-sm font-bold">{item.payload.title}</h3>
              <div className="mt-3 flex items-center justify-between">
                <a
                  href={isSafeUrl(item.payload.url) ? item.payload.url : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#85ebd8]"
                >
                  Read article <ArrowUpRight size={13} />
                </a>
                {canEdit && (
                  <button
                    disabled={!online}
                    aria-label={`Remove ${item.payload.title}`}
                    onClick={() => onRemove(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
