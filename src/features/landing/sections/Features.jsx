import { useRef } from 'react';
import SectionHeading from '@/components/common/SectionHeading';
import { FEATURES } from '../data/content';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';

function FeatureList({ hidden = false }) {
  return (
    <ul className="flex shrink-0 gap-4 pr-4" aria-hidden={hidden || undefined}>
      {FEATURES.map(({ icon: Icon, title, text }) => (
        <li
          key={title}
          className="group flex w-56 shrink-0 flex-col items-center rounded-2xl border border-line bg-white p-5 text-center shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-teal/40 hover:shadow-lift sm:w-60"
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-teal-light/60 text-teal-dark transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
            <Icon size={26} />
          </span>
          <h3 className="mt-4 text-base font-bold">{title}</h3>
          <p className="mt-1.5 text-sm text-slate-brand">{text}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Features() {
  const root = useRef(null);
  const tweenRef = useRef(null);

  useGsapContext(root, () => {
    gsap.from('.f-marquee', {
      y: 36, opacity: 0, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
    });

    // Infinite loop, moving left -> right. Track holds two identical lists, so -50% -> 0 repeats seamlessly.
    tweenRef.current = gsap.fromTo(
      '.f-track',
      { xPercent: -50 },
      { xPercent: 0, duration: 40, ease: 'none', repeat: -1 }
    );
  }, []);

  const pause = () => tweenRef.current?.pause();
  const play = () => tweenRef.current?.play();

  return (
    <section ref={root} id="features" className="section-y overflow-hidden" aria-labelledby="features-title">
      <div className="container-x">
        <SectionHeading id="features-title" label="Powerful Features" title="Everything You Need to Run a Modern Restaurant" />
      </div>

      <div
        className="f-marquee relative mt-10 overflow-x-auto py-6 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onMouseEnter={pause}
        onMouseLeave={play}
        onFocus={pause}
        onBlur={play}
        onTouchStart={pause}
        onTouchEnd={play}
      >
        <div className="f-track flex w-max">
          <FeatureList />
          <FeatureList hidden />
        </div>
      </div>
    </section>
  );
}