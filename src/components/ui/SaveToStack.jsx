import { useState } from 'react';
import { BookmarkPlus, Check, LoaderCircle } from 'lucide-react';
import Link from '../ui/Link';
import { useAuth } from '../../hooks/useAuth';
import { getStackRole } from '../../hooks/useStacks';
import { useOnlineStatus } from '../../hooks/useOfflineCache';
import { saveToStack } from '../../services/stackService';

export default function SaveToStack({ type, item, stacks = [] }) {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const editable = stacks.filter((stack) =>
    ['owner', 'editor'].includes(getStackRole(stack, user?.id)),
  );
  const save = async (stackId) => {
    setBusy(true);
    setFeedback('');
    try {
      await saveToStack(stackId, type, item, user.id);
      setOpen(false);
      setFeedback('Saved');
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setBusy(false);
    }
  };
  if (!user)
    return (
      <Link to="/login/" className="btn-small">
        <BookmarkPlus size={14} /> Sign in to save
      </Link>
    );
  return (
    <div className="relative">
      <button
        disabled={!online || busy}
        onClick={() => setOpen((previous) => !previous)}
        className="btn-small"
      >
        {busy ? (
          <LoaderCircle size={14} className="animate-spin" />
        ) : feedback === 'Saved' ? (
          <Check size={14} />
        ) : (
          <BookmarkPlus size={14} />
        )}
        {feedback === 'Saved' ? 'Saved' : 'Save to Stack'}
      </button>
      {open && (
        <div className="absolute right-0 bottom-full z-30 mb-2 w-60 rounded-xl border border-[#34445c] bg-[#162238] p-2 shadow-2xl">
          <p className="px-2 pb-2 text-xs font-semibold text-slate-300">Choose a stack</p>
          {editable.length ? (
            editable.map((stack) => (
              <button
                key={stack.id}
                onClick={() => save(stack.id)}
                className="w-full truncate rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10"
              >
                {stack.name}
              </button>
            ))
          ) : (
            <p className="px-2 pb-2 text-xs text-slate-400">
              No editable stacks.{' '}
              <Link className="text-[#74ecd5]" to="/stacks/">
                Create one
              </Link>
              .
            </p>
          )}
        </div>
      )}
      {feedback && feedback !== 'Saved' && (
        <p role="alert" className="absolute z-30 mt-1 w-56 rounded-lg bg-rose-900 p-2 text-xs">
          {feedback}
        </p>
      )}
    </div>
  );
}
