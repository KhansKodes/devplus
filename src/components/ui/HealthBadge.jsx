import { memo } from 'react';
import { getHealthScore } from '../../utils/healthScore';

const tones = {
  green: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  amber: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  red: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
};

const HealthBadge = memo(function HealthBadge({ repo, showScore = true }) {
  const health = getHealthScore(repo);
  return (
    <span
      title="Heuristic activity, popularity, issue pressure and license indicator"
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tones[health.tone]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {showScore && `${health.score}/100 · `}
      {health.label}
    </span>
  );
});

export default HealthBadge;
