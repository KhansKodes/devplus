import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { configured, supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import AuthShell from '../components/auth/AuthShell';
import Link from '../components/ui/Link';

export default function RegisterPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!loading && user && !busy && !success) navigate('/dashboard/', { replace: true });
  }, [loading, user, busy, success, navigate]);
  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const fullName = form.name.trim().replace(/\s+/g, ' ');
    if (fullName.length < 2 || fullName.length > 100)
      return setError('Enter your full name (2–100 characters).');
    if (form.password.length < 8) return setError('Use a password with at least 8 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (!configured || !navigator.onLine)
      return setError('Registration requires configured Supabase and an internet connection.');
    setBusy(true);
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: form.email.trim().toLowerCase(),
        password: form.password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/login/`,
        },
      });
      if (authError) throw authError;
      // Require a separate login even when email confirmation is disabled.
      if (data.session) await supabase.auth.signOut();
      setSuccess(true);
      setForm({ name: '', email: '', password: '', confirm: '' });
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell
      title="Your developer journey starts here."
      subtitle="Create an account, pick your technologies, and turn open-source noise into signal."
      mode="register"
    >
      {success ? (
        <div
          role="status"
          className="rounded-2xl border border-emerald-400/30 bg-emerald-400/8 p-6"
        >
          <CheckCircle2 className="mb-4 text-emerald-300" size={32} />
          <h2 className="text-lg font-bold">Registration received</h2>
          <p className="muted mt-2">
            If email confirmation is enabled, check your inbox first. Then sign in with your email
            and password.
          </p>
          <Link className="btn-primary mt-6 w-full" to="/login/">
            Continue to sign in <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="auth-label">
            Full name
            <div className="input-icon">
              <UserRound size={17} />
              <input
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                placeholder="Alex Morgan"
                value={form.name}
                onChange={update('name')}
              />
            </div>
          </label>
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
                onChange={update('email')}
              />
            </div>
          </label>
          <label className="auth-label">
            Password
            <div className="input-icon">
              <LockKeyhole size={17} />
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                placeholder="At least 8 characters"
                value={form.password}
                onChange={update('password')}
              />
            </div>
          </label>
          <label className="auth-label">
            Confirm password
            <div className="input-icon">
              <LockKeyhole size={17} />
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={update('confirm')}
              />
            </div>
          </label>
          {error && (
            <p role="alert" className="error-box">
              {error}
            </p>
          )}
          {!configured && (
            <p role="status" className="error-box">
              Supabase credentials are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to
              enable registration.
            </p>
          )}
          <button disabled={busy || !configured} className="btn-primary mt-2 w-full" type="submit">
            {busy ? 'Creating your account…' : 'Create account'} <ArrowRight size={17} />
          </button>
          <p className="pt-3 text-center text-sm text-slate-400">
            Already a member?{' '}
            <Link className="font-bold text-[#81f0d9] hover:underline" to="/login/">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
