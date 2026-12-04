import { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function AuthGate({ children }) {
  const { user, loading } = useAuth();
  useEffect(() => {
    if (!loading && !user) {
      const next = window.location.pathname + window.location.search;
      window.location.replace(`/login/?next=${encodeURIComponent(next)}`);
    }
  }, [user, loading]);
  if (loading || !user)
    return (
      <div className="shell flex min-h-[65vh] items-center justify-center">
        <div className="panel px-8 py-6 text-sm text-slate-300" role="status">
          Verifying your session…
        </div>
      </div>
    );
  return children;
}
