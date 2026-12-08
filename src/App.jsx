import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import AuthGate from './components/auth/AuthGate';
import AppLayout from './components/layout/AppLayout';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const PasswordResetPage = lazy(() => import('./pages/PasswordResetPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ExploreRepos = lazy(() => import('./pages/ExploreRepos'));
const ProjectStacks = lazy(() => import('./pages/ProjectStacks'));
const StackDetail = lazy(() => import('./pages/StackDetail'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const PAGE_TITLES = {
  '/': 'DevPulse | Open-source intelligence for developers',
  '/register': 'Create account | DevPulse',
  '/login': 'Sign in | DevPulse',
  '/reset-password': 'Reset password | DevPulse',
  '/dashboard': 'Developer dashboard | DevPulse',
  '/explore': 'Explore repositories | DevPulse',
  '/stacks': 'Project Stacks | DevPulse',
  '/stacks/detail': 'Stack details | DevPulse',
  '/settings': 'Settings & interests | DevPulse',
};

function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
    document.title = PAGE_TITLES[normalized] || 'DevPulse';

    if (hash) {
      const targetId = hash.slice(1);
      const timer = setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function RouteFallback() {
  return (
    <div className="shell flex min-h-[60vh] items-center justify-center">
      <div className="panel px-8 py-6 text-sm text-slate-300" role="status">
        Loading workspace…
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RouteEffects />
        <AppLayout>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/reset-password" element={<PasswordResetPage />} />

              <Route element={<AuthGate />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/explore" element={<ExploreRepos />} />
                <Route path="/stacks" element={<ProjectStacks />} />
                <Route path="/stacks/detail" element={<StackDetail />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppLayout>
      </AuthProvider>
    </BrowserRouter>
  );
}
