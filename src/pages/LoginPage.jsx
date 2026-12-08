import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';
import { configured, supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import AuthShell from '../components/auth/AuthShell';
import Link from '../components/ui/Link';

function safeNext(searchParams) {
  const next = searchParams.get('next') || '/dashboard/';
  return next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')
    ? next
    : '/dashboard/';
}

export default function LoginPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = safeNext(searchParams);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!loading && user) navigate(nextPath, { replace: true });
  }, [loading, user, nextPath, navigate]);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!configured || !navigator.onLine)
        throw new Error('Sign in requires configured Supabase and internet access.');
      const { error: authError } = await supabase.auth.signInWithPassword(form);
      if (authError) throw authError;
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
      setBusy(false);
    }
  };
  const reset = async () => {
    setError('');
    setMessage('');
    if (!form.email.trim())
      return setError('Enter your email address to receive a password reset link.');
    if (!configured || !navigator.onLine)
      return setError('A connection and Supabase configuration are required.');
    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(form.email.trim(), {
        redirectTo: `${window.location.origin}/reset-password/`,
      });
      if (resetError) throw resetError;
      setMessage('If the address is registered, a password-reset email will arrive shortly.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell
      title="Welcome back, builder."
      subtitle="Your repositories, research and community insights are waiting."
      mode="login"
    >
      <form onSubmit={submit} className="mt-8 space-y-5">
        <label className="auth-label">
          Email address
          <div className="input-icon">
            <Mail size={17} />
            <input
              type="email"
              autoComplete="email"
              required
              placeholder="alex@example.com"
              value={form.email}
              onChange={(e) => setForm((v) => ({ ...v, email: e.target.value }))}
            />
          </div>
        </label>
        <label className="auth-label">
          Password
          <div className="input-icon">
            <LockKeyhole size={17} />
            <input
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm((v) => ({ ...v, password: e.target.value }))}
            />
          </div>
        </label>
        <div className="flex justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={reset}
            className="text-xs font-semibold text-[#89eedc] hover:underline"
          >
            Forgot password?
          </button>
        </div>
        {error && (
          <p role="alert" className="error-box">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="success-box">
            {message}
          </p>
        )}
        {!configured && (
          <p role="status" className="error-box">
            Supabase credentials are missing. Configure the .env file to enable sign in.
          </p>
        )}
        <button disabled={busy || !configured} className="btn-primary w-full" type="submit">
          {busy ? 'Signing in…' : 'Sign in to workspace'} <ArrowRight size={17} />
        </button>
        <p className="pt-3 text-center text-sm text-slate-400">
          New to DevPulse?{' '}
          <Link to="/register/" className="font-bold text-[#81f0d9] hover:underline">
            Create account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
