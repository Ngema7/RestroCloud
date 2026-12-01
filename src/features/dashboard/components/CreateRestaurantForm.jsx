import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Store, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const ROOT = import.meta.env.VITE_ROOT_DOMAIN || 'restrocloud.com';
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/g, '');

export default function CreateRestaurantForm({ onCreated }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [availability, setAvailability] = useState('idle'); // idle | checking | free | taken | invalid
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onName = (e) => {
    const v = e.target.value;
    setName(v);
    if (!slugEdited) setSlug(slugify(v));
  };
  const onSlug = (e) => {
    setSlugEdited(true);
    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40));
  };

  // Live availability check (debounced)
  useEffect(() => {
    if (!slug) { setAvailability('idle'); return undefined; }
    if (!SLUG_RE.test(slug)) { setAvailability('invalid'); return undefined; }
    setAvailability('checking');
    let cancelled = false;
    const t = setTimeout(async () => {
      const { data, error: err } = await supabase.rpc('check_slug_available', { p_slug: slug });
      if (cancelled) return;
      setAvailability(err ? 'idle' : data ? 'free' : 'taken');
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, [slug]);

  const nameOk = name.trim().length >= 2;
  const canSubmit = nameOk && availability === 'free' && !busy;

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!canSubmit) return;
    setError('');
    setBusy(true);
    const { error: err } = await supabase.rpc('create_restaurant', { p_name: name.trim(), p_slug: slug });
    if (err) {
      setError(err.message || 'Could not create your restaurant. Try again.');
      setBusy(false);
      return;
    }
    await onCreated();
  };

  const hint = {
    idle: 'Letters, numbers and hyphens. 3 to 40 characters.',
    checking: 'Checking…',
    free: 'This address is available.',
    taken: 'This address is already taken or reserved. Try another.',
    invalid: 'Use 3 to 40 letters, numbers or hyphens. Cannot start or end with a hyphen.',
  }[availability];

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-light text-teal-dark"><Store size={24} /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Create your restaurant</h1>
        <p className="mt-1 text-sm text-slate-brand">Your subscription is active. Name your restaurant and choose its web address.</p>

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="rname" className="mb-1.5 block text-sm font-semibold">Restaurant name</label>
            <input id="rname" value={name} onChange={onName} maxLength={80} placeholder="Bhansa Ghar"
              className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30" />
          </div>

          <div>
            <label htmlFor="rslug" className="mb-1.5 block text-sm font-semibold">Web address</label>
            <div className="flex overflow-hidden rounded-xl border border-line bg-white focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/30">
              <input id="rslug" value={slug} onChange={onSlug} maxLength={40} placeholder="bhansaghar" aria-describedby="slug-hint"
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none" />
              <span className="flex items-center border-l border-line bg-soft px-3 text-sm text-slate-brand">.{ROOT}</span>
            </div>
            <p id="slug-hint" className={`mt-1.5 flex items-center gap-1.5 text-xs ${availability === 'free' ? 'text-teal-dark' : availability === 'taken' || availability === 'invalid' ? 'text-red-600' : 'text-slate-brand'}`}>
              {availability === 'checking' && <Loader2 size={13} className="animate-spin" />}
              {availability === 'free' && <CheckCircle2 size={14} />}
              {(availability === 'taken' || availability === 'invalid') && <XCircle size={14} />}
              {hint}
            </p>
            {slug && availability === 'free' && (
              <p className="mt-1 text-xs text-slate-brand">Your website will be <strong className="text-navy">{slug}.{ROOT}</strong></p>
            )}
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button type="submit" disabled={!canSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-teal px-6 py-3.5 text-base font-semibold text-white shadow-teal transition hover:bg-teal-dark disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">
            {busy && <Loader2 size={18} className="animate-spin" />}
            {busy ? 'Creating…' : 'Create restaurant'}
          </button>
        </form>
      </div>
    </div>
  );
}