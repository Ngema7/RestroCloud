import { useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Bell, ClipboardList, Loader2, QrCode, ShieldCheck, BarChart3 } from 'lucide-react';
import Logo, { LogoMark } from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.1 5.5c4.2-3.9 7.2-9.6 7.2-16.9z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.6 2.3-8.8 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

const POINTS = [
  { icon: QrCode, title: 'QR ordering for every table', text: 'Customers scan, order and you receive it instantly.' },
  { icon: ClipboardList, title: 'Orders, staff and billing', text: 'Run the whole restaurant from one dashboard.' },
  { icon: BarChart3, title: 'Know how your business is doing', text: 'Sales and popular items at a glance.' },
];

export default function AuthForm() {
  const { user, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const root = useRef(null);

  // fromTo + clearProps: safe with React StrictMode (always ends fully visible)
  useGsapContext(root, () => {
    const clear = 'opacity,transform';
    gsap.fromTo('.a-card', { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: clear });
    gsap.fromTo('.a-point', { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.12, delay: 0.3, ease: 'power3.out', clearProps: clear });
    gsap.fromTo('.a-item', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, delay: 0.25, ease: 'power3.out', clearProps: clear });
    gsap.to('.a-chip', { y: -8, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.a-glow', { scale: 1.15, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }, []);

  // Already logged in: skip this page
  if (user) return <Navigate to="/after-login" replace />;

  const onGoogle = async () => {
    setError('');
    setBusy(true);
    const { error: err } = await signInWithGoogle();
    if (err) {
      setError(err.message || 'Could not start Google sign-in. Try again.');
      setBusy(false);
    }
  };

  return (
    <section ref={root} className="bg-soft px-4 pb-16 pt-28 sm:px-6 lg:pt-32">
      <div className="a-card mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-line bg-white shadow-lift md:grid-cols-[1.05fr_1fr]">
        {/* Brand panel (tablet and up) */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy p-8 text-white md:flex">
          <div className="a-glow pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal/25 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-teal/10 blur-3xl" aria-hidden="true" />

          <div className="relative">
            <Logo dark />
            <h2 className="mt-8 text-2xl font-extrabold leading-snug">
              One platform for your <span className="text-teal">whole restaurant</span>
            </h2>
            <ul className="mt-6 space-y-5">
              {POINTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="a-point flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal/15 text-teal">
                    <Icon size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{title}</span>
                    <span className="block text-xs leading-relaxed text-slate-300">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="a-chip relative mt-8 flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm" aria-hidden="true">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-teal text-white"><Bell size={16} /></span>
            <span className="leading-tight">
              <span className="block text-sm font-bold">New Order</span>
              <span className="block text-xs text-slate-300">Table #5</span>
            </span>
          </div>
        </aside>

        {/* Login panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="a-item mb-5 flex justify-center md:hidden">
            <LogoMark className="h-12 w-12" />
          </div>
          <h1 className="a-item text-center text-2xl font-extrabold sm:text-3xl md:text-left">Welcome to RestroCloud</h1>
          <p className="a-item mt-2 text-center text-sm leading-relaxed text-slate-brand md:text-left">
            Sign in with Google to manage your restaurant. New here? We’ll create your owner account the first time you sign in.
          </p>

          {!isSupabaseConfigured && (
            <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env, then restart the dev server.
            </p>
          )}

          {/* Wrapper is animated; the button itself keeps its CSS hover transition */}
          <div className="a-item mt-7">
            <button
              type="button"
              onClick={onGoogle}
              disabled={busy || !isSupabaseConfigured}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-line bg-white px-6 py-3.5 text-base font-semibold text-navy shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-teal hover:shadow-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:pointer-events-none disabled:opacity-60"
            >
              {busy ? <Loader2 size={20} className="animate-spin text-teal" /> : <GoogleIcon />}
              {busy ? 'Opening Google…' : 'Continue with Google'}
            </button>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <p className="a-item mt-5 flex items-center justify-center gap-2 text-xs text-slate-brand md:justify-start">
            <ShieldCheck size={15} className="text-teal-dark" />
            Secure sign-in. We never see your Google password.
          </p>

          <p className="a-item mt-6 border-t border-line pt-5 text-center text-xs text-slate-brand md:text-left">
            By continuing you agree to our{' '}
            <Link to="/terms" className="font-semibold text-navy underline-offset-2 hover:text-teal-dark hover:underline">Terms of Service</Link>{' '}
            and{' '}
            <Link to="/privacy" className="font-semibold text-navy underline-offset-2 hover:text-teal-dark hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}