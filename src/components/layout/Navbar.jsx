import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import Link from '../ui/Link';
import { useAuth } from '../../hooks/useAuth';
import { useOnlineStatus } from '../../hooks/useOfflineCache';

const menu = [
  { href: '/dashboard/', title: 'Overview' },
  { href: '/explore/', title: 'Explore repositories' },
  { href: '/stacks/', title: 'Project Stacks' },
  { href: '/settings/', title: 'My interests' },
];
const marketingLinks = [
  { href: '/#features', title: 'Features' },
  { href: '/#workflow', title: 'How it works' },
  { href: '/#faq', title: 'FAQ' },
];

export default function Navbar({ marketing = false }) {
  const { user, displayName, logout } = useAuth();
  const online = useOnlineStatus();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [error, setError] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const links = marketing ? marketingLinks : menu;
  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);
  const signOut = async () => {
    try {
      setError('');
      await logout();
      navigate('/', { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#08111e]/93 backdrop-blur-2xl">
      <div className="shell flex h-[76px] items-center justify-between gap-5">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="DevPulse home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#6af4d4] text-[#081b27] shadow-[0_0_35px_rgba(74,239,201,.13)]">
            <Activity size={23} strokeWidth={2.8} />
          </span>
          <span className="text-[22px] font-black tracking-[-.045em] text-white">
            dev<span className="text-[#70f1d4]">pulse</span>
            <span className="ml-0.5 text-[#6ff5d5]">.</span>
          </span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {links.map(({ href, title }) => (
            <Link
              key={href}
              to={href}
              className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${!marketing && pathname.startsWith(href) ? 'bg-white/7 text-[#85f2dd]' : 'text-[#98aabd] hover:bg-white/5 hover:text-white'}`}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <span
            className={`flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-semibold ${online ? 'border-emerald-400/15 bg-emerald-400/6 text-emerald-300' : 'border-amber-400/30 bg-amber-400/9 text-amber-200'}`}
          >
            <span
              className={`size-1.5 rounded-full ${online ? 'bg-emerald-400' : 'bg-amber-400'}`}
            />
            {online ? 'All systems online' : 'Offline mode'}
          </span>
          {!user ? (
            <>
              <Link
                to="/login/"
                className="px-3 text-[13px] font-semibold text-slate-200 hover:text-white"
              >
                Sign in
              </Link>
              <Link to="/register/" className="btn-primary !px-4 !py-2.5">
                Get started <ArrowRight size={15} />
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl border border-[#2c3c53] bg-[#112136] px-2.5 py-1.5 text-sm text-slate-100"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#2c514f] text-xs font-extrabold text-[#82f3db]">
                  {(displayName || user.email || '?').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-28 truncate">
                  {displayName || user.email?.split('@')[0]}
                </span>
                <ChevronDown size={14} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 rounded-xl border border-[#304156] bg-[#132238] p-3 shadow-2xl">
                  <p className="truncate px-2 py-2 text-xs text-slate-400">{user.email}</p>
                  <Link
                    to="/settings/"
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-white/6"
                  >
                    Account & interests
                  </Link>
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-200 hover:bg-rose-400/10"
                    onClick={signOut}
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <button
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-white/12 p-2 text-slate-100 lg:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav
          aria-label="Mobile"
          className="shell flex flex-col gap-1 border-t border-white/8 py-4 lg:hidden"
        >
          {links.map(({ href, title }) => (
            <Link
              to={href}
              key={href}
              className="rounded-lg px-3 py-3 text-sm font-medium text-slate-200 hover:bg-white/6"
            >
              {title}
            </Link>
          ))}
          <span className="px-3 py-2 text-xs text-slate-400">
            {online ? '● Online' : '● Offline'}
            {user ? ` · ${displayName || user.email}` : ''}
          </span>
          {user ? (
            <button
              onClick={signOut}
              className="rounded-lg px-3 py-2 text-left text-sm text-rose-300"
            >
              Sign out
            </button>
          ) : (
            <div className="flex gap-3 py-2">
              <Link to="/login/" className="btn-outline flex-1">
                Sign in
              </Link>
              <Link to="/register/" className="btn-primary flex-1">
                Create account
              </Link>
            </div>
          )}
        </nav>
      )}
      {error && (
        <p role="alert" className="shell pb-2 text-sm text-rose-300">
          {error}
        </p>
      )}
    </header>
  );
}
