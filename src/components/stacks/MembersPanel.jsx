import { useCallback, useEffect, useState } from 'react';
import { UserPlus, Users, X } from 'lucide-react';
import { loadStackMembers, removeStackMember, shareStack } from '../../services/stackService';

export default function MembersPanel({ stackId, online, onChange }) {
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => {
    if (!online) return;
    try {
      setMembers(await loadStackMembers(stackId));
    } catch (err) {
      setError(err.message);
    }
  }, [stackId, online]);
  useEffect(() => {
    reload();
  }, [reload]);
  const share = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await shareStack(stackId, email, role);
      setEmail('');
      await reload();
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async (member) => {
    if (!window.confirm(`Remove ${member.email} from this stack?`)) return;
    setError('');
    try {
      await removeStackMember(stackId, member.user_id);
      await reload();
      await onChange();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <section className="panel mt-8 p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Users size={19} className="text-[#7bead7]" />
        <h2 className="text-lg font-extrabold">Team access</h2>
      </div>
      <p className="mb-5 text-xs leading-relaxed text-slate-400">
        Share by the email of an existing DevPulse user. Editors can manage saved items; viewers can
        inspect and export.
      </p>
      <form onSubmit={share} className="mb-5 flex flex-col gap-3 sm:flex-row">
        <input
          className="field flex-1"
          type="email"
          required
          disabled={!online || busy}
          placeholder="teammate@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <select
          className="field !w-auto"
          value={role}
          disabled={!online || busy}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
        </select>
        <button type="submit" disabled={!online || busy} className="btn-primary">
          <UserPlus size={16} /> {busy ? 'Sharing…' : 'Share stack'}
        </button>
      </form>
      {error && (
        <p role="alert" className="mb-3 text-xs text-rose-300">
          {error}
        </p>
      )}
      {!online && (
        <p className="mb-3 text-xs text-amber-200">
          Member management requires an internet connection.
        </p>
      )}
      <div className="space-y-2">
        {members.map((member) => (
          <div
            key={member.user_id}
            className="flex items-center justify-between gap-3 rounded-lg bg-[#0b1525] px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-slate-200">{member.email}</p>
              <p className="text-xs capitalize text-slate-500">{member.role}</p>
            </div>
            {member.role !== 'owner' && (
              <button
                onClick={() => remove(member)}
                disabled={!online}
                className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                title="Revoke access"
                aria-label={`Remove ${member.email}`}
              >
                <X size={17} />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
