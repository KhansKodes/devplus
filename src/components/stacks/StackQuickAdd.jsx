import { useState } from 'react';
import { FilePlus2, Plus, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { fetchRepositoryByName } from '../../services/githubApi';
import { saveToStack } from '../../services/stackService';
import { isSafeUrl } from '../../utils/format';

export default function StackQuickAdd({ stackId, online, onAdded }) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [type, setType] = useState('repo');
  const [repoName, setRepoName] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!online) throw new Error('Connect to the internet to add items.');
      let item;
      if (type === 'repo') item = await fetchRepositoryByName(repoName);
      else {
        if (!isSafeUrl(url)) throw new Error('Enter a valid HTTPS or HTTP article URL.');
        item = {
          id: `custom-${Date.now()}`,
          source: 'Custom link',
          title: title.trim(),
          url: url.trim(),
          description: '',
          author: user.email,
          publishedAt: new Date().toISOString(),
          topic: 'research',
          reactions: 0,
        };
      }
      await saveToStack(stackId, type === 'repo' ? 'repo' : 'article', item, user.id);
      setRepoName('');
      setTitle('');
      setUrl('');
      setExpanded(false);
      await onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="mt-9">
      {!expanded ? (
        <button
          onClick={() => setExpanded(true)}
          disabled={!online}
          className="btn-outline !py-2.5"
        >
          <FilePlus2 size={16} /> Add repository or article
        </button>
      ) : (
        <form onSubmit={submit} className="panel max-w-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">Add to this stack</h2>
            <button
              aria-label="Close add form"
              type="button"
              onClick={() => setExpanded(false)}
              className="rounded-lg p-2 hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>
          <div className="mb-4 flex gap-2">
            {[
              ['repo', 'GitHub repository'],
              ['article', 'Article / link'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setType(value)}
                className={`chip ${type === value ? 'chip-selected' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          {type === 'repo' ? (
            <label className="block text-xs font-semibold text-slate-300">
              Repository name
              <input
                className="field mt-2"
                required
                maxLength="180"
                placeholder="facebook/react"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
              />
            </label>
          ) : (
            <div className="grid gap-3">
              <label className="text-xs font-semibold text-slate-300">
                Article title
                <input
                  className="field mt-2"
                  required
                  maxLength="240"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Useful technical reading"
                />
              </label>
              <label className="text-xs font-semibold text-slate-300">
                Link URL
                <input
                  className="field mt-2"
                  required
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/article"
                />
              </label>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-3 text-xs text-rose-300">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || !online} className="btn-primary mt-4 !py-2.5">
            <Plus size={16} />
            {busy ? 'Adding…' : 'Add item'}
          </button>
        </form>
      )}
    </section>
  );
}
