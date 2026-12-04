import { AlertCircle, Inbox } from 'lucide-react';
export default function StateNotice({ error, empty, children }) {
  if (error)
    return (
      <div
        role="alert"
        className="mb-5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200"
      >
        <AlertCircle size={17} className="mt-0.5 shrink-0" />
        {error}
      </div>
    );
  if (empty)
    return (
      <div className="panel-soft flex flex-col items-center gap-3 py-12 text-center text-slate-400">
        <Inbox size={25} />
        <p className="text-sm">{children || 'No results found.'}</p>
      </div>
    );
  return null;
}
