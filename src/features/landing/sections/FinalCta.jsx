import { useRef } from 'react';
import Button from '@/components/common/Button';
import { LogoMark } from '@/components/common/Logo';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';

const Cloud = ({ className }) => (
  <svg viewBox="0 0 120 60" className={className} aria-hidden="true"><path fill="currentColor" d="M30 52a20 20 0 0 1-2-40 26 26 0 0 1 50-4 18 18 0 0 1 14 44z" /></svg>
);

export default function FinalCta() {
  const root = useRef(null);
  useGsapContext(root, () => {
    gsap.to('.c-cloud-a', { x: 24, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.c-cloud-b', { x: -20, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.from('.c-box', { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 85%', once: true } });
  }, []);
  return (
    <section ref={root} className="px-4 pb-16 sm:px-6 lg:pb-24" aria-labelledby="cta-title">
      <div className="c-box relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-navy px-6 py-12 text-white sm:px-12 sm:py-14">
        <Cloud className="c-cloud-a absolute -left-6 top-4 w-40 text-white/5 sm:w-56" />
        <Cloud className="c-cloud-b absolute -bottom-6 right-1/4 w-44 text-teal/10 sm:w-64" />
        <div className="relative flex flex-col items-center gap-8 text-center lg:flex-row lg:justify-between lg:text-left">
          <div className="flex flex-col items-center gap-5 lg:flex-row lg:gap-8">
            <LogoMark dark className="h-16 w-16 sm:h-20 sm:w-20" />
            <div>
              <h2 id="cta-title" className="text-2xl font-extrabold sm:text-3xl">Ready to Transform Your Restaurant?</h2>
              <p className="mt-2 max-w-xl text-slate-300">Join restaurants embracing smarter and simpler restaurant management with RestroCloud.</p>
            </div>
          </div>
          <Button to="/signup" size="lg">Get Started Free →</Button>
        </div>
      </div>
    </section>
  );
}
