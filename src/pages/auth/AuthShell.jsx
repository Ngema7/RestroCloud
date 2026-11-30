import { Link } from 'react-router-dom';
import Button from '@/components/common/Button';
import { BRAND } from '@/config/site';

/** Placeholder shell. Real auth (Supabase Auth) will replace the body in the SaaS phase. */
export default function AuthShell({ title, subtitle, switchText, switchTo, switchLabel }) {
  const mail = `mailto:${BRAND.email}?subject=${encodeURIComponent('RestroCloud early access')}`;
  return (
    <section className="grid min-h-screen place-items-center bg-soft px-5 pb-16 pt-28">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-lift">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="mt-2 text-sm text-slate-brand">{subtitle}</p>
        <p className="mt-6 rounded-xl bg-teal-light/60 p-4 text-sm text-navy">Accounts are not open yet. Email us and we’ll let you know when RestroCloud is ready for your restaurant.</p>
        <Button href={mail} className="mt-6 w-full">Request early access</Button>
        <p className="mt-5 text-sm text-slate-brand">{switchText} <Link to={switchTo} className="font-semibold text-teal-dark hover:underline">{switchLabel}</Link></p>
      </div>
    </section>
  );
}
