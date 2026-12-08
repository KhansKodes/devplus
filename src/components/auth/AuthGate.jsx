import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function AuthGate({ children }) {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();

  if (loading) {
    return (
      <div className="shell flex min-h-[65vh] items-center justify-center">
        <div className="panel px-8 py-6 text-sm text-slate-300" role="status">
          Verifying your session…
        </div>
      </div>
    );
  }

  if (!user) {
    const next = `${pathname}${search}`;
    return <Navigate to={`/login/?next=${encodeURIComponent(next)}`} replace />;
  }

  return children ?? <Outlet />;
}
