import { useMemo, useState } from 'react';
import { ArrowUpRight, GitPullRequest, Layers3, Newspaper, Radio, Sparkles } from 'lucide-react';
import Link from '../components/ui/Link';
import SectionHeading from '../components/ui/SectionHeading';
import StateNotice from '../components/ui/StateNotice';
import NewsCard from '../components/dashboard/NewsCard';
import IssueRadar from '../components/dashboard/IssueRadar';
import FeedFilters from '../components/dashboard/FeedFilters';
import { useAuth } from '../hooks/useAuth';
import { useBookmarks } from '../hooks/useBookmarks';
import { useStacks } from '../hooks/useStacks';
import { useOfflineCache } from '../hooks/useOfflineCache';
import { fetchTechNews } from '../services/newsApi';

export default function Dashboard() {
  const { user, displayName, topics } = useAuth();
  const { stacks } = useStacks();
  const bookmarks = useBookmarks();
  const [tab, setTab] = useState('latest');
  const [topic, setTopic] = useState('all');
  const [source, setSource] = useState('all');
  const [text, setText] = useState('');
  const feed = useOfflineCache({
    table: 'cachedNews',
    key: `news:${topics.join(',')}`,
    loader: () => fetchTechNews(topics),
  });
  const articles = useMemo(
    () =>
      (tab === 'bookmarked' ? bookmarks : feed.data).filter(
        (item) =>
          (topic === 'all' || item.topic === topic) &&
          (source === 'all' || item.source === source) &&
          (!text.trim() ||
            `${item.title} ${item.description}`.toLowerCase().includes(text.trim().toLowerCase())),
      ),
    [tab, bookmarks, feed.data, topic, source, text],
  );
  const name = displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'developer';
  return (
    <div className="shell pb-12 pt-12 sm:pt-16">
      <section className="relative mb-9 overflow-hidden rounded-[26px] border border-[#365258] bg-[linear-gradient(110deg,#12383e,#10283a_60%,#15223a)] px-6 py-9 sm:px-9">
        <span className="absolute -right-10 -top-16 size-72 rounded-full bg-teal-300/5 blur-3xl" />
        <p className="eyebrow mb-4">
          <Sparkles size={14} className="mr-1 inline" /> YOUR PERSONAL DEVELOPER HUB
        </p>
        <h1 className="text-3xl font-black tracking-[-.045em] sm:text-4xl">
          Welcome back, {name}
          <span className="text-[#81f1d8]">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-[#adbfcb]">
          Fresh stories, promising repositories and contribution opportunities — all focused on your
          interests.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {topics.map((t) => (
            <span
              key={t}
              className="rounded-full border border-emerald-200/20 bg-emerald-300/8 px-3 py-1 text-[11px] font-bold text-[#a3eedf]"
            >
              #{t}
            </span>
          ))}
          <Link to="/settings/" className="px-2 text-xs font-bold text-[#8ff6e1] hover:underline">
            + Edit interests
          </Link>
        </div>
      </section>
      <div className="mb-12 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Newspaper, value: feed.data.length, label: 'Curated news stories', to: '#feed' },
          { icon: Radio, value: topics.length, label: 'Your tracked topics', to: '/settings/' },
          { icon: Layers3, value: stacks.length, label: 'Project stacks', to: '/stacks/' },
        ].map(({ icon: Icon, value, label, to }) => (
          <Link
            to={to}
            key={label}
            className="panel flex items-center gap-4 p-5 transition hover:border-[#47776f]"
          >
            <span className="rounded-xl bg-[#1f3b42] p-3 text-[#7bead8]">
              <Icon size={22} />
            </span>
            <div>
              <p className="text-2xl font-extrabold">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
            <ArrowUpRight size={15} className="ml-auto text-slate-500" />
          </Link>
        ))}
      </div>
      <section id="feed" className="scroll-mt-28">
        <SectionHeading
          eyebrow="YOUR SIGNAL, YOUR WAY"
          title="Personalized tech briefing"
          description="Real articles from DEV Community and Hacker News, curated around your technology choices."
          action={
            <Link to="/explore/" className="btn-small">
              Explore GitHub <ArrowUpRight size={15} />
            </Link>
          }
        />
        <FeedFilters
          topics={topics}
          tab={tab}
          setTab={setTab}
          bookmarks={bookmarks.length}
          topic={topic}
          setTopic={setTopic}
          source={source}
          setSource={setSource}
          text={text}
          setText={setText}
        />
        {feed.fromCache && tab === 'latest' && (
          <p className="mb-4 text-xs text-amber-300">
            Displaying cached articles while fresh results are unavailable.
          </p>
        )}
        {tab === 'latest' && <StateNotice error={feed.error} />}
        {feed.loading && tab === 'latest' && !feed.data.length && (
          <p className="muted">Loading your stories…</p>
        )}
        {!articles.length && !feed.loading && (
          <StateNotice empty>
            No stories matched the selected filters. Try a different topic, source or keyword.
          </StateNotice>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {articles.slice(0, 18).map((article) => (
            <NewsCard key={article.id} article={article} stacks={stacks} />
          ))}
        </div>
      </section>
      <div className="mt-12 rounded-2xl border border-[#2f484d] bg-[#102a32]/50 p-5 sm:flex sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <GitPullRequest className="shrink-0 text-[#7aedd9]" />
          <div>
            <p className="font-bold">Ready to contribute?</p>
            <p className="mt-1 text-sm text-slate-400">
              Explore beginner-friendly GitHub issues filtered by your interests.
            </p>
          </div>
        </div>
        <a href="#contribution-radar" className="btn-outline mt-4 !py-2.5 sm:mt-0">
          View opportunities <ArrowUpRight size={15} />
        </a>
      </div>
      <div id="contribution-radar" className="scroll-mt-28">
        <IssueRadar topics={topics} />
      </div>
    </div>
  );
}
