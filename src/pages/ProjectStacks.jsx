import { useState } from 'react';
import { ArrowRight, Layers3, Plus, Trash2 } from 'lucide-react';
import Link from '../components/ui/Link';
import SectionHeading from '../components/ui/SectionHeading';
import StateNotice from '../components/ui/StateNotice';
import { useAuth } from '../hooks/useAuth';
import { getStackRole, useStacks } from '../hooks/useStacks';
import { createStack, deleteStack } from '../services/stackService';

export default function ProjectStacks() {
  const { user } = useAuth();
  const { stacks, loading, error, online, refresh } = useStacks();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    setActionError('');
    try {
      await createStack(name, description);
      setName('');
      setDescription('');
      setShowForm(false);
      await refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (stack) => {
    if (!window.confirm(`Permanently delete "${stack.name}" and its saved items?`)) return;
    setActionError('');
    try {
      await deleteStack(stack.id, user.id);
      await refresh();
    } catch (err) {
      setActionError(err.message);
    }
  };
  return (
    <div className="shell py-12 sm:py-16">
      <SectionHeading
        eyebrow="ORGANIZE YOUR WORK"
        title="Project Stacks"
        description="Create collections of repositories and articles for team research and technical briefings."
        action={
          <button disabled={!online} onClick={() => setShowForm(!showForm)} className="btn-primary">
            <Plus size={16} /> New stack
          </button>
        }
      />
      {showForm && (
        <form
          onSubmit={create}
          className="panel mb-8 grid gap-4 p-6 md:grid-cols-[1fr_2fr_auto] md:items-end"
        >
          <label className="text-xs font-semibold text-slate-300">
            Stack name
            <input
              className="field mt-2"
              maxLength="100"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Modern AI toolkit"
            />
          </label>
          <label className="text-xs font-semibold text-slate-300">
            Description
            <input
              className="field mt-2"
              maxLength="600"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you evaluating?"
            />
          </label>
          <button type="submit" disabled={busy || !online} className="btn-primary">
            {busy ? 'Creating…' : 'Create stack'}
          </button>
        </form>
      )}
      <StateNotice error={actionError || error} />
      {loading && <p className="muted">Loading your stacks…</p>}
      {!loading && stacks.length === 0 && (
        <StateNotice empty>
          Your workspace is empty. Create a stack to start collecting research.
        </StateNotice>
      )}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {stacks.map((stack) => {
          const role = getStackRole(stack, user.id);
          return (
            <article
              key={stack.id}
              className="panel flex min-h-56 flex-col p-6 transition hover:border-[#4b7773]"
            >
              <div className="mb-5 flex items-start justify-between">
                <span className="rounded-xl bg-[#1c4346] p-3 text-[#7cebd7]">
                  <Layers3 size={22} />
                </span>
                <span className="chip capitalize">{role}</span>
              </div>
              <h2 className="text-lg font-bold">{stack.name}</h2>
              <p className="muted mt-2 line-clamp-2">
                {stack.description || 'No description provided.'}
              </p>
              <div className="mt-auto flex items-center justify-between gap-2 pt-6">
                <Link
                  to={`/stacks/detail/?id=${stack.id}`}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#7bead6] hover:text-white"
                >
                  Open stack <ArrowRight size={15} />
                </Link>
                {role === 'owner' && (
                  <button
                    disabled={!online}
                    aria-label={`Delete ${stack.name}`}
                    title="Delete stack"
                    onClick={() => remove(stack)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {!online && (
        <p className="mt-5 text-xs text-amber-200">
          Stacks are read-only offline; previously synchronized details can still be viewed and
          exported.
        </p>
      )}
    </div>
  );
}
