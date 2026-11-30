import { useState } from 'react';
import { Plus } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import { FAQS } from '../data/content';

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="section-y bg-white" aria-labelledby="faq-title">
      <div className="container-x max-w-3xl">
        <SectionHeading id="faq-title" title="Frequently Asked Questions" />
        <div className="mt-10 divide-y divide-line rounded-3xl border border-line bg-soft">
          {FAQS.map((f, idx) => {
            const isOpen = open === idx;
            return (
              <div key={f.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-btn-${idx}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => setOpen(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold sm:px-6"
                  >
                    {f.q}
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-all duration-300 ${isOpen ? 'rotate-45 bg-teal text-white' : 'bg-white text-teal-dark'}`}><Plus size={16} /></span>
                  </button>
                </h3>
                <div id={`faq-panel-${idx}`} role="region" aria-labelledby={`faq-btn-${idx}`} className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden"><p className="px-5 pb-5 text-sm leading-relaxed text-slate-brand sm:px-6">{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
