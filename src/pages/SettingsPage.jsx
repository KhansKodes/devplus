import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleUserRound,
  Cpu,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOfflineCache';
import Link from '../components/ui/Link';

export const INTERESTS = [
  { id: 'react', label: 'React', info: 'Frontend & UI' },
  { id: 'javascript', label: 'JavaScript', info: 'Web development' },
  { id: 'typescript', label: 'TypeScript', info: 'Typed web apps' },
  { id: 'python', label: 'Python', info: 'Automation & data' },
  { id: 'ai', label: 'AI & Machine Learning', info: 'Intelligent systems' },
  { id: 'cloud', label: 'Cloud Computing', info: 'Infrastructure' },
  { id: 'cybersecurity', label: 'Cybersecurity', info: 'Security engineering' },
  { id: 'devops', label: 'DevOps', info: 'Cloud native & CI/CD' },
  { id: 'rust', label: 'Rust', info: 'Systems programming' },
];
export default function SettingsPage() {
  const { user, displayName, topics, updateTopics } = useAuth();
  const online = useOnlineStatus();
  const [selection, setSelection] = useState(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const selected = selection ?? topics;
  const toggle = (id) => {
    setStatus('');
    setError('');
    if (selected.includes(id)) {
      if (selected.length > 1) setSelection(selected.filter((t) => t !== id));
    } else if (selected.length < 6) setSelection([...selected, id]);
    else setError('You can select up to six interests.');
  };
  const save = async () => {
    setSaving(true);
    setError('');
    setStatus('');
    try {
      await updateTopics(selected);
      setSelection(null);
      setStatus('Preferences saved. Your dashboard and issue radar will use these topics.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="shell max-w-5xl py-12 sm:py-16">
      <Link
        to="/dashboard/"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#86f3dd]"
      >
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
      <p className="eyebrow mb-3">MAKE IT YOURS</p>
      <h1 className="page-title">Personalize your DevPulse</h1>
      <p className="muted mt-3 max-w-2xl">
        Choose the technologies you follow. Your interests shape your news briefing and
        ready-to-code suggestions.
      </p>
      <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_280px]">
        <section className="panel p-6 sm:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                <Cpu className="text-[#80f0db]" /> Technology interests
              </h2>
              <p className="muted mt-1">Choose between 1 and 6 topics.</p>
            </div>
            <span className="chip chip-selected">{selected.length} / 6 selected</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {INTERESTS.map(({ id, label, info }) => (
              <button
                type="button"
                key={id}
                aria-pressed={selected.includes(id)}
                onClick={() => toggle(id)}
                className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${selected.includes(id) ? 'border-[#4fcfb7] bg-[#173f42] text-white' : 'border-[#304156] bg-[#0d1929] text-slate-300 hover:border-[#64817f]'}`}
              >
                <div>
                  <p className="text-sm font-bold">{label}</p>
                  <p className="mt-1 text-xs text-slate-400">{info}</p>
                </div>
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-md border ${selected.includes(id) ? 'border-[#6ff0d6] bg-[#6ff0d6] text-[#0d2530]' : 'border-[#57677d]'}`}
                >
                  {selected.includes(id) && <Check size={16} />}
                </span>
              </button>
            ))}
          </div>
          {error && (
            <p role="alert" className="error-box mt-5">
              {error}
            </p>
          )}
          {status && (
            <p role="status" className="success-box mt-5">
              {status}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#304056] pt-5">
            <span className="text-xs text-slate-500">Changes affect your feed after saving.</span>
            <button
              onClick={save}
              disabled={!online || saving || !selection}
              className="btn-primary"
            >
              <Save size={16} />
              {saving ? 'Saving…' : 'Save preferences'}
            </button>
          </div>
        </section>
        <aside className="space-y-5">
          <div className="panel p-6">
            <CircleUserRound className="mb-4 text-[#79e8d4]" size={29} />
            <h2 className="mb-2 font-extrabold">Your account</h2>
            <p className="text-sm font-semibold">
              {displayName || user?.user_metadata?.full_name || 'Developer'}
            </p>
            <p className="mt-1 break-all text-xs text-slate-400">{user?.email}</p>
            <div className="mt-4 flex items-center gap-2 border-t border-white/8 pt-4 text-xs text-emerald-300">
              <ShieldCheck size={15} /> Supabase authenticated
            </div>
          </div>
          <div className="rounded-2xl border border-[#2c5858] bg-[#123a3b]/40 p-6">
            <Sparkles className="mb-3 text-[#80e9d3]" />
            <h3 className="font-bold">A feed that feels like yours</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Use the dashboard filters to narrow results by topic, publisher or keywords.
            </p>
            <Link
              to="/dashboard/"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#87eedb]"
            >
              Open dashboard <ChevronRight size={16} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
