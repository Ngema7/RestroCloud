import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Check, Loader2, MessageCircle, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'active', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
];

const STATUS_STYLE = {
  pending: 'bg-amber-50 text-amber-700',
  active: 'bg-teal-light text-teal-dark',
  rejected: 'bg-red-50 text-red-700',
  expired: 'bg-slate-100 text-slate-600',
  cancelled: 'bg-slate-100 text-slate-600',
};
const STATUS_LABEL = { pending: 'Pending', active: 'Accepted', rejected: 'Rejected', expired: 'Expired', cancelled: 'Cancelled' };

const money = (n) => `NPR ${Number(n).toLocaleString('en-IN')}`;
const when = (d) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function Lightbox({ src, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/80 p-4" onClick={onClose} role="presentation">
      <div role="dialog" aria-modal="true" aria-label="Payment screenshot" className="relative max-h-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Close" onClick={onClose} className="absolute -right-2 -top-2 grid h-9 w-9 place-items-center rounded-full bg-white shadow-lift"><X size={18} /></button>
        <img src={src} alt="Payment screenshot, full size" className="max-h-[85vh] rounded-2xl bg-white object-contain" />
      </div>
    </div>
  );
}

function PaymentCard({ item, imageUrl, onOpenImage, onDone }) {
  const [mode, setMode] = useState(null); // null | 'accept' | 'reject'
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const waText =
    `Hello ${item.payer_name || ''}, this is RestroCloud about your ${item.plans?.name} plan payment (${money(item.amount)}).`;
  const waLink = item.payer_phone ? `https://wa.me/977${item.payer_phone}?text=${encodeURIComponent(waText)}` : null;

  const submit = async (approve) => {
    if (!approve && note.trim().length < 3) {
      setError('Write a short reason so the owner knows what to fix.');
      return;
    }
    setError('');
    setBusy(true);
    const { error: err } = await supabase.rpc('review_subscription', {
      p_id: item.id,
      p_approve: approve,
      p_note: note.trim(),
    });
    if (err) {
      setError(err.message || 'Could not save. Try again.');
      setBusy(false);
      return;
    }
    await onDone();
  };

  return (
    <article className="grid gap-5 rounded-2xl border border-line bg-white p-5 shadow-card md:grid-cols-[1fr_11rem]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate text-base font-extrabold">{item.payer_name || 'Unnamed owner'}</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[item.status]}`}>{STATUS_LABEL[item.status]}</span>
        </div>
        <p className="mt-0.5 break-all text-sm text-slate-brand">{item.payer_email}</p>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
          <div><dt className="text-xs text-slate-brand">Plan</dt><dd className="font-semibold">{item.plans?.name} ({item.billing_cycle})</dd></div>
          <div><dt className="text-xs text-slate-brand">Amount</dt><dd className="font-semibold">{money(item.amount)}</dd></div>
          <div><dt className="text-xs text-slate-brand">Phone</dt><dd className="font-semibold">{item.payer_phone ? `+977 ${item.payer_phone}` : '—'}</dd></div>
          <div><dt className="text-xs text-slate-brand">Sent</dt><dd className="font-semibold">{when(item.created_at)}</dd></div>
          {item.reviewed_at && <div><dt className="text-xs text-slate-brand">Reviewed</dt><dd className="font-semibold">{when(item.reviewed_at)}</dd></div>}
          {item.status === 'active' && item.ends_at && <div><dt className="text-xs text-slate-brand">Valid until</dt><dd className="font-semibold">{when(item.ends_at)}</dd></div>}
        </dl>

        {item.payer_message && (
          <div className="mt-3 rounded-xl bg-soft p-3 text-sm">
            <p className="text-xs font-semibold text-slate-brand">Message from owner</p>
            <p className="mt-0.5 whitespace-pre-wrap break-words">{item.payer_message}</p>
          </div>
        )}
        {item.review_note && (
          <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800"><span className="font-semibold">Note: </span>{item.review_note}</p>
        )}

        {waLink && (
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#128C7E] hover:underline">
            <MessageCircle size={16} /> Message on WhatsApp
          </a>
        )}

        {item.status === 'pending' && (
          <div className="mt-4">
            {!mode && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setMode('accept')} className="inline-flex items-center gap-1.5 rounded-full bg-teal px-5 py-2 text-sm font-semibold text-white shadow-teal hover:bg-teal-dark">
                  <Check size={16} /> Accept
                </button>
                <button type="button" onClick={() => setMode('reject')} className="inline-flex items-center gap-1.5 rounded-full border border-red-300 px-5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                  <X size={16} /> Reject
                </button>
              </div>
            )}

            {mode === 'accept' && (
              <div className="rounded-xl border border-teal/40 bg-teal-light/40 p-3">
                <p className="text-sm font-semibold">Accept this payment and activate the {item.plans?.name} plan?</p>
                <p className="mt-0.5 text-xs text-slate-brand">Check that the screenshot shows {money(item.amount)} received.</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" disabled={busy} onClick={() => submit(true)} className="inline-flex items-center gap-1.5 rounded-full bg-teal px-4 py-1.5 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60">
                    {busy && <Loader2 size={14} className="animate-spin" />} Yes, accept
                  </button>
                  <button type="button" disabled={busy} onClick={() => { setMode(null); setError(''); }} className="rounded-full px-4 py-1.5 text-sm font-semibold text-slate-brand hover:bg-white">Cancel</button>
                </div>
              </div>
            )}

            {mode === 'reject' && (
              <div className="rounded-xl border border-red-200 bg-red-50/60 p-3">
                <label htmlFor={`note-${item.id}`} className="text-sm font-semibold">Reason for rejecting</label>
                <textarea id={`note-${item.id}`} rows="2" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder="Example: Amount does not match, or the screenshot is unclear"
                  className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30" />
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={busy} onClick={() => submit(false)} className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                    {busy && <Loader2 size={14} className="animate-spin" />} Reject payment
                  </button>
                  <button type="button" disabled={busy} onClick={() => { setMode(null); setError(''); }} className="rounded-full px-4 py-1.5 text-sm font-semibold text-slate-brand hover:bg-white">Cancel</button>
                </div>
              </div>
            )}

            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
          </div>
        )}
      </div>

      {/* Screenshot */}
      <div>
        <p className="mb-1.5 text-xs font-semibold text-slate-brand">Payment screenshot</p>
        {imageUrl ? (
          <button type="button" onClick={() => onOpenImage(imageUrl)} className="group block w-full overflow-hidden rounded-xl border border-line bg-soft" aria-label="View screenshot full size">
            <img src={imageUrl} alt="Payment screenshot thumbnail" loading="lazy" className="h-44 w-full object-cover object-top transition group-hover:scale-105 md:h-56" />
          </button>
        ) : (
          <div className="grid h-44 place-items-center rounded-xl border border-dashed border-line bg-soft text-xs text-slate-brand md:h-56">Image unavailable</div>
        )}
        <p className="mt-1 text-center text-xs text-slate-brand">Click to enlarge</p>
      </div>
    </article>
  );
}

export default function AdminPayments() {
  const { refreshPending } = useOutletContext();
  const [tab, setTab] = useState('pending');
  const [items, setItems] = useState([]);
  const [images, setImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [zoom, setZoom] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    let q = supabase
      .from('subscriptions')
      .select('id, status, billing_cycle, amount, payer_name, payer_email, payer_phone, payer_message, payment_proof_path, created_at, reviewed_at, review_note, ends_at, plans(name)')
      .order('created_at', { ascending: tab === 'pending' })
      .limit(100);
    if (tab !== 'all') q = q.eq('status', tab);

    const { data, error } = await q;
    if (error) {
      setLoadError('Could not load payments. Refresh and try again.');
      setLoading(false);
      return;
    }
    const rows = data || [];
    setItems(rows);

    // Private bucket: create short-lived links for the screenshots
    const paths = rows.map((r) => r.payment_proof_path).filter(Boolean);
    if (paths.length) {
      const { data: signed } = await supabase.storage.from('payment-proofs').createSignedUrls(paths, 3600);
      const map = {};
      (signed || []).forEach((s) => { if (s.signedUrl) map[s.path] = s.signedUrl; });
      setImages(map);
    } else {
      setImages({});
    }
    setLoading(false);
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const afterReview = async () => {
    await Promise.all([load(), refreshPending()]);
  };

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Payments</h1>
      <p className="mt-1 text-sm text-slate-brand">Check each screenshot, then accept or reject. Accepting lets the owner create their restaurant.</p>

      <div role="tablist" aria-label="Filter payments" className="mt-5 inline-flex flex-wrap gap-1 rounded-full border border-line bg-white p-1">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${tab === t.key ? 'bg-navy text-white' : 'text-slate-brand hover:text-navy'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {loading && <div className="grid place-items-center py-16"><Loader2 className="animate-spin text-teal" aria-label="Loading" /></div>}
        {loadError && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}
        {!loading && !loadError && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-sm text-slate-brand">
            {tab === 'pending' ? 'No payments waiting for review.' : 'Nothing here yet.'}
          </div>
        )}
        {!loading && items.map((item) => (
          <PaymentCard key={item.id} item={item} imageUrl={images[item.payment_proof_path]} onOpenImage={setZoom} onDone={afterReview} />
        ))}
      </div>

      {zoom && <Lightbox src={zoom} onClose={() => setZoom('')} />}
    </div>
  );
}