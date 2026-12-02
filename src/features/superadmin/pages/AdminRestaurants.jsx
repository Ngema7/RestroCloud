import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Settings2, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const DAY = 86400000;
const ROOT = import.meta.env.VITE_ROOT_DOMAIN || 'restrocloud.com';
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Remembered between visits so the page opens instantly, then refreshes in the background
let cached = null;

const TEXT = { red: 'text-red-600', amber: 'text-amber-600', teal: 'text-teal-dark', slate: 'text-slate-500' };
const PLAN_STYLE = {
  starter: 'bg-slate-100 text-slate-700',
  professional: 'bg-teal-light text-teal-dark',
  enterprise: 'bg-navy text-white',
};

function timeInfo(endsAt) {
  if (!endsAt) return { kind: 'none', days: 0, tone: 'slate' };
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff > 0) {
    const days = Math.ceil(diff / DAY);
    return { kind: 'active', days, tone: days <= 3 ? 'red' : days <= 7 ? 'amber' : 'teal' };
  }
  return { kind: 'expired', days: Math.floor(-diff / DAY), tone: 'red' };
}

function TimeLeft({ info, endsAt }) {
  if (info.kind === 'expired') {
    return (
      <div className="whitespace-nowrap">
        <p className="text-lg font-extrabold leading-none text-red-600">
          {info.days} <span className="text-xs font-semibold">{info.days === 1 ? 'day ago' : 'days ago'}</span>
        </p>
        <p className="mt-1 text-xs font-semibold text-red-600">Expired {fmtDate(endsAt)}</p>
      </div>
    );
  }
  return (
    <div className="whitespace-nowrap">
      <p className={`text-lg font-extrabold leading-none ${TEXT[info.tone]}`}>
        {info.days} <span className="text-xs font-semibold">{info.days === 1 ? 'day left' : 'days left'}</span>
      </p>
      <p className="mt-1 text-xs text-slate-brand">Ends {fmtDate(endsAt)}</p>
    </div>
  );
}

function TableRow({ item, index, plans, onChanged }) {
  const [panel, setPanel] = useState(null); // null | 'manage' | 'remove'
  const [planCode, setPlanCode] = useState(item.plan_code || '');
  const [note, setNote] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const hasRestaurant = Boolean(item.restaurant_id);
  const suspended = item.status === 'suspended';
  const emailMatches = confirmText.trim().toLowerCase() === (item.owner_email || '').toLowerCase() && Boolean(item.owner_email);

  const toggle = (name) => {
    setError('');
    setPanel((p) => (p === name ? null : name));
  };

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
    setConfirmText('');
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
  const removeOwner = () =>
    run('remove', () => supabase.rpc('admin_remove_owner', { p_owner_id: item.owner_id, p_confirm_email: confirmText.trim() }));

  return (
    <Fragment>
      <tr className="align-top hover:bg-soft/60">
        <td className="px-4 py-4 text-xs font-semibold text-slate-brand">{index + 1}</td>

        <td className="px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-light text-sm font-extrabold text-teal-dark" aria-hidden="true">
              {(item.owner_name || item.owner_email || '?').charAt(0).toUpperCase()}
            </span>
            <span className="min-w-[7rem] font-semibold">{item.owner_name || 'Unnamed owner'}</span>
          </div>
        </td>

        <td className="min-w-[12rem] px-4 py-4 text-slate-brand"><span className="break-all">{item.owner_email}</span></td>

        <td className="whitespace-nowrap px-4 py-4">
          {item.owner_phone ? `+977 ${item.owner_phone}` : <span className="text-slate-brand">—</span>}
        </td>

        <td className="px-4 py-4">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${PLAN_STYLE[item.plan_code] || 'bg-slate-100 text-slate-700'}`}>
            {item.plan_name || '—'}
          </span>
          <p className="mt-1 text-xs capitalize text-slate-brand">{item.sub_cycle}</p>
        </td>

        <td className="px-4 py-4"><TimeLeft info={item.info} endsAt={item.sub_ends_at} /></td>

        <td className="min-w-[10rem] px-4 py-4">
          {hasRestaurant ? (
            <>
              <p className="flex flex-wrap items-center gap-1.5 font-semibold">
                {item.restaurant_name}
                {suspended && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">Suspended</span>}
              </p>
              <p className="text-xs text-slate-brand">{item.slug}.{ROOT}</p>
              <p className="text-xs text-slate-brand">Staff {item.staff_count}/{item.max_staff ?? 0}</p>
            </>
          ) : (
            <span className="whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">Not created yet</span>
          )}
        </td>

        <td className="px-4 py-4">
          <div className="flex flex-wrap gap-2">
            {hasRestaurant && (
              <button type="button" aria-expanded={panel === 'manage'} onClick={() => toggle('manage')}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:bg-soft">
                <Settings2 size={14} /> Manage
              </button>
            )}
            <button type="button" aria-expanded={panel === 'remove'} onClick={() => toggle('remove')}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </td>
      </tr>

      {panel === 'manage' && hasRestaurant && (
        <tr className="bg-soft">
          <td colSpan={8} className="px-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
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
          </td>
        </tr>
      )}

      {panel === 'remove' && (
        <tr className="bg-red-50/60">
          <td colSpan={8} className="px-4 py-4">
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-red-800">Remove {item.owner_name || 'this owner'}?</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-red-900">
                {hasRestaurant ? (
                  <li>Deletes <strong>{item.restaurant_name}</strong> with its website, menu, tables and all staff access. This cannot be undone.</li>
                ) : (
                  <li>No restaurant has been created yet, so only the subscription is cancelled.</li>
                )}
                <li>The subscription is cancelled. Payment records and the owner’s Google account stay.</li>
              </ul>
              {hasRestaurant && <p className="mt-1.5 text-xs text-red-800">Tip: if the owner may come back, use Manage → Suspend instead. Suspending keeps all data.</p>}

              <label htmlFor={`rm-${item.owner_id}`} className="mt-3 block text-sm font-semibold">
                Type <span className="break-all font-mono text-red-800">{item.owner_email}</span> to confirm
              </label>
              <input id={`rm-${item.owner_id}`} value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off"
                className="mt-1.5 w-full rounded-xl border border-red-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-200" />

              <div className="mt-3 flex gap-2">
                <button type="button" onClick={removeOwner} disabled={!emailMatches || busy === 'remove'}
                  className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                  {busy === 'remove' && <Loader2 size={14} className="animate-spin" />} Remove permanently
                </button>
                <button type="button" onClick={() => toggle('remove')} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-brand hover:bg-white">Cancel</button>
              </div>
              {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            </div>
          </td>
        </tr>
      )}
    </Fragment>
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
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[60rem] text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="bg-soft text-xs text-slate-brand">
              <tr>
                {['#', 'Full name', 'Email', 'Contact', 'Plan', 'Time left', 'Restaurant', 'Actions'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r, i) => <TableRow key={r.owner_id} item={r} index={i} plans={plans} onChanged={onChanged} />)}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading restaurants">
      {[0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl border border-line bg-white" />)}
    </div>
  );
}

export default function AdminRestaurants() {
  const [rows, setRows] = useState(cached?.rows ?? []);
  const [plans, setPlans] = useState(cached?.plans ?? []);
  const [loading, setLoading] = useState(!cached);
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
      cached = { rows: listRes.data || [], plans: plansRes.data || [] };
      setLoadError('');
      setRows(cached.rows);
      setPlans(cached.plans);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows
      .filter((r) => !q || [r.restaurant_name, r.slug, r.owner_name, r.owner_email, r.owner_phone, r.plan_name].some((v) => v?.toLowerCase().includes(q)))
      .map((r) => ({ ...r, info: timeInfo(r.sub_ends_at) }));
    // Least time left first. Expired: longest overdue first.
    const byEnd = (a, b) => new Date(a.sub_ends_at).getTime() - new Date(b.sub_ends_at).getTime();
    return {
      monthly: list.filter((r) => r.info.kind === 'active' && r.sub_cycle === 'monthly').sort(byEnd),
      yearly: list.filter((r) => r.info.kind === 'active' && r.sub_cycle === 'yearly').sort(byEnd),
      expired: list.filter((r) => r.info.kind === 'expired').sort(byEnd),
    };
  }, [rows, search]);

  const chips = [
    ['box-monthly', 'Monthly', groups.monthly.length, 'bg-teal-light text-teal-dark'],
    ['box-yearly', 'Yearly', groups.yearly.length, 'bg-navy/10 text-navy'],
    ['box-expired', 'Expired', groups.expired.length, 'bg-red-50 text-red-700'],
  ];

  return (
    <div className="max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Restaurants</h1>
        <p className="mt-1 text-sm text-slate-brand">The owner with the least time left is at the top of each box.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-brand" />
          <input type="search" aria-label="Search restaurants" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, plan or restaurant"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30" />
        </div>
        <div className="flex gap-2">
          {chips.map(([target, label, n, cls]) => (
            <a key={target} href={`#${target}`} className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${cls}`}>{label} {n}</a>
          ))}
        </div>
      </div>

      {loadError && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{loadError}</p>}

      {loading ? (
        <Skeleton />
      ) : (
        <>
          <Box id="box-monthly" title="Monthly subscriptions" hint="Paid monthly. Least time left first." tone="teal"
            rows={groups.monthly} empty="No monthly subscribers." plans={plans} onChanged={load} />
          <Box id="box-yearly" title="Yearly subscriptions" hint="Paid yearly. Least time left first." tone="navy"
            rows={groups.yearly} empty="No yearly subscribers." plans={plans} onChanged={load} />
          <Box id="box-expired" title="Expired" hint="Subscription has ended. Longest overdue first." tone="red"
            rows={groups.expired} empty="No expired restaurants." plans={plans} onChanged={load} />
        </>
      )}
    </div>
  );
}