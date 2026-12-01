import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, MessageCircle, Search, Settings2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const DAY = 86400000;
const ROOT = import.meta.env.VITE_ROOT_DOMAIN || 'restrocloud.com';
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const TONES = {
  red: 'bg-red-50 text-red-700',
  amber: 'bg-amber-50 text-amber-700',
  teal: 'bg-teal-light text-teal-dark',
  slate: 'bg-slate-100 text-slate-600',
};

function timeInfo(endsAt) {
  if (!endsAt) return { kind: 'none', label: 'No subscription', tone: 'slate' };
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff > 0) {
    const days = Math.ceil(diff / DAY);
    return {
      kind: 'active',
      label: days === 1 ? '1 day left' : `${days} days left`,
      tone: days <= 3 ? 'red' : days <= 7 ? 'amber' : 'teal',
    };
  }
  const ago = Math.floor(-diff / DAY);
  return {
    kind: 'expired',
    label: ago === 0 ? 'Expired today' : ago === 1 ? 'Expired 1 day ago' : `Expired ${ago} days ago`,
    tone: 'red',
  };
}

function waLink(r) {
  if (!r.owner_phone) return null;
  const date = r.sub_ends_at ? fmtDate(r.sub_ends_at) : '';
  const place = r.restaurant_name || 'your account';
  const text =
    r.info.kind === 'active'
      ? `Hello ${r.owner_name || ''}, your RestroCloud ${r.plan_name || ''} plan for ${place} ends on ${date} (${r.info.label}). Please renew to keep your restaurant running.`
      : `Hello ${r.owner_name || ''}, your RestroCloud plan for ${place} has expired${date ? ` on ${date}` : ''}. Please renew to keep your restaurant and its data safe.`;
  return `https://wa.me/977${r.owner_phone}?text=${encodeURIComponent(text)}`;
}

function Row({ item, plans, onChanged }) {
  const [open, setOpen] = useState(false);
  const [planCode, setPlanCode] = useState(item.plan_code || '');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const hasRestaurant = Boolean(item.restaurant_id);
  const suspended = item.status === 'suspended';
  const link = waLink(item);

  const run = async (key, call) => {
    setError('');
    setBusy(key);
    const { error: err } = await call();
    if (err) {
      setError(err.message || 'Could not save. Try again.');
      setBusy('');
      return;
    }
    setBusy('');
    setNote('');
    await onChanged();
  };

  const savePlan = () =>
    run('plan', () => supabase.rpc('admin_set_restaurant_plan', { p_id: item.restaurant_id, p_plan_code: planCode }));

  const suspend = () => {
    if (note.trim().length < 3) { setError('Write a short reason before suspending.'); return; }
    run('status', () => supabase.rpc('admin_set_restaurant_status', { p_id: item.restaurant_id, p_status: 'suspended', p_note: note.trim() }));
  };

  const reactivate = () =>
    run('status', () => supabase.rpc('admin_set_restaurant_status', { p_id: item.restaurant_id, p_status: 'active', p_note: note.trim() }));

  return (
    <li className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {hasRestaurant ? (
              <h3 className="truncate text-base font-extrabold">{item.restaurant_name}</h3>
            ) : (
              <h3 className="text-base font-extrabold text-amber-700">Restaurant not created yet</h3>
            )}
            {suspended && <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">Suspended</span>}
          </div>
          {hasRestaurant && <p className="text-xs text-slate-brand">{item.slug}.{ROOT}</p>}
          <p className="mt-2 text-sm font-semibold">{item.owner_name || 'Unnamed owner'}</p>
          <p className="break-all text-xs text-slate-brand">{item.owner_email}</p>
          <p className="text-xs text-slate-brand">{item.owner_phone ? `+977 ${item.owner_phone}` : 'No phone number'}</p>
        </div>

        <div className="text-right">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${TONES[item.info.tone]}`}>{item.info.label}</span>
          <p className="mt-1 text-xs text-slate-brand">Expires {fmtDate(item.sub_ends_at)}</p>
          <p className="text-xs text-slate-brand">
            {item.plan_name || 'No plan'} · {item.sub_cycle}
            {hasRestaurant ? ` · Staff ${item.staff_count}/${item.max_staff ?? 0}` : ''}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-1.5 text-sm font-semibold text-[#128C7E] hover:bg-soft">
            <MessageCircle size={15} /> WhatsApp
          </a>
        )}
        {hasRestaurant && (
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:bg-soft">
            <Settings2 size={15} /> Manage
          </button>
        )}
      </div>

      {open && hasRestaurant && (
        <div className="mt-4 grid gap-4 rounded-xl bg-soft p-4 md:grid-cols-2">
          <div>
            <label htmlFor={`plan-${item.owner_id}`} className="text-sm font-semibold">Plan</label>
            <div className="mt-1.5 flex gap-2">
              <select id={`plan-${item.owner_id}`} value={planCode} onChange={(e) => setPlanCode(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30">
                {!item.plan_code && <option value="">Select plan</option>}
                {plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
              <button type="button" onClick={savePlan} disabled={!planCode || planCode === item.plan_code || busy === 'plan'}
                className="inline-flex items-center gap-1.5 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:cursor-not-allowed disabled:bg-slate-300">
                {busy === 'plan' && <Loader2 size={14} className="animate-spin" />} Save
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-brand">Existing staff stay. Only adding new staff is limited by the new plan.</p>
          </div>

          <div>
            <label htmlFor={`note-${item.owner_id}`} className="text-sm font-semibold">{suspended ? 'Reactivate' : 'Suspend'}</label>
            <input id={`note-${item.owner_id}`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300}
              placeholder={suspended ? 'Note (optional)' : 'Reason (required)'}
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30" />
            {suspended ? (
              <button type="button" onClick={reactivate} disabled={busy === 'status'}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-60">
                {busy === 'status' && <Loader2 size={14} className="animate-spin" />} Reactivate restaurant
              </button>
            ) : (
              <button type="button" onClick={suspend} disabled={busy === 'status'}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                {busy === 'status' && <Loader2 size={14} className="animate-spin" />} Suspend restaurant
              </button>
            )}
          </div>

          {error && <p role="alert" className="text-sm text-red-700 md:col-span-2">{error}</p>}
        </div>
      )}
    </li>
  );
}

function Box({ id, title, hint, rows, tone, empty, plans, onChanged }) {
  const bar = { teal: 'border-t-teal', navy: 'border-t-navy', red: 'border-t-red-500' }[tone];
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`overflow-hidden rounded-2xl border border-line border-t-4 bg-white shadow-card ${bar}`}>
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 id={`${id}-title`} className="text-lg font-extrabold">{title}</h2>
          <p className="text-xs text-slate-brand">{hint}</p>
        </div>
        <span className="grid min-w-[2rem] place-items-center rounded-full bg-soft px-3 py-1 text-sm font-bold">{rows.length}</span>
      </div>
      {rows.length === 0 ? (
        <p className="border-t border-line px-5 py-8 text-center text-sm text-slate-brand">{empty}</p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {rows.map((r) => <Row key={r.owner_id} item={r} plans={plans} onChanged={onChanged} />)}
        </ul>
      )}
    </section>
  );
}

export default function AdminRestaurants() {
  const [rows, setRows] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const [listRes, plansRes] = await Promise.all([
      supabase.rpc('admin_list_restaurants'),
      supabase.from('plans').select('code, name').eq('is_active', true).order('sort_order'),
    ]);
    if (listRes.error || plansRes.error) {
      setLoadError('Could not load restaurants. Refresh and try again.');
    } else {
      setLoadError('');
      setRows(listRes.data || []);
      setPlans(plansRes.data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows
      .filter((r) => !q || [r.restaurant_name, r.slug, r.owner_name, r.owner_email, r.owner_phone].some((v) => v?.toLowerCase().includes(q)))
      .map((r) => ({ ...r, info: timeInfo(r.sub_ends_at) }));
    // Soonest expiry first. Expired: the longest-expired first.
    const byEnd = (a, b) => new Date(a.sub_ends_at).getTime() - new Date(b.sub_ends_at).getTime();
    return {
      monthly: list.filter((r) => r.info.kind === 'active' && r.sub_cycle === 'monthly').sort(byEnd),
      yearly: list.filter((r) => r.info.kind === 'active' && r.sub_cycle === 'yearly').sort(byEnd),
      expired: list.filter((r) => r.info.kind === 'expired').sort(byEnd),
    };
  }, [rows, search]);

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="animate-spin text-teal" aria-label="Loading" /></div>;
  if (loadError) return <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>;

  const chips = [
    ['box-monthly', 'Monthly', groups.monthly.length, 'bg-teal-light text-teal-dark'],
    ['box-yearly', 'Yearly', groups.yearly.length, 'bg-navy/10 text-navy'],
    ['box-expired', 'Expired', groups.expired.length, 'bg-red-50 text-red-700'],
  ];

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Restaurants</h1>
        <p className="mt-1 text-sm text-slate-brand">Owners with the least time left appear at the top of each box.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-brand" />
          <input type="search" aria-label="Search restaurants" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search restaurant, owner, email or phone"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30" />
        </div>
        <div className="flex gap-2">
          {chips.map(([target, label, n, cls]) => (
            <a key={target} href={`#${target}`} className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${cls}`}>{label} {n}</a>
          ))}
        </div>
      </div>

      <Box id="box-monthly" title="Monthly subscriptions" hint="Paid monthly. Ending soonest first." tone="teal"
        rows={groups.monthly} empty="No monthly subscribers." plans={plans} onChanged={load} />
      <Box id="box-yearly" title="Yearly subscriptions" hint="Paid yearly. Ending soonest first." tone="navy"
        rows={groups.yearly} empty="No yearly subscribers." plans={plans} onChanged={load} />
      <Box id="box-expired" title="Expired" hint="Subscription has ended. Longest expired first." tone="red"
        rows={groups.expired} empty="No expired restaurants." plans={plans} onChanged={load} />
    </div>
  );
}