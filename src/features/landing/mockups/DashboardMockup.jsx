import { LayoutDashboard, ClipboardList, UtensilsCrossed, Grid2x2, Users, BarChart3, Settings } from 'lucide-react';
import { LogoMark } from '@/components/common/Logo';

const SIDE = [
  [LayoutDashboard, 'Dashboard'], [ClipboardList, 'Orders'], [UtensilsCrossed, 'Menu'],
  [Grid2x2, 'Tables'], [Users, 'Staff'], [BarChart3, 'Analytics'], [Settings, 'Settings'],
];
const STATS = [['Total Orders', '124', '+12%'], ['Total Revenue', 'NPR 48,750', '+18%'], ['Active Tables', '8/12', '']];
const POINTS = [58, 40, 52, 30, 62, 36, 70, 44, 50, 22];

function chartPath() {
  const w = 300; const h = 80;
  const step = w / (POINTS.length - 1);
  return POINTS.map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)} ${(h - (p / 100) * h).toFixed(1)}`).join(' ');
}

/** Static laptop-style dashboard preview (marketing mockup only, no real data). */
export default function DashboardMockup({ className = '' }) {
  const d = chartPath();
  return (
    <div className={`overflow-hidden rounded-2xl border-[6px] border-navy bg-white shadow-lift ${className}`} aria-hidden="true">
      <div className="flex">
        <div className="hidden w-[26%] bg-navy p-2.5 text-white sm:block">
          <div className="mb-3 flex items-center gap-1 text-[10px] font-bold"><LogoMark dark className="h-4 w-4" />RestroCloud</div>
          <ul className="space-y-1">
            {SIDE.map(([Icon, label], i) => (
              <li key={label} className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[9px] ${i === 0 ? 'bg-teal font-semibold' : 'text-slate-300'}`}>
                <Icon size={10} />{label}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex-1 bg-soft p-3 sm:p-4">
          <p className="text-sm font-extrabold sm:text-base">Dashboard</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {STATS.map(([l, v, g]) => (
              <div key={l} className="rounded-lg border border-line bg-white p-1.5 sm:p-2">
                <p className="text-[7px] text-slate-brand sm:text-[8px]">{l}</p>
                <p className="text-[10px] font-extrabold sm:text-xs">{v}</p>
                {g && <p className="text-[7px] font-semibold text-teal-dark">↗ {g}</p>}
              </div>
            ))}
          </div>
          <div className="mt-2 rounded-lg border border-line bg-white p-2">
            <div className="flex justify-between text-[8px] font-bold"><span>Sales Overview</span><span className="rounded border border-line px-1 font-medium text-slate-brand">This Week</span></div>
            <svg viewBox="0 0 300 80" className="mt-1 h-16 w-full sm:h-20" preserveAspectRatio="none">
              <defs><linearGradient id="dm-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#14B8A6" stopOpacity=".28" /><stop offset="1" stopColor="#14B8A6" stopOpacity="0" /></linearGradient></defs>
              <path d={`${d} L300 80 L0 80 Z`} fill="url(#dm-fill)" />
              <path d={d} fill="none" stroke="#14B8A6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
