const faqs = [
  [
    'Where does DevPulse get its information?',
    'Repository data and contribution issues come from the public GitHub API. Articles are collected from DEV Community and Hacker News through their public APIs.',
  ],
  [
    'How are repository health scores calculated?',
    'DevPulse uses a transparent heuristic based on last push, stars, open issues, license metadata and archive status. It is not a security audit, endorsement or legal opinion.',
  ],
  [
    'Can I customize the dashboard?',
    'Yes. Choose up to six topics and filter news by topic and source. Repository search supports language, license, popularity and sort preferences.',
  ],
  [
    'Can I work without an internet connection?',
    'Previously cached data can be viewed and briefings exported in an already loaded tab. Fresh API requests, account access and changes to shared stacks need connectivity.',
  ],
  [
    'Who can access a Project Stack?',
    'Only members you authorize. Owners can manage everything and share; editors can add or remove saved items; viewers can read and export. Access is enforced by Supabase database policies.',
  ],
];
export default function FAQ() {
  return (
    <section
      id="faq"
      className="shell scroll-mt-24 grid gap-12 py-20 sm:py-24 lg:grid-cols-[.8fr_1.2fr]"
    >
      <div>
        <p className="eyebrow mb-4">GOOD TO KNOW</p>
        <h2 className="text-3xl font-black tracking-[-.04em] sm:text-4xl">
          Answers before
          <br />
          you get started.
        </h2>
        <p className="muted mt-5 max-w-sm">
          Useful context on how DevPulse works, what it does, and how your workspace is protected.
        </p>
      </div>
      <div className="space-y-3">
        {faqs.map(([question, answer]) => (
          <details
            key={question}
            className="group rounded-xl border border-[#263950] bg-[#111e2e] px-5 py-4 open:border-[#508b83]"
          >
            <summary className="cursor-pointer list-none pr-5 text-sm font-bold text-slate-100 marker:hidden">
              {question}
              <span aria-hidden className="float-right text-[#73efda] group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-7 text-slate-400">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
