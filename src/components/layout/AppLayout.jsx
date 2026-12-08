import { WifiOff } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { useOnlineStatus } from '../../hooks/useOfflineCache';

export default function AppLayout({ children, marketing }) {
  const online = useOnlineStatus();
  const { pathname } = useLocation();
  const isMarketing = marketing ?? pathname === '/';

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar marketing={isMarketing} />
      {!online && (
        <div
          role="status"
          className="border-b border-amber-500/25 bg-amber-500/10 py-2 text-center text-xs font-semibold text-amber-200"
        >
          <WifiOff size={14} className="mr-2 inline" />
          Offline · viewing cached data where available. Edits require a connection.
        </div>
      )}
      <main className="flex-1">{children}</main>
      <footer className="mt-20 border-t border-white/8 bg-[#080f1b]">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-8 text-xs text-[#8292a7]">
          <span>
            <span className="font-bold text-[#b9d9e2]">devpulse.</span> © {new Date().getFullYear()}{' '}
            · Built for developers, by design.
          </span>
          <span>GitHub · DEV Community · Hacker News · Open-source data</span>
        </div>
      </footer>
    </div>
  );
}
