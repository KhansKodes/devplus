import { memo } from 'react';
import { ArrowUpRight, Code2, GitFork, Scale, Star, CircleDot } from 'lucide-react';
import HealthBadge from '../ui/HealthBadge';
import SaveToStack from '../ui/SaveToStack';
import { number, isSafeUrl } from '../../utils/format';

const RepoCard = memo(function RepoCard({ repo, stacks = [] }) {
  return (
    <article className="panel group flex h-full flex-col p-5 transition hover:border-[#3d6572] hover:bg-[#142138]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="rounded-xl bg-[#243249] p-2.5 text-[#83efdd]">
            <Code2 size={21} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-bold text-white" title={repo.full_name}>
              {repo.full_name}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {repo.language || 'Other'} · {repo.archived ? 'Archived' : 'Public repository'}
            </p>
          </div>
        </div>
        <HealthBadge repo={repo} />
      </div>
      <p className="mb-5 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-400">
        {repo.description || 'No description provided.'}
      </p>
      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <Star size={14} className="text-amber-300" />
          {number(repo.stargazers_count)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <GitFork size={14} />
          {number(repo.forks_count)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CircleDot size={14} />
          {number(repo.open_issues_count)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Scale size={14} />
          {repo.license?.spdx_id || 'No license'}
        </span>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#293950] pt-4">
        {isSafeUrl(repo.html_url) && (
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#76e9d1] hover:text-white"
          >
            Open on GitHub <ArrowUpRight size={14} />
          </a>
        )}
        <SaveToStack type="repo" item={repo} stacks={stacks} />
      </div>
    </article>
  );
});

export default RepoCard;
