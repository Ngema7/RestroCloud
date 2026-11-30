import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import SectionHeading from '@/components/common/SectionHeading';
import Button from '@/components/common/Button';
import { BRAND } from '@/config/site';

const field = 'mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30';

export default function ContactPage() {
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!f.name.trim()) err.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) err.email = 'Enter a valid email address.';
    if (f.message.trim().length < 10) err.message = 'Write at least 10 characters.';
    setErrors(err);
    if (Object.keys(err).length) return;
    // Frontend-only phase: hand off to the visitor's email app. Replace with an API call later.
    const body = encodeURIComponent(`${f.message}\n\n— ${f.name} (${f.email})`);
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent('RestroCloud enquiry')}&body=${body}`;
  };

  return (
    <section className="section-y pt-32 lg:pt-40">
      <div className="container-x">
        <SectionHeading label="Contact" title="Talk to the RestroCloud team" description="Questions about plans, setup or your restaurant? Send us a message." />
        <div className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-[1fr_1.3fr]">
          <ul className="space-y-5 text-sm">
            {[[Mail, BRAND.email], [Phone, BRAND.phone], [MapPin, BRAND.location]].map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-light text-teal-dark"><Icon size={18} /></span>{text}</li>
            ))}
          </ul>
          <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl border border-line bg-white p-6 shadow-card">
            {[['name', 'Name', 'text'], ['email', 'Email', 'email']].map(([k, l, t]) => (
              <div key={k}>
                <label htmlFor={k} className="text-sm font-semibold">{l}</label>
                <input id={k} type={t} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} className={field} />
                {errors[k] && <p id={`${k}-err`} className="mt-1 text-xs text-red-600">{errors[k]}</p>}
              </div>
            ))}
            <div>
              <label htmlFor="message" className="text-sm font-semibold">Message</label>
              <textarea id="message" rows="4" value={f.message} onChange={set('message')} aria-invalid={!!errors.message} className={field} />
              {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
            </div>
            <Button type="submit" className="w-full">Send message</Button>
          </form>
        </div>
      </div>
    </section>
  );
}
