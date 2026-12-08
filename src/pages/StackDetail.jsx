import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import Link from '../components/ui/Link';
import StackEditor from '../components/stacks/StackEditor';
import StackItems from '../components/stacks/StackItems';
import StackQuickAdd from '../components/stacks/StackQuickAdd';
import LicensePanel from '../components/stacks/LicensePanel';
import MembersPanel from '../components/stacks/MembersPanel';
import StateNotice from '../components/ui/StateNotice';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOfflineCache';
import { getStackRole } from '../hooks/useStacks';
import { fetchStackDetail, removeSavedItem } from '../services/stackService';
import { exportStackBriefing } from '../services/pdfExportService';
import { messageOf } from '../utils/format';

const StackCharts = lazy(() => import('../components/stacks/StackCharts'));

export default function StackDetail() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const { user } = useAuth();
  const online = useOnlineStatus();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    if (!id) {
      setDetail(null);
      setLoading(false);
      setError('No stack was selected. Open a stack from Project Stacks.');
      return;
    }
    try {
      setDetail(await fetchStackDetail(id, user.id, online));
    } catch (err) {
      if (['PGRST116', '42501'].includes(err.code) || [401, 403].includes(err.status))
        setDetail(null);
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, [id, user?.id, online]);
  useEffect(() => {
    reload();
  }, [reload]);
  const remove = async (itemId) => {
    if (!window.confirm('Remove this saved item from the stack?')) return;
    setError('');
    try {
      await removeSavedItem(itemId, id, user.id);
      await reload();
    } catch (err) {
      setError(messageOf(err));
    }
  };
  if (loading && !detail)
    return (
      <div className="shell py-20">
        <p className="muted">Loading stack details…</p>
      </div>
    );
  if (!detail)
    return (
      <div className="shell py-20">
        <StateNotice error={error || 'Stack not found or not cached locally.'} />
        <Link className="text-[#7bead5]" to="/stacks/">
          ← Back to stacks
        </Link>
      </div>
    );
  const { stack, items } = detail;
  const role = getStackRole(stack, user.id);
  const canEdit = ['owner', 'editor'].includes(role);
  const repos = items.filter((item) => item.item_type === 'repo').map((item) => item.payload);
  const countArticles = items.filter((item) => item.item_type === 'article').length;
  return (
    <div className="shell py-12 sm:py-16">
      <Link
        to="/stacks/"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#7ae8d3]"
      >
        <ArrowLeft size={15} /> Back to all stacks
      </Link>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">TECHNICAL WORKSPACE · {role.toUpperCase()}</p>
          <h1 className="page-title">{stack.name}</h1>
          <p className="muted mt-3">{stack.description || 'No description provided.'}</p>
          <p className="mt-3 text-xs text-slate-500">
            {repos.length} repositories · {countArticles} articles · {items.length} saved items
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/explore/" className="btn-outline !py-2.5">
            <ExternalLink size={16} /> Find repositories
          </Link>
          <button onClick={() => exportStackBriefing(stack, items)} className="btn-primary !py-2.5">
            <Download size={16} /> Export briefing PDF
          </button>
        </div>
      </div>
      {role === 'owner' && <StackEditor stack={stack} online={online} onUpdated={reload} />}
      <StateNotice error={error} />
      <Suspense
        fallback={<div className="panel-soft p-6 text-sm text-slate-400">Loading charts…</div>}
      >
        <StackCharts repos={repos} />
      </Suspense>
      <LicensePanel repos={repos} />
      {canEdit && <StackQuickAdd stackId={id} online={online} onAdded={reload} />}
      <StackItems items={items} canEdit={canEdit} online={online} onRemove={remove} />
      {role === 'owner' && <MembersPanel stackId={id} online={online} onChange={reload} />}
      <p className="mt-6 text-xs text-slate-500">
        Charts and health scores use saved repository snapshots. Refresh repository data via a new
        search and save to update signals. A PDF can be exported offline from cached stack details.
      </p>
    </div>
  );
}
