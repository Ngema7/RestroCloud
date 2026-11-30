import SectionHeading from '@/components/common/SectionHeading';
import FinalCta from '@/features/landing/sections/FinalCta';

const VALUES = [
  ['Simple for customers', 'Scan, browse, order. No app downloads, no waiting for a waiter.'],
  ['Efficient for staff', 'Orders reach the right people in real time, with roles that match each job.'],
  ['Powerful for owners', 'Billing, reports and staff controls in one dashboard.'],
  ['Secure by design', 'Every restaurant’s data is isolated, and every sensitive action is verified on the server.'],
];

export default function AboutPage() {
  return (
    <>
      <section className="section-y pt-32 lg:pt-40">
        <div className="container-x">
          <SectionHeading label="About RestroCloud" title="One platform for the whole restaurant" description="RestroCloud starts in Nepal with a clear goal: help restaurants of every size run their daily business from one reliable place." />
          <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2">
            {VALUES.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <h3 className="text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm text-slate-brand">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
