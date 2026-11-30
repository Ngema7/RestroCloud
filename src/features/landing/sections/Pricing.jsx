import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import Button from '@/components/common/Button';
import { PRICING } from '../data/content';
import useGsapContext from '@/hooks/useGsapContext';
import { gsap } from '@/lib/gsap';

export default function Pricing({ asPageHeader = false }) {
  const [yearly, setYearly] = useState(false);
  const root = useRef(null);
  useGsapContext(root, () => {
    gsap.from('.p-card', { y: 40, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 78%', once: true } });
  }, []);

  const price = (plan) => {
    const v = yearly ? plan.yearly : plan.monthly;
    return v == null ? '—' : v.toLocaleString();
  };

  return (
    <section ref={root} id="pricing" className={`section-y ${asPageHeader ? 'pt-32 lg:pt-40' : ''}`} aria-labelledby="pricing-title">
      <div className="container-x">
        <SectionHeading id="pricing-title" label="Pricing" title="Simple Pricing for Every Restaurant" description={PRICING.yearlyNote} />
        <div className="mt-8 flex justify-center">
          <div role="group" aria-label="Billing period" className="inline-flex rounded-full border border-line bg-white p-1 shadow-card">
            {[['Monthly', false], ['Yearly', true]].map(([label, val]) => (
              <button key={label} type="button" aria-pressed={yearly === val} onClick={() => setYearly(val)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${yearly === val ? 'bg-navy text-white' : 'text-slate-brand hover:text-navy'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-3 md:items-stretch">
          {PRICING.plans.map((plan) => (
            <article key={plan.id} className={`p-card relative flex flex-col rounded-3xl border p-7 ${plan.highlight ? 'border-teal bg-navy text-white shadow-lift md:-my-3' : 'border-line bg-white shadow-card'}`}>
              {plan.highlight && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-teal px-3 py-1 text-xs font-bold text-white">Most popular</span>}
              <h3 className="text-xl font-extrabold">{plan.name}</h3>
              <p className={`mt-1 text-sm ${plan.highlight ? 'text-slate-300' : 'text-slate-brand'}`}>{plan.tagline}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className={`text-sm font-semibold ${plan.highlight ? 'text-slate-300' : 'text-slate-brand'}`}>{PRICING.currency}</span>
                <span className="text-4xl font-extrabold">{price(plan)}</span>
                <span className={`text-sm ${plan.highlight ? 'text-slate-300' : 'text-slate-brand'}`}>/{yearly ? 'year' : 'month'}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5"><Check size={17} className="mt-0.5 shrink-0 text-teal" />{f}</li>
                ))}
              </ul>
              <Button to={plan.id === 'enterprise' ? '/contact' : '/signup'} variant={plan.highlight ? 'primary' : 'outline'} className="mt-8 w-full">{plan.cta}</Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
