import { useCallback, useEffect, useRef, useState } from 'react';
import { safeCacheRead, safeCacheWrite } from '../lib/db';
import { messageOf } from '../utils/format';

export function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

export function useOfflineCache({ table, key, loader, enabled = true }) {
  const online = useOnlineStatus();
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ data: [], loading: true, error: '', fromCache: false });
  useEffect(() => {
    let active = true;
    if (!enabled) {
      setState({ data: [], loading: false, error: '', fromCache: false });
      return;
    }
    setState((old) => ({ ...old, loading: true, error: '' }));
    (async () => {
      const cached = await safeCacheRead(table, key);
      if (cached && active)
        setState({ data: cached.data, loading: online, error: '', fromCache: true });
      if (!online) {
        if (active)
          setState({
            data: cached?.data || [],
            loading: false,
            error: cached ? '' : 'You are offline and no cached results are available yet.',
            fromCache: Boolean(cached),
          });
        return;
      }
      try {
        const data = await loaderRef.current();
        await safeCacheWrite(table, { key, data, fetchedAt: Date.now() });
        if (active) setState({ data, loading: false, error: '', fromCache: false });
      } catch (error) {
        if (active)
          setState({
            data: cached?.data || [],
            loading: false,
            error: cached ? `${messageOf(error)} Showing cached results.` : messageOf(error),
            fromCache: Boolean(cached),
          });
      }
    })();
    return () => {
      active = false;
    };
  }, [table, key, online, enabled, revision]);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  return { ...state, online, refresh };
}
