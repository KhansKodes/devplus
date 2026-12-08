import { useState } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import Link from '../components/ui/Link';
import { configured, supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';

export default function PasswordResetPage() {
  const { user, loading } = useAuth();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Password must contain at least 8 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: form.password });
      if (updateError) throw updateError;
      await supabase.auth.signOut();
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell
      mode="login"
      title="Set a new password."
      subtitle="Complete your recovery with a secure new password."
    >
      {success ? (
        <div className="success-box mt-8">
          <CheckCircle2 size={24} className="mb-3" />
          <p>Password updated successfully.</p>
          <Link to="/login/" className="btn-primary mt-5">
            Sign in <ArrowRight size={16} />
          </Link>
        </div>
      ) : loading ? (
        <p className="muted mt-8" role="status">
          Checking your recovery link…
        </p>
      ) : !configured || !user ? (
        <div className="error-box mt-8">
          Your recovery session is unavailable or has expired. Return to the sign-in page, enter
          your email and request a new password-reset link.{' '}
          <Link to="/login/" className="mt-3 block font-bold underline">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="auth-label">
            New password
            <div className="input-icon">
              <LockKeyhole size={17} />
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm((v) => ({ ...v, password: e.target.value }))}
              />
            </div>
          </label>
          <label className="auth-label">
            Confirm new password
            <div className="input-icon">
              <LockKeyhole size={17} />
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={form.confirm}
                onChange={(e) => setForm((v) => ({ ...v, confirm: e.target.value }))}
              />
            </div>
          </label>
          {error && (
            <p role="alert" className="error-box">
              {error}
            </p>
          )}
          <button disabled={busy} type="submit" className="btn-primary w-full">
            {busy ? 'Updating…' : 'Update password'}
            <ArrowRight size={16} />
          </button>
        </form>
      )}
    </AuthShell>
  );
}
