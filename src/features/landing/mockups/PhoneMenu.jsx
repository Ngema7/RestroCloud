import { Plus, Bell } from 'lucide-react';
import Img from '@/components/common/Img';
import { LogoMark } from '@/components/common/Logo';
import { IMAGES } from '@/config/site';

const ITEMS = [
  { name: 'Chicken Momo', price: 'NPR 350', img: IMAGES.momo },
  { name: 'Veg Thukpa', price: 'NPR 300', img: IMAGES.thukpa },
];

/** Static visual of the customer QR menu (marketing mockup only). */
export default function PhoneMenu({ className = '' }) {
  return (
    <div className={`relative aspect-[9/18.5] rounded-[2.2rem] border-[7px] border-navy bg-navy shadow-lift ${className}`} aria-hidden="true">
      <div className="absolute left-1/2 top-1.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-navy" />
      <div className="flex h-full flex-col overflow-hidden rounded-[1.7rem] bg-white px-3 pb-3 pt-6">
        <div className="flex items-center justify-center gap-1.5 text-[13px] font-extrabold">
          <LogoMark className="h-5 w-5" /> <span>Restro<span className="text-teal">Cloud</span></span>
        </div>
        <Img src={IMAGES.noodles} alt="" eager className="mt-2 h-[28%] w-full rounded-xl object-cover" />
        <div className="mt-2 flex gap-1.5 text-[9px] font-semibold">
          <span className="rounded-full bg-teal px-2.5 py-1 text-white">All</span>
          <span className="rounded-full bg-soft px-2.5 py-1 text-slate-brand">Starters</span>
          <span className="rounded-full bg-soft px-2.5 py-1 text-slate-brand">Main Course</span>
        </div>
        <ul className="mt-2 space-y-2">
          {ITEMS.map((i) => (
            <li key={i.name} className="flex items-center gap-2 rounded-xl border border-line p-1.5">
              <Img src={i.img} alt="" eager className="h-9 w-9 rounded-lg object-cover" />
              <div className="flex-1 leading-tight">
                <p className="text-[10px] font-bold">{i.name}</p>
                <p className="text-[9px] text-slate-brand">{i.price}</p>
              </div>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-teal text-white"><Plus size={12} /></span>
            </li>
          ))}
        </ul>
        <div className="mt-auto rounded-full bg-teal py-2 text-center text-[11px] font-bold text-white shadow-teal">Place Order →</div>
      </div>
    </div>
  );
}

export function PhoneNotification({ className = '' }) {
  return (
    <div className={`rounded-[2rem] border-[6px] border-navy bg-white p-4 shadow-lift ${className}`} aria-hidden="true">
      <div className="mx-auto mb-3 h-3 w-14 rounded-full bg-navy" />
      <div className="grid place-items-center text-center">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-teal-light text-teal-dark"><Bell size={20} /></span>
        <p className="mt-2 text-lg font-extrabold leading-tight">New Order</p>
        <p className="text-sm text-slate-brand">Table #5</p>
        <span className="mt-3 rounded-full bg-teal px-5 py-2 text-xs font-bold text-white">View Order</span>
      </div>
    </div>
  );
}
