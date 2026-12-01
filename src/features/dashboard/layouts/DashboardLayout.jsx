import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, ChefHat, ClipboardList, CreditCard, LayoutDashboard, Loader2,
  LogOut, QrCode, Receipt, Settings, UtensilsCrossed, Users,
} from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import useWorkspace from '../hooks/useWorkspace';

// Modules that are not built yet are shown disabled (never as fake buttons)
const SOON = [
  { label: 'Menu', icon: UtensilsCrossed },
  { label: 'Tables & QR', icon: QrCode },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Kitchen', icon: ChefHat },
  { label: 'Billing', icon: Receipt },
  { label: 'Staff', icon: Users },
  { label: 'Analytics', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const ws = useWorkspace();

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  if (ws.loading) {
    return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin text-teal" aria-label="Loading" /></div>;
  }

  const showSubscription = !ws.restaurant || ws.isOwner;
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive ? 'bg-teal text-white shadow-teal' : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-soft lg:grid lg:grid-cols-[16.5rem_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="hidden flex-col bg-navy p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Logo dark />
        {ws.restaurant && (
          <div className="mt-5 rounded-xl bg-white/10 px-3.5 py-3">
            <p className="truncate text-sm font-bold">{ws.restaurant.name}</p>
            <p className="text-xs capitalize text-teal">{ws.role}</p>
          </div>
        )}
        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto" aria-label="Dashboard">
          <NavLink to="/app" end className={linkClass}><LayoutDashboard size={18} /> Overview</NavLink>
          {SOON.map(({ label, icon: Icon }) => (
            <div key={label} aria-disabled="true" className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-500">
              <Icon size={18} /> {label}
              <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-400">Soon</span>
            </div>
          ))}
          {showSubscription && (
            <NavLink to="/app/subscribe" className={linkClass}><CreditCard size={18} /> Subscription</NavLink>
          )}
        </nav>
        <div className="border-t border-white/10 pt-4">
          <p className="truncate text-sm font-semibold">{profile?.full_name || 'Owner'}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <button type="button" onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>

      {/* Top bar (mobile / tablet) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-navy px-4 py-3 text-white lg:hidden">
        <Logo dark />
        <nav className="flex items-center gap-1" aria-label="Dashboard">
          <NavLink to="/app" end aria-label="Overview" className={({ isActive }) => `grid h-10 w-10 place-items-center rounded-xl ${isActive ? 'bg-teal' : 'hover:bg-white/10'}`}><LayoutDashboard size={18} /></NavLink>
          {showSubscription && (
            <NavLink to="/app/subscribe" aria-label="Subscription" className={({ isActive }) => `grid h-10 w-10 place-items-center rounded-xl ${isActive ? 'bg-teal' : 'hover:bg-white/10'}`}><CreditCard size={18} /></NavLink>
          )}
          <button type="button" onClick={logout} aria-label="Log out" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-white/10"><LogOut size={18} /></button>
        </nav>
      </header>

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <Outlet context={ws} />
      </main>
    </div>
  );
}