import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Braces,
  CircleDot,
  Code2,
  GitBranch,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import Link from '../components/ui/Link';
import HealthPreview from '../components/landing/HealthPreview';
import FeatureGrid from '../components/landing/FeatureGrid';
import Workflow from '../components/landing/Workflow';
import FAQ from '../components/landing/FAQ';

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 right-0 h-[640px] w-[700px] bg-[radial-gradient(ellipse_at_center,rgba(24,173,151,.16),transparent_65%)]" />
        <div className="shell relative grid gap-12 py-18 lg:grid-cols-[1fr_.94fr] lg:items-center lg:gap-14 lg:py-26">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(3.3rem,5vw,5.65rem)] font-black leading-[1.05] tracking-[-.065em] text-white">
              Discover better code. <span className="gradient-text">Build what matters.</span>
            </h1>
            <p className="mt-7 max-w-xl text-[16px] leading-8 text-[#a5b3c3] sm:text-lg">
              The workspace for developers who want to find great open-source projects, understand
              what makes them healthy, follow relevant tech news and contribute with purpose.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/register/" className="btn-primary px-7">
                Create your free workspace <ArrowRight size={17} />
              </Link>
              <a href="#features" className="btn-outline">
                Explore features <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#93a7b8]">
              <span className="flex items-center gap-2">
                <BadgeCheck size={15} className="text-[#70eacb]" /> Built for real workflows
              </span>
              <span className="flex items-center gap-2">
                <Code2 size={15} className="text-[#70eacb]" /> Live GitHub data
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#70eacb]" /> Private workspaces
              </span>
            </div>
          </div>
          <HealthPreview />
        </div>
      </section>
      <section className="border-y border-white/8 bg-[#0d1827]/80">
        <div className="shell grid gap-4 py-6 text-center text-xs font-bold tracking-[.14em] text-[#90a8b8] uppercase sm:grid-cols-4">
          <span className="flex items-center justify-center gap-2">
            <Search size={16} className="text-[#70e9d4]" /> DISCOVER
          </span>
          <span className="flex items-center justify-center gap-2">
            <CircleDot size={16} className="text-[#70e9d4]" /> EVALUATE
          </span>
          <span className="flex items-center justify-center gap-2">
            <GitBranch size={16} className="text-[#70e9d4]" /> CONTRIBUTE
          </span>
          <span className="flex items-center justify-center gap-2">
            <Braces size={16} className="text-[#70e9d4]" /> COLLABORATE
          </span>
        </div>
      </section>
      <FeatureGrid />
      <section className="shell grid gap-12 py-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-20 lg:py-18">
        <div>
          <p className="eyebrow mb-4">REAL SIGNALS. CLEAR DECISIONS.</p>
          <h2 className="text-3xl font-black tracking-[-.045em] sm:text-4xl">
            Know more than the <span className="gradient-text">star count.</span>
          </h2>
          <p className="muted mt-5 !text-base">
            DevPulse helps you look beyond popularity. Review activity and licensing, compare
            projects side-by-side and identify contribution-ready opportunities without juggling
            tabs.
          </p>
          <div className="mt-7 space-y-3 text-sm text-[#bdcbd5]">
            <p className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 shrink-0 text-[#72ebd6]" size={17} /> Transparent 0–100
              health indicators
            </p>
            <p className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 shrink-0 text-[#72ebd6]" size={17} /> Language
              distribution and issue charts
            </p>
            <p className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 shrink-0 text-[#72ebd6]" size={17} /> License-mix
              warnings and downloadable PDF briefings
            </p>
          </div>
        </div>
        <div className="panel p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-100">Project evaluation snapshot</span>
            <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[10px] font-bold text-emerald-300">
              EXAMPLE DATA
            </span>
          </div>
          <div className="space-y-4">
            {[
              ['UI component library', 89, 'Thriving', 'emerald'],
              ['Developer CLI toolkit', 67, 'Maintenance Mode', 'amber'],
              ['Legacy framework', 21, 'High Risk', 'rose'],
            ].map(([name, score, label, tone]) => (
              <div className="rounded-xl border border-[#2b3c51] bg-[#0c1727] p-4" key={name}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <strong className="text-sm">{name}</strong>
                  <span
                    className={`text-xs font-bold ${tone === 'emerald' ? 'text-emerald-300' : tone === 'amber' ? 'text-amber-300' : 'text-rose-300'}`}
                  >
                    {score}/100
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#253349]">
                  <div
                    className="h-full rounded-full bg-[#64e7d0]"
                    style={{ width: `${score}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400">{label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-[#768a9e]">
            Illustrative repositories and scores; no live project is being represented.
          </p>
        </div>
      </section>
      <Workflow />
      <FAQ />
      <section className="shell pb-6">
        <div className="relative overflow-hidden rounded-[28px] border border-[#3b857b]/50 bg-[linear-gradient(110deg,#153d41,#102c3a_52%,#141e35)] px-7 py-14 text-center sm:px-16 sm:py-18">
          <Zap size={25} className="mx-auto mb-5 text-[#76f3d7]" />
          <h2 className="mx-auto max-w-2xl text-3xl font-black tracking-[-.04em] sm:text-5xl">
            Your next great idea deserves a better starting point.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#b9cbd2]">
            Sign up, follow the technologies you love, and build a developer workspace that works
            the way you do.
          </p>
          <Link to="/register/" className="btn-primary mt-8 px-7">
            Start with DevPulse <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
