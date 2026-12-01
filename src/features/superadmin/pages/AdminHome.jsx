import { Link, useOutletContext } from 'react-router-dom';
import { CreditCard } from 'lucide-react';

export default function AdminHome() {
  const { pending } = useOutletContext();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Super Admin</h1>
      <p className="mt-1 text-sm text-slate-brand">Platform overview.</p>

      <Link
        to="/admin/payments"
        className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-teal/50"
      >
        <span className={`grid h-12 w-12 place-items-center rounded-xl ${pending > 0 ? 'bg-amber-50 text-amber-600' : 'bg-teal-light text-teal-dark'}`}>
          <CreditCard size={24} />
        </span>
        <span>
          <span className="block text-sm font-bold">Payments waiting for review</span>
          <span className="block text-2xl font-extrabold">{pending}</span>
        </span>
        <span className="ml-auto text-sm font-semibold text-teal-dark">Review →</span>
      </Link>
    </div>
  );
}