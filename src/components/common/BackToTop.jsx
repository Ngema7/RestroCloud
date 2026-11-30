import { ArrowUp } from 'lucide-react';
import useScrolled from '@/hooks/useScrolled';

export default function BackToTop() {
  const show = useScrolled(600);
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed bottom-5 right-5 z-40 grid h-11 w-11 place-items-center rounded-full bg-teal text-white shadow-teal transition-all hover:bg-teal-dark ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
    >
      <ArrowUp size={20} />
    </button>
  );
}
