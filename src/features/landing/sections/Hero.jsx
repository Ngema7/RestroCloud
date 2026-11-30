import { useRef, useState } from 'react';
import { Play, Zap, Store, Star, ShieldCheck } from 'lucide-react';
import Button from '@/components/common/Button';
import Img from '@/components/common/Img';
import PhoneMenu from '../mockups/PhoneMenu';
import QrStand from '../mockups/QrStand';
import DemoModal from './DemoModal';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';
import { IMAGES } from '@/config/site';

const STATS = [
  { icon: Store, value: 500, suffix: '+', label: 'Restaurants' },
  { icon: Star, value: 4.9, suffix: '/5', label: 'Customer Rating', decimals: 1 },
  { icon: ShieldCheck, text: 'Secure & Reliable', label: '' },
];
const HEADLINE = [['One', 'Platform.'], ['Complete', 'Restaurant', 'Management.']];

export default function Hero() {
  const root = useRef(null);
  const [demoOpen, setDemoOpen] = useState(false);

  useGsapContext(root, () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 });
    tl.from('.h-badge', { y: 16, opacity: 0, duration: 0.5 })
      .from('.h-word', { yPercent: 110, opacity: 0, duration: 0.7, stagger: 0.07 }, '-=0.2')
      .from('.h-desc', { y: 20, opacity: 0, duration: 0.6 }, '-=0.35')
      .from('.h-cta', { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.3')
      .from('.h-stat', { y: 16, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.3');

    // Photo reveal
    gsap.fromTo('.h-bg', { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.3, ease: 'power3.inOut' });

    // QR stand and phone "placed" on the table (no floating)
    gsap.from('.h-qr', { y: 30, opacity: 0, duration: 0.9, delay: 0.55, ease: 'power3.out' });
    gsap.from('.h-phone', { y: 40, opacity: 0, duration: 0.9, delay: 0.7, ease: 'power3.out' });

    // Counters
    root.current.querySelectorAll('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || '0', 10);
      const o = { v: 0 };
      el.textContent = (0).toFixed(dec);
      gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', delay: 0.9, onUpdate: () => { el.textContent = o.v.toFixed(dec); } });
    });
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-soft pt-24 lg:pt-28" aria-labelledby="hero-title">
      {/* Photo background: right side on desktop, full block on mobile */}
      <div className="h-bg absolute inset-0 lg:left-[28%]">
        <Img src={IMAGES.hero} alt="Warmly lit restaurant interior with wooden tables" eager className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-soft via-soft/85 to-soft/70 lg:bg-gradient-to-r lg:from-soft lg:via-soft/40 lg:to-transparent" />

        {/* Wooden table surface that the QR stand and phone sit on */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-b from-[#9a6a3f] via-[#6f4527] to-[#3f2413] shadow-[inset_0_2px_0_rgba(255,255,255,.18)] [clip-path:polygon(0_22%,100%_0,100%_100%,0_100%)] lg:h-[30%] lg:[mask-image:linear-gradient(to_right,transparent,black_35%)]"
        />
      </div>

      <div className="container-x relative grid items-center gap-10 pb-16 sm:pb-20 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-6">
        <div>
          <p className="h-badge inline-flex items-center gap-2 rounded-full bg-teal-light px-3.5 py-1.5 text-xs font-semibold text-navy sm:text-sm">
            <Zap size={14} className="text-teal-dark" /> Complete Restaurant Management Solution
          </p>
          <h1 id="hero-title" className="mt-5 text-[2.5rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4rem]">
            {HEADLINE.map((line, li) => (
              <span key={li} className="block">
                {line.map((w) => (
                  <span key={w} className="mr-[0.25em] inline-block overflow-hidden align-bottom pb-1">
                    <span className={`h-word inline-block ${w === 'Restaurant' ? 'text-teal' : ''}`}>{w}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="h-desc mt-5 max-w-md text-base font-medium text-navy/85 sm:text-lg">
            Digitize your restaurant with RestroCloud — from online presence to QR ordering, order management and more.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/signup" size="lg" className="h-cta">Get Started Free →</Button>
            <Button variant="secondary" size="lg" className="h-cta" onClick={() => setDemoOpen(true)}>
              <span className="grid h-6 w-6 place-items-center rounded-full bg-navy text-white"><Play size={11} fill="currentColor" /></span> Watch Demo
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-4">
            {STATS.map(({ icon: Icon, value, suffix, label, decimals, text }) => (
              <li key={text || label} className="h-stat flex items-center gap-2.5">
                <Icon className="text-teal-dark" size={26} />
                <div className="leading-tight">
                  <p className="text-base font-extrabold">
                    {text ? text : (<><span data-count={value} data-dec={decimals || 0}>{value}</span>{suffix}</>)}
                  </p>
                  {label && <p className="text-xs text-slate-brand">{label}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* QR stand + phone, standing on the table */}
        <div className="relative mx-auto mt-4 flex h-[400px] w-full max-w-md items-end justify-center gap-5 sm:h-[470px] sm:max-w-xl lg:h-[520px] lg:max-w-none lg:justify-end lg:pr-4">
          <div className="h-qr relative w-[40%] max-w-[210px]">
            <QrStand />
            <span aria-hidden="true" className="absolute -bottom-2 inset-x-1 h-4 rounded-full bg-black/40 blur-md" />
          </div>
          <div className="h-phone relative w-[44%] max-w-[250px]">
            <PhoneMenu className="rotate-[2deg]" />
            <span aria-hidden="true" className="absolute -bottom-2 inset-x-2 h-4 rounded-full bg-black/40 blur-md" />
          </div>
        </div>
      </div>

      {/* Curved bottom edge, blends into the Features section */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] z-10 h-10 w-full text-soft sm:h-16 lg:h-20"
      >
        <path fill="currentColor" d="M0 90V38C240 96 560 6 900 34C1130 53 1300 22 1440 0V90Z" />
      </svg>

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </section>
  );
}