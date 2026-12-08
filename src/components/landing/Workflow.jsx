import { ArrowDownRight, Check, LockKeyhole, SlidersHorizontal, Terminal } from 'lucide-react';
import Link from '../ui/Link';

const steps = [
  {
    number: '01',
    title: 'Make your account',
    body: 'Create a private workspace using your name, email and password. Confirm your email if required by your project settings.',
    icon: LockKeyhole,
  },
  {
    number: '02',
    title: 'Choose your interests',
    body: 'Pick technologies such as React, AI, cloud, Python or cybersecurity. You can change your interests at any time.',
    icon: SlidersHorizontal,
  },
  {
    number: '03',
    title: 'Discover your signal',
    body: 'Review a tailored news feed and contribution radar. Search and filter repositories by your own criteria.',
    icon: Terminal,
  },
  {
    number: '04',
    title: 'Save, compare, ship',
    body: 'Build Project Stacks, collaborate with teammates, view charts and export evidence-backed briefings.',
    icon: Check,
  },
];
export default function Workflow() {
  return (
    <section
      id="workflow"
      className="scroll-mt-24 border-y border-white/8 bg-[#0c1828]/70 py-20 sm:py-24"
    >
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow mb-4">HOW DEVPULSE WORKS</p>
            <h2 className="max-w-2xl text-3xl font-black tracking-[-.04em] sm:text-4xl">
              Less searching. <span className="gradient-text">More building.</span>
            </h2>
            <p className="muted mt-4 max-w-xl">
              A simple onboarding flow designed for the way developers actually work.
            </p>
          </div>
          <Link to="/register/" className="btn-outline">
            Create your workspace <ArrowDownRight size={16} />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map(({ number, icon: Icon, title, body }) => (
            <div
              className="relative rounded-2xl border border-[#2e3d54] bg-[#111e30] p-6"
              key={number}
            >
              <div className="mb-7 flex items-center justify-between">
                <span className="font-mono text-2xl font-extrabold text-[#66e6d1]">{number}</span>
                <Icon size={20} className="text-[#829db0]" />
              </div>
              <h3 className="mb-2 font-extrabold text-white">{title}</h3>
              <p className="text-sm leading-7 text-slate-400">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
