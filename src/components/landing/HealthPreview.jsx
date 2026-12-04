import { useMemo, useState } from 'react';
import { Activity, CircleDot, GitBranch, Star } from 'lucide-react';
import { getHealthScore } from '../../utils/healthScore';

const samples = [
  { name: 'pulse-labs / engine', stars: 14800, issues: 18, days: 3, license: 'MIT' },
  { name: 'community / toolkit', stars: 1600, issues: 51, days: 155, license: 'Apache-2.0' },
  { name: 'legacy / core', stars: 380, issues: 78, days: 620, license: null },
];
const tone = { green: 'text-[#76ebd1]', amber: 'text-amber-300', red: 'text-rose-300' };

export default function HealthPreview() {
  const [selected, setSelected] = useState(0);
  const [days, setDays] = useState(samples[0].days);
  const sample = samples[selected];
  const repo = useMemo(
    () => ({
      stargazers_count: sample.stars,
      open_issues_count: sample.issues,
      license: sample.license && { spdx_id: sample.license },
      pushed_at: new Date(Date.now() - days * 86400000).toISOString(),
      archived: false,
    }),
    [sample, days],
  );
  const health = getHealthScore(repo);
  const pick = (index) => {
    setSelected(index);
    setDays(samples[index].days);
  };
  return (
    <div className="relative rounded-[28px] border border-[#354558] bg-[#121e31] p-5 shadow-[0_35px_100px_rgba(0,0,0,.42)] sm:p-7">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-300 uppercase">
          <Activity size={17} className="text-[#65e5ce]" />
          Live health analyzer
        </div>
        <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-300">
          INTERACTIVE DEMO
        </span>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {samples.map((item, index) => (
          <button
            key={item.name}
            onClick={() => pick(index)}
            className={`rounded-lg border px-2.5 py-2 text-[11px] transition ${selected === index ? 'border-[#62dfce] bg-[#194747] text-[#9ef7e2]' : 'border-[#303e55] text-slate-400 hover:text-white'}`}
          >
            {item.name.split(' / ')[0]}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-[1fr_145px] sm:items-center">
        <div>
          <p className="mb-2 text-xs text-slate-400">Repository health score</p>
          <p className={`text-6xl font-extrabold tracking-tighter ${tone[health.tone]}`}>
            {health.score}
            <span className="text-2xl text-slate-500">/100</span>
          </p>
          <p className={`mt-2 text-sm font-semibold ${tone[health.tone]}`}>● {health.label}</p>
          <p className="mt-3 text-xs text-slate-500">
            Signal-based health, updated as you adjust activity.
          </p>
        </div>
        <div
          className="relative mx-auto flex size-36 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(#6cebd3 ${health.score * 3.6}deg, #28364b 0)` }}
        >
          <div className="flex size-29 flex-col items-center justify-center rounded-full bg-[#121e31]">
            <GitBranch className="mb-1 text-[#67e6ce]" size={22} />
            <span className="text-xs text-slate-400">Activity</span>
            <span className="text-sm font-bold text-white">{days} days</span>
          </div>
        </div>
      </div>
      <div className="my-6 grid grid-cols-3 divide-x divide-[#2d4052] rounded-xl border border-[#2b394d] bg-[#0a1526] py-4 text-center">
        <div>
          <Star size={15} className="mx-auto mb-1 text-amber-300" />
          <strong className="text-sm">{sample.stars.toLocaleString()}</strong>
          <p className="text-[11px] text-slate-500">Stars</p>
        </div>
        <div>
          <CircleDot size={15} className="mx-auto mb-1 text-[#67e6ce]" />
          <strong className="text-sm">{sample.issues}</strong>
          <p className="text-[11px] text-slate-500">Issues</p>
        </div>
        <div>
          <GitBranch size={15} className="mx-auto mb-1 text-indigo-300" />
          <strong className="text-sm">{sample.license || 'None'}</strong>
          <p className="text-[11px] text-slate-500">License</p>
        </div>
      </div>
      <label htmlFor="activity-slider" className="mb-3 flex justify-between text-xs text-slate-300">
        <span>Days since last push</span>
        <strong>{days}d</strong>
      </label>
      <input
        id="activity-slider"
        aria-label="Days since last repository push"
        type="range"
        min="1"
        max="730"
        value={days}
        onChange={(event) => setDays(Number(event.target.value))}
        className="w-full accent-[#63e8d1]"
      />
      <p className="mt-2 text-[11px] text-slate-500">
        Demo data · scores are heuristic indicators, not audits.
      </p>
    </div>
  );
}
