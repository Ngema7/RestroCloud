import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, ImagePlus, Loader2, MessageCircle, XCircle } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { BRAND } from '@/config/site';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const money = (n) => `NPR ${Number(n).toLocaleString('en-IN')}`;
const planPrice = (plan, cycle) => (cycle === 'monthly' ? plan.price_monthly : plan.price_yearly);

function Shell({ children }) {
  return (
    <main className="min-h-screen bg-soft px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <Link to="/app" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-brand hover:text-navy">
            <ArrowLeft size={16} /> Back to dashboard
          </Link>
        </div>
        {children}
      </div>
    </main>
  );
}

export default function SubscribePage() {
  const { user } = useAuth();
  const fileInput = useRef(null);

  const [plans, setPlans] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [planCode, setPlanCode] = useState('');
  const [cycle, setCycle] = useState('monthly');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [plansRes, subRes] = await Promise.all([
      supabase
        .from('plans')
        .select('id, code, name, max_staff, price_monthly, price_yearly')
        .eq('is_active', true)
        .order('sort_order'),
      supabase
        .from('subscriptions')
        .select('id, status, billing_cycle, amount, ends_at, review_note, created_at, plans(name)')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    if (plansRes.error || subRes.error) {
      setLoadError('Could not load plans. Check your connection and refresh.');
    } else {
      setPlans(plansRes.data || []);
      setLatest(subRes.data);
    }
    setLoading(false);
  }, [user.id]);

  useEffect(() => { load(); }, [load]);

  // Local preview of the chosen screenshot
  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selected = plans.find((p) => p.code === planCode);
  const amount = selected ? planPrice(selected, cycle) : null;

  const onFile = (e) => {
    const f = e.target.files?.[0];
    setError('');
    if (!f) return;
    if (!TYPES.includes(f.type)) { setError('Upload a JPG, PNG or WebP image.'); e.target.value = ''; return; }
    if (f.size > MAX_BYTES) { setError('Image is too large. Maximum size is 5 MB.'); e.target.value = ''; return; }
    setFile(f);
  };

  const canSubmit = Boolean(selected) && amount > 0 && Boolean(file) && !busy;

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!canSubmit) return;
    setError('');
    setBusy(true);

    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${user.id}/${Date.now()}.${ext}`;

    const up = await supabase.storage.from('payment-proofs').upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) {
      setError('Could not upload the screenshot. Try again.');
      setBusy(false);
      return;
    }

    const { error: rpcError } = await supabase.rpc('request_subscription', {
      p_plan_code: selected.code,
      p_cycle: cycle,
      p_proof_path: path,
      p_message: message.trim(),
    });
    if (rpcError) {
      setError(rpcError.message || 'Could not send your request. Try again.');
      setBusy(false);
      return;
    }

    setFile(null);
    setMessage('');
    if (fileInput.current) fileInput.current.value = '';
    await load();
    setBusy(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin text-teal" aria-label="Loading" /></div>;
  }
  if (loadError) {
    return <Shell><p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p></Shell>;
  }

  const isActive = latest?.status === 'active' && new Date(latest.ends_at) > new Date();
  const isPending = latest?.status === 'pending';
  const wasRejected = latest?.status === 'rejected';

  // ---- Pending review ----
  if (isPending) {
    const text =
      `Hello RestroCloud, I have paid for the ${latest.plans?.name} plan (${latest.billing_cycle}) - ${money(latest.amount)}. ` +
      `Account: ${user.email}. I have also uploaded the screenshot on the website.`;
    return (
      <Shell>
        <div className="rounded-3xl border border-line bg-white p-7 text-center shadow-card sm:p-10">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-50 text-amber-600"><Clock size={28} /></span>
          <h1 className="mt-4 text-2xl font-extrabold">Payment received, waiting for review</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-brand">
            We are checking your <strong>{latest.plans?.name}</strong> ({latest.billing_cycle}) payment of <strong>{money(latest.amount)}</strong>.
            You can create your restaurant as soon as it is accepted.
          </p>
          <a
            href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-95"
          >
            <MessageCircle size={18} /> Also send on WhatsApp
          </a>
          <p className="mx-auto mt-3 max-w-sm text-xs text-slate-brand">
            Opens a chat with us. Attach your payment screenshot there to get a faster reply.
          </p>
        </div>
      </Shell>
    );
  }

  // ---- Active ----
  if (isActive) {
    return (
      <Shell>
        <div className="rounded-3xl border border-line bg-white p-7 text-center shadow-card sm:p-10">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-teal-light text-teal-dark"><CheckCircle2 size={28} /></span>
          <h1 className="mt-4 text-2xl font-extrabold">Your {latest.plans?.name} plan is active</h1>
          <p className="mt-2 text-sm text-slate-brand">
            Valid until {new Date(latest.ends_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
          </p>
          <Link to="/app" className="mt-6 inline-flex rounded-full bg-teal px-6 py-3 text-sm font-semibold text-white shadow-teal hover:bg-teal-dark">
            Go to dashboard
          </Link>
        </div>
      </Shell>
    );
  }

  // ---- Choose plan and pay ----
  return (
    <Shell>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Choose your plan</h1>
      <p className="mt-1 text-sm text-slate-brand">Pay with eSewa, upload the screenshot, and we will activate your plan after checking.</p>

      {wasRejected && (
        <div role="alert" className="mt-5 flex gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800">
          <XCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Your last payment was not accepted.</p>
            {latest.review_note && <p className="mt-0.5">Reason: {latest.review_note}</p>}
            <p className="mt-0.5">You can submit a new payment below.</p>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-7">
        {/* 1. Plan */}
        <section aria-labelledby="s1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="s1" className="text-base font-bold"><span className="mr-2 text-teal-dark">1.</span>Select a plan</h2>
            <div role="group" aria-label="Billing period" className="inline-flex rounded-full border border-line bg-white p-1">
              {[['monthly', 'Monthly'], ['yearly', 'Yearly']].map(([val, label]) => (
                <button key={val} type="button" aria-pressed={cycle === val} onClick={() => setCycle(val)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${cycle === val ? 'bg-navy text-white' : 'text-slate-brand hover:text-navy'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {plans.map((p) => {
              const price = planPrice(p, cycle);
              const unavailable = !price || price <= 0;
              const on = planCode === p.code;
              return (
                <button key={p.id} type="button" disabled={unavailable} aria-pressed={on} onClick={() => setPlanCode(p.code)}
                  className={`rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${on ? 'border-teal bg-teal-light/40 ring-2 ring-teal/40' : 'border-line bg-white hover:border-teal/50'}`}>
                  <span className="block text-sm font-bold">{p.name}</span>
                  <span className="mt-1 block text-xl font-extrabold">{unavailable ? 'Price not set' : money(price)}</span>
                  <span className="block text-xs text-slate-brand">{unavailable ? 'Not available yet' : `per ${cycle === 'monthly' ? 'month' : 'year'}`}</span>
                  <span className="mt-2 block text-xs text-slate-brand">{p.max_staff} staff account{p.max_staff === 1 ? '' : 's'}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Pay */}
        <section aria-labelledby="s2" className={selected ? '' : 'pointer-events-none opacity-50'}>
          <h2 id="s2" className="text-base font-bold"><span className="mr-2 text-teal-dark">2.</span>Scan and pay with eSewa</h2>
          <div className="mt-3 grid items-center gap-5 rounded-2xl border border-line bg-white p-5 sm:grid-cols-[auto_1fr]">
            <div className="mx-auto grid h-52 w-52 place-items-center overflow-hidden rounded-xl border border-line bg-soft">
              {qrFailed ? (
                <p className="p-3 text-center text-xs text-slate-brand">QR image not found. Put it at <code>public/QR.png</code>.</p>
              ) : (
                <img src="/QR.png" alt="eSewa QR code for RestroCloud payment" className="h-full w-full object-contain" onError={() => setQrFailed(true)} />
              )}
            </div>
            <div className="text-center sm:text-left">
              <p className="text-sm text-slate-brand">Amount to pay</p>
              <p className="text-3xl font-extrabold text-navy">{amount ? money(amount) : '—'}</p>
              <p className="mt-2 text-xs text-slate-brand">Open eSewa, scan this QR and pay the exact amount. Then take a screenshot of the successful payment.</p>
            </div>
          </div>
        </section>

        {/* 3. Proof */}
        <section aria-labelledby="s3" className={selected ? '' : 'pointer-events-none opacity-50'}>
          <h2 id="s3" className="text-base font-bold"><span className="mr-2 text-teal-dark">3.</span>Upload payment screenshot</h2>
          <div className="mt-3 space-y-3 rounded-2xl border border-line bg-white p-5">
            <label htmlFor="proof" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-soft px-4 py-6 text-center transition hover:border-teal">
              {preview ? (
                <img src={preview} alt="Your payment screenshot" className="max-h-56 rounded-lg object-contain" />
              ) : (
                <>
                  <ImagePlus className="text-teal-dark" />
                  <span className="text-sm font-semibold">Choose screenshot</span>
                  <span className="text-xs text-slate-brand">JPG, PNG or WebP, up to 5 MB</span>
                </>
              )}
            </label>
            <input ref={fileInput} id="proof" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="sr-only" />
            {file && (
              <button type="button" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ''; }} className="text-xs font-semibold text-slate-brand hover:text-navy">
                Remove and choose another
              </button>
            )}

            <div>
              <label htmlFor="msg" className="mb-1.5 block text-sm font-semibold">Message <span className="font-normal text-slate-brand">(optional)</span></label>
              <textarea id="msg" rows="3" maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder="Your restaurant name, or the eSewa transaction ID"
                className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30" />
              <p className="mt-1 text-right text-xs text-slate-brand">{message.length}/500</p>
            </div>
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button type="submit" disabled={!canSubmit}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-teal px-6 py-3.5 text-base font-semibold text-white shadow-teal transition hover:bg-teal-dark disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">
          {busy && <Loader2 size={18} className="animate-spin" />}
          {busy ? 'Sending…' : 'Submit payment for review'}
        </button>
        {!canSubmit && !busy && <p className="-mt-4 text-center text-xs text-slate-brand">Select a plan and upload your screenshot to continue.</p>}
      </form>
    </Shell>
  );
}