import { useRef } from 'react';
import SectionHeading from '@/components/common/SectionHeading';
import { STEPS } from '../data/content';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';

export default function HowItWorks() {
  const root = useRef(null);
  useGsapContext(root, () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
    tl.from('.s-step', { y: 30, opacity: 0, duration: 0.55, stagger: 0.22, ease: 'power3.out' })
      .from('.s-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.5, stagger: 0.22, ease: 'power2.out' }, 0.2);
  }, []);
  return (
    <section ref={root} id="how-it-works" className="section-y bg-white" aria-labelledby="how-title">
      <div className="container-x">
        <SectionHeading id="how-title" label="How It Works" title="From Table Scan to Kitchen in Four Steps" />
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="s-step relative text-center">
              {i < STEPS.length - 1 && (
                <span className="s-line absolute left-[calc(50%+3rem)] top-8 hidden h-px w-[calc(100%-6rem)] border-t-2 border-dashed border-teal/50 lg:block" aria-hidden="true" />
              )}
              <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-teal text-white shadow-teal">
                <Icon size={28} />
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-navy text-xs font-bold">{i + 1}</span>
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mx-auto mt-2 max-w-[16rem] text-sm text-slate-brand">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
