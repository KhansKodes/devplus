import { useState } from 'react';
import { Pencil, Save, X } from 'lucide-react';
import { updateStack } from '../../services/stackService';

export default function StackEditor({ stack, onUpdated, online }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(stack.name);
  const [description, setDescription] = useState(stack.description || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await updateStack(stack.id, { name: name.trim(), description: description.trim() });
      setEditing(false);
      await onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  if (!editing)
    return (
      <button onClick={() => setEditing(true)} disabled={!online} className="btn-small">
        <Pencil size={14} /> Edit details
      </button>
    );
  return (
    <form
      onSubmit={save}
      className="panel mb-7 grid gap-3 p-5 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
    >
      <label className="text-xs text-slate-400">
        Name
        <input
          required
          maxLength="100"
          className="field mt-1"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <label className="text-xs text-slate-400">
        Description
        <input
          maxLength="600"
          className="field mt-1"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn-primary !px-3">
          <Save size={15} />
        </button>
        <button type="button" onClick={() => setEditing(false)} className="btn-outline !px-3">
          <X size={16} />
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-rose-300 sm:col-span-3">
          {error}
        </p>
      )}
    </form>
  );
}
