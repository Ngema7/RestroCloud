import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import Img from '@/components/common/Img';
import { TESTIMONIALS } from '../data/content';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import useGsapContext from '@/hooks/useGsapContext';

function Card({ t, className = '' }) {
  return (
    <figure className={`t-card flex h-full items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-card ${className}`}>
      <Img src={t.avatar} alt={`Portrait of ${t.name}`} width="56" height="56" className="h-14 w-14 shrink-0 rounded-full object-cover" />
      <div>
        <div className="flex gap-0.5 text-amber-400" aria-label={`${t.rating} out of 5 stars`}>
          {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
        </div>
        <blockquote className="mt-2 text-sm font-medium leading-relaxed">“{t.quote}”</blockquote>
        <figcaption className="mt-3 text-xs"><span className="block font-bold">{t.name}</span><span className="text-slate-brand">{t.role}</span></figcaption>
      </div>
    </figure>
  );
}

export default function Testimonials() {
  const root = useRef(null);
  const mobileRef = useRef(null);
  const [i, setI] = useState(0);
  const go = (d) => setI((p) => (p + d + TESTIMONIALS.length) % TESTIMONIALS.length);

  useGsapContext(root, () => {
    gsap.from('.t-grid .t-card', { y: 32, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 80%', once: true } });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !mobileRef.current) return undefined;
    const tween = gsap.fromTo(mobileRef.current, { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power2.out' });
    return () => tween.kill();
  }, [i]);

  return (
    <section ref={root} id="testimonials" className="section-y" aria-labelledby="testi-title">
      <div className="container-x">
        <SectionHeading id="testi-title" label="Trusted by Restaurants" title="What Our Customers Say" />
        {/* Tablet & desktop grid */}
        <div className="t-grid mt-10 hidden gap-5 md:grid md:grid-cols-3">
          {TESTIMONIALS.map((t) => <Card key={t.name} t={t} />)}
        </div>
        {/* Mobile carousel */}
        <div className="mt-10 md:hidden" role="region" aria-roledescription="carousel" aria-label="Customer testimonials">
          <div ref={mobileRef} aria-live="polite"><Card t={TESTIMONIALS[i]} /></div>
          <div className="mt-5 flex items-center justify-center gap-4">
            <button type="button" aria-label="Previous testimonial" onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white"><ChevronLeft size={18} /></button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((t, idx) => (
                <button key={t.name} type="button" aria-label={`Show testimonial ${idx + 1}`} aria-current={idx === i} onClick={() => setI(idx)} className={`h-2 rounded-full transition-all ${idx === i ? 'w-6 bg-teal' : 'w-2 bg-line'}`} />
              ))}
            </div>
            <button type="button" aria-label="Next testimonial" onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white"><ChevronRight size={18} /></button>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate-brand">Sample testimonials shown for layout. Replace with verified customer reviews before launch.</p>
      </div>
    </section>
  );
}
