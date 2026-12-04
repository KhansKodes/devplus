import {
  BookOpen,
  ChartNoAxesCombined,
  CodeXml,
  GitPullRequest,
  Layers3,
  ShieldCheck,
} from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';

const features = [
  {
    icon: CodeXml,
    number: '01',
    title: 'GitHub discovery',
    description:
      'Explore real repositories, filter by language, license, popularity and freshness, and open the source in a click.',
  },
  {
    icon: ChartNoAxesCombined,
    number: '02',
    title: 'Repository health',
    description:
      'Understand maintenance activity, popularity, issues, archived status and licensing through a transparent 0–100 heuristic score.',
  },
  {
    icon: BookOpen,
    number: '03',
    title: 'Tech news that fits',
    description:
      'Stay current with DEV Community and Hacker News, personalized to the tools and topics you actually care about.',
  },
  {
    icon: GitPullRequest,
    number: '04',
    title: 'Contribution radar',
    description:
      'Spot open issues tagged good first issue in languages connected to your interests, then jump straight into GitHub.',
  },
  {
    icon: Layers3,
    number: '05',
    title: 'Collaborative stacks',
    description:
      'Save repositories and articles into focused collections, add teammates and manage owner, editor and viewer access.',
  },
  {
    icon: ShieldCheck,
    number: '06',
    title: 'Technical briefings',
    description:
      'Compare languages and repository signals, surface license-mix warnings, and download a review-ready PDF.',
  },
];

export default function FeatureGrid() {
  return (
    <section id="features" className="shell scroll-mt-28 py-20 sm:py-28">
      <SectionHeading
        eyebrow="ONE FOCUSED WORKSPACE"
        title="Everything you need to build with confidence"
        description="DevPulse brings discovery, evaluation, research and collaboration into a single developer-first workflow."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map(({ icon: Icon, number, title, description }) => (
          <article
            key={number}
            className="panel group p-7 transition duration-300 hover:-translate-y-1 hover:border-[#4f8d88] hover:shadow-[0_15px_55px_rgba(16,132,131,.09)]"
          >
            <div className="mb-7 flex items-start justify-between">
              <div className="flex size-12 items-center justify-center rounded-xl border border-[#406c66]/40 bg-[#1b3a41] text-[#74ecd5]">
                <Icon size={23} />
              </div>
              <span className="font-mono text-xs text-[#5d7186]">/{number}</span>
            </div>
            <h3 className="mb-3 text-lg font-extrabold tracking-tight text-white">{title}</h3>
            <p className="text-sm leading-7 text-slate-400">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
