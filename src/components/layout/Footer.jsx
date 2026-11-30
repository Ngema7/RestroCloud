import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { BRAND, FOOTER_LINKS } from '@/config/site';

// Replace '#' with real profile URLs when available.
const SOCIALS = [
  { icon: Facebook, label: 'Facebook', href: '#' },
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Twitter, label: 'Twitter', href: '#' },
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
];

export default function Footer() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            {BRAND.tagline} Restaurant website, QR ordering, orders, staff, billing and analytics in one place.
          </p>
          <div className="mt-5 flex gap-3">
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} aria-label={label} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-teal">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div key={title}>
            <h3 className="text-sm font-bold text-white">{title}</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {links.map((l) => (
                <li key={l.label}><Link to={l.to} className="text-slate-400 transition hover:text-teal">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="container-x py-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} RestroCloud. All rights reserved. Made in Nepal.
        </p>
      </div>
    </footer>
  );
}
