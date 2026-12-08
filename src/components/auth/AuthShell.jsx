import { Activity, ArrowUpRight, CodeXml, Layers3, ShieldCheck, Sparkles } from 'lucide-react';
import Link from '../ui/Link';

const highlights = [
  {
    icon: CodeXml,
    title: 'Discover better projects',
    body: 'Repository health and contributions, at a glance.',
  },
  {
    icon: Sparkles,
    title: 'Your signal, not the noise',
    body: 'Tech news tuned to the topics you actually follow.',
  },
  {
    icon: Layers3,
    title: 'Make smarter decisions',
    body: 'Shared stacks, license review and exportable reports.',
  },
];
export default function AuthShell({ title, subtitle, children, mode }) {
  return (
    <div className="shell grid min-h-[calc(100vh-210px)] gap-12 py-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-24 lg:py-16">
      <aside className="order-2 max-w-xl lg:order-1">
        <span className="eyebrow">A BETTER DEVELOPER WORKFLOW</span>
        <h2 className="mt-5 max-w-xl text-4xl font-black leading-tight tracking-[-.04em] sm:text-5xl">
          The ideas are everywhere.
          <br />
          <span className="gradient-text">Find the right ones.</span>
        </h2>
        <p className="muted mt-5 max-w-lg !text-base">
          A focused place to discover open source, save the projects that matter, and turn research
          into real contribution.
        </p>
        <div className="mt-10 space-y-6">
          {highlights.map(({ icon: Icon, title: itemTitle, body }) => (
            <div key={itemTitle} className="flex gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-300/8 text-[#75f0d6]">
                <Icon size={20} />
              </div>
              <div>
                <p className="font-bold text-slate-100">{itemTitle}</p>
                <p className="mt-1 text-sm text-slate-400">{body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-xs text-slate-400">
          <ShieldCheck size={17} className="text-[#7aecd5]" /> Your workspace is private by default.
        </div>
      </aside>
      <section className="order-1 mx-auto w-full max-w-[490px] lg:order-2">
        <div className="rounded-[24px] border border-[#34455d] bg-[#101d30] p-6 shadow-[0_32px_100px_rgba(0,0,0,.3)] sm:p-10">
          <div className="mb-7 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-[#7cecd8] uppercase">
              <Activity size={17} /> DEVPULSE ACCOUNT
            </span>
            <span className="rounded-full bg-white/6 px-3 py-1 text-xs text-slate-400">
              {mode === 'register' ? 'Step 1 of 2' : 'Secure sign in'}
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-[-.04em] text-white sm:text-[36px]">
            {title}
          </h1>
          <p className="muted mt-3">{subtitle}</p>
          {children}
        </div>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#83f2dc]"
        >
          Explore DevPulse first <ArrowUpRight size={14} />
        </Link>
      </section>
    </div>
  );
}
