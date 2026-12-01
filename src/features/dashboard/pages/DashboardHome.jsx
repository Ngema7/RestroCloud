import { Link, useOutletContext } from 'react-router-dom';
import { AlertTriangle, Clock, CreditCard, Globe, Lock, Users, XCircle } from 'lucide-react';
import CreateRestaurantForm from '../components/CreateRestaurantForm';

const ROOT = import.meta.env.VITE_ROOT_DOMAIN || 'restrocloud.com';
const date = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function Notice({ icon: Icon, tone, title, children, action }) {
  const tones = {
    amber: 'bg-amber-50 text-amber-800',
    red: 'bg-red-50 text-red-800',
    teal: 'bg-teal-light/50 text-navy',
  };
  return (
    <div className={`flex flex-wrap items-start gap-3 rounded-2xl p-4 ${tones[tone]}`}>
      <Icon size={20} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{title}</p>
        {children && <p className="mt-0.5 text-sm">{children}</p>}
      </div>
      {action}
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-light/60 text-teal-dark"><Icon size={20} /></span>
      <p className="mt-3 text-xs text-slate-brand">{label}</p>
      <p className="break-words text-lg font-extrabold">{value}</p>
      {sub && <p className="text-xs text-slate-brand">{sub}</p>}
    </div>
  );
}

export default function DashboardHome() {
  const ws = useOutletContext();
  const { stage, subscription, restaurant, role, isOwner, subActive, error, reload } = ws;

  if (error) return <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>;

  if (stage === 'choose') {
    const rejected = subscription?.status === 'rejected';
    return (
      <div className="mx-auto max-w-xl space-y-4">
        {rejected && (
          <Notice icon={XCircle} tone="red" title="Your last payment was not accepted">
            {subscription.review_note ? `Reason: ${subscription.review_note}` : 'Please submit a new payment.'}
          </Notice>
        )}
        <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-soft text-slate-brand"><Lock size={26} /></span>
          <h1 className="mt-4 text-2xl font-extrabold">Choose a plan to get started</h1>
          <p className="mt-2 text-sm text-slate-brand">Your restaurant tools unlock after your subscription is activated.</p>
          <Link to="/app/subscribe" className="mt-6 inline-flex rounded-full bg-teal px-6 py-3 text-sm font-semibold text-white shadow-teal hover:bg-teal-dark">
            Choose a plan
          </Link>
        </div>
      </div>
    );
  }

  if (stage === 'pending') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600"><Clock size={26} /></span>
        <h1 className="mt-4 text-2xl font-extrabold">Waiting for payment review</h1>
        <p className="mt-2 text-sm text-slate-brand">We are checking your payment. You can create your restaurant as soon as it is accepted.</p>
        <Link to="/app/subscribe" className="mt-6 inline-flex rounded-full border border-navy/70 px-6 py-3 text-sm font-semibold hover:bg-navy hover:text-white">
          View payment status
        </Link>
      </div>
    );
  }

  if (stage === 'create') return <CreateRestaurantForm onCreated={reload} />;

  // stage === 'restaurant'
  const plan = restaurant.plans;
  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{restaurant.name}</h1>
        <p className="mt-1 text-sm capitalize text-slate-brand">Signed in as {role}</p>
      </div>

      {restaurant.status === 'suspended' && (
        <Notice icon={AlertTriangle} tone="red" title="This restaurant is suspended">
          Your public website is unavailable. Contact RestroCloud support to restore it.
        </Notice>
      )}
      {isOwner && !subActive && restaurant.status !== 'suspended' && (
        <Notice
          icon={AlertTriangle}
          tone="amber"
          title="Your subscription has expired"
          action={<Link to="/app/subscribe" className="rounded-full bg-teal px-4 py-1.5 text-sm font-semibold text-white hover:bg-teal-dark">Renew</Link>}
        >
          Renew your plan to keep your restaurant running.
        </Notice>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat icon={Globe} label="Your website address" value={`${restaurant.slug}.${ROOT}`} sub="Goes live when the public site is launched" />
        <Stat icon={CreditCard} label="Plan" value={plan?.name || '—'} sub={isOwner && subscription?.ends_at ? `Valid until ${date(subscription.ends_at)}` : undefined} />
        <Stat icon={Users} label="Staff accounts allowed" value={plan ? String(plan.max_staff) : '—'} sub="Owner not counted" />
      </div>

      <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-sm text-slate-brand">
        Menu, tables with QR codes, orders and billing are being built next. They will appear in the sidebar when ready.
      </div>
    </div>
  );
}