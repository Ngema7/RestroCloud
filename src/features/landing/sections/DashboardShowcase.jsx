import { useRef } from 'react';
import { Check } from 'lucide-react';
import Button from '@/components/common/Button';
import DashboardMockup from '../mockups/DashboardMockup';
import { PhoneNotification } from '../mockups/PhoneMenu';
import { BENEFITS } from '../data/content';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';

export default function DashboardShowcase() {
  const root = useRef(null);
  useGsapContext(root, (mm) => {
    gsap.from('.d-visual', { x: -50, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
    gsap.from('.d-copy > *', { y: 28, opacity: 0, duration: 0.6, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
    mm.add('(min-width: 1024px)', () => {
      gsap.to('.d-phone', { y: -30, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  }, []);
  return (
    <section ref={root} id="dashboard" className="section-y relative overflow-hidden" aria-labelledby="why-title">
      <svg className="pointer-events-none absolute -bottom-2 right-0 hidden w-[55%] max-w-2xl text-teal/15 md:block" viewBox="0 0 600 200" aria-hidden="true">
        <path fill="currentColor" d="M0 200 L120 90 L180 140 L280 30 L380 130 L440 80 L600 200Z" />
        <path fill="currentColor" opacity=".7" d="M380 200 L430 140 L450 120 L470 140 L520 200Z" />
      </svg>
      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div className="d-visual relative pb-16 pr-0 sm:pr-16 lg:pb-10">
          <DashboardMockup />
          <PhoneNotification className="d-phone absolute -bottom-2 right-2 w-36 sm:right-0 sm:w-44" />
        </div>
        <div className="d-copy">
          <h2 id="why-title" className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.6rem]">Why Choose <span className="text-teal">RestroCloud?</span></h2>
          <p className="mt-3 text-base font-medium text-navy/80 sm:text-lg">Built for the modern restaurant business in Nepal.</p>
          <ul className="mt-6 space-y-3.5">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-3 text-sm font-semibold sm:text-base">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal text-white"><Check size={14} strokeWidth={3} /></span>{b}
              </li>
            ))}
          </ul>
          <Button to="/about" variant="outline" className="mt-8">Learn More →</Button>
        </div>
      </div>
    </section>
  );
}
