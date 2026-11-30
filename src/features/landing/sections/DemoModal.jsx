import { useEffect, useRef } from 'react';
import { X, ScanLine, BookOpen, ShoppingBag, ChefHat } from 'lucide-react';

const FLOW = [
  [ScanLine, 'Customer scans the table QR'], [BookOpen, 'Menu opens for that table'],
  [ShoppingBag, 'Customer submits the order'], [ChefHat, 'Kitchen and staff see it instantly'],
];

/** Frontend-only demo walkthrough (replace body with a real video embed when available). */
export default function DemoModal({ open, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-navy/70 p-4 backdrop-blur-sm" onClick={onClose} role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="demo-title" onClick={(e) => e.stopPropagation()} className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-lift sm:p-8">
        <button ref={closeRef} type="button" aria-label="Close demo" onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-soft hover:bg-line"><X size={18} /></button>
        <h2 id="demo-title" className="text-2xl font-extrabold">See RestroCloud in action</h2>
        <p className="mt-2 text-sm text-slate-brand">A quick look at how a table order flows through your restaurant. A full video demo is coming soon.</p>
        <ol className="mt-6 space-y-3">
          {FLOW.map(([Icon, text], i) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl border border-line bg-soft p-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-light text-teal-dark"><Icon size={20} /></span>
              <span className="text-sm font-semibold"><span className="text-slate-brand">Step {i + 1}: </span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
