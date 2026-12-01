import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
   import { CreditCard, LayoutDashboard, LogOut, ShieldCheck, Store } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard, badge: true },
     { to: '/admin/restaurants', label: 'Restaurants', icon: Store },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState(0);

  const refreshPending = useCallback(async () => {
    const { count } = await supabase
      .from('subscriptions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending');
    setPending(count || 0);
  }, []);

  useEffect(() => { refreshPending(); }, [refreshPending]);

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive ? 'bg-teal text-white shadow-teal' : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-soft lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="hidden flex-col bg-navy p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Logo dark />
        <p className="mt-6 flex items-center gap-2 text-xs font-semibold text-teal">
          <ShieldCheck size={14} /> Super Admin
        </p>
        <nav className="mt-3 flex-1 space-y-1" aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon size={18} />
              {label}
              {badge && pending > 0 && (
                <span className="ml-auto grid min-w-[1.4rem] place-items-center rounded-full bg-amber-400 px-1.5 text-xs font-bold text-navy">
                  {pending}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 pt-4">
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <button type="button" onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>

      {/* Top bar (mobile / tablet) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-navy px-4 py-3 text-white lg:hidden">
        <Logo dark />
        <nav className="flex items-center gap-1" aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} aria-label={label} className={({ isActive }) => `relative grid h-10 w-10 place-items-center rounded-xl ${isActive ? 'bg-teal' : 'hover:bg-white/10'}`}>
              <Icon size={18} />
              {badge && pending > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-[1.1rem] place-items-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-navy">{pending}</span>
              )}
            </NavLink>
          ))}
          <button type="button" onClick={logout} aria-label="Log out" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-white/10"><LogOut size={18} /></button>
        </nav>
      </header>

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <Outlet context={{ pending, refreshPending }} />
      </main>
    </div>
  );
}