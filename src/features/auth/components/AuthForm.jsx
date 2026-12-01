import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import Button from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';

const input =
  'mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30';

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.1 5.5c4.2-3.9 7.2-9.6 7.2-16.9z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.6 2.3-8.8 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup';
  const { user, signInWithPassword, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // After login, /after-login decides: admin -> /admin, everyone else -> /app
  const redirectTo = location.state?.from || '/after-login';

  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  // Already logged in: skip the form
  if (user) return <Navigate to="/after-login" replace />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const e = {};
    if (isSignup && !form.fullName.trim()) e.fullName = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address.';
    if (form.password.length < 8) e.password = 'Use at least 8 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    setNotice('');
    if (!validate()) return;

    setBusy(true);
    try {
      if (isSignup) {
        const { data, error } = await signUp(form.email.trim(), form.password, form.fullName.trim());
        if (error) throw error;
        if (!data.session) setNotice('Check your email to confirm your account, then log in.');
        else navigate('/after-login', { replace: true });
      } else {
        const { error } = await signInWithPassword(form.email.trim(), form.password);
        if (error) throw error;
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setFormError('');
    const { error } = await signInWithGoogle();
    if (error) setFormError(error.message);
  };

  return (
    <section className="grid min-h-screen place-items-center bg-soft px-5 pb-16 pt-28">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-7 shadow-lift sm:p-8">
        <h1 className="text-center text-2xl font-extrabold">
          {isSignup ? 'Create your account' : 'Log in to RestroCloud'}
        </h1>
        <p className="mt-2 text-center text-sm text-slate-brand">
          {isSignup ? 'Start managing your restaurant in one place.' : 'Restaurant owners and staff sign in here.'}
        </p>

        {!isSupabaseConfigured && (
          <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, then restart the dev server.
          </p>
        )}

        <Button variant="secondary" className="mt-6 w-full" onClick={onGoogle} disabled={!isSupabaseConfigured}>
          <GoogleIcon /> Continue with Google
        </Button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-brand">
          <span className="h-px flex-1 bg-line" /> or continue with email <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {isSignup && (
            <div>
              <label htmlFor="fullName" className="text-sm font-semibold">Full name</label>
              <input id="fullName" autoComplete="name" value={form.fullName} onChange={set('fullName')} aria-invalid={!!errors.fullName} className={input} />
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
            </div>
          )}

          <div>
            <label htmlFor="email" className="text-sm font-semibold">Email</label>
            <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} aria-invalid={!!errors.email} className={input} />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-semibold">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                value={form.password}
                onChange={set('password')}
                aria-invalid={!!errors.password}
                className={`${input} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-brand"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>

          {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
          {notice && <p role="status" className="rounded-xl bg-teal-light/60 p-3 text-sm text-navy">{notice}</p>}

          <Button type="submit" className="w-full disabled:opacity-60" disabled={busy || !isSupabaseConfigured}>
            {busy && <Loader2 size={18} className="animate-spin" />}
            {isSignup ? 'Create account' : 'Log in'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-brand">
          {isSignup ? 'Already have an account?' : 'New to RestroCloud?'}{' '}
          <Link to={isSignup ? '/login' : '/signup'} className="font-semibold text-teal-dark hover:underline">
            {isSignup ? 'Log in' : 'Get started'}
          </Link>
        </p>
      </div>
    </section>
  );
}