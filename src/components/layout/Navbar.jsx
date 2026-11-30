import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import Button from '@/components/common/Button';
import { NAV_LINKS } from '@/config/site';
import useScrolled from '@/hooks/useScrolled';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

function Dropdown({ item }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 rounded-md px-1 py-2 text-sm font-semibold text-navy hover:text-teal-dark"
      >
        {item.label}
        <ChevronDown size={15} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div
        className={`absolute left-1/2 top-full w-64 -translate-x-1/2 pt-2 transition-all duration-200 ${open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
      >
        <ul className="rounded-2xl border border-line bg-white p-2 shadow-lift">
          {item.children.map((c) => (
            <li key={c.label}>
              <Link to={c.to} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 hover:bg-soft">
                <span className="block text-sm font-semibold text-navy">{c.label}</span>
                <span className="block text-xs text-slate-brand">{c.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Navbar() {
  const scrolled = useScrolled();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const headerRef = useRef(null);
  const { pathname } = useLocation();

  // Entrance animation. StrictMode-safe: fixed end values + clearProps on cleanup.
  useEffect(() => {
    const el = headerRef.current;
    if (!el || prefersReducedMotion()) return undefined;
    const tween = gsap.fromTo(
      el,
      { y: -40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
    return () => {
      tween.kill();
      gsap.set(el, { clearProps: 'transform,opacity' });
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${scrolled || mobileOpen ? 'bg-white/90 shadow-card backdrop-blur-md' : 'bg-transparent'}`}
      >
        <nav className="container-x flex h-16 items-center justify-between lg:h-20" aria-label="Main">
          <Logo />
          <div className="hidden items-center gap-9 lg:flex">
            {NAV_LINKS.map((item) =>
              item.children ? <Dropdown key={item.label} item={item} /> : (
                <Link key={item.label} to={item.to} className="text-sm font-semibold text-navy hover:text-teal-dark">{item.label}</Link>
              )
            )}
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <Button to="/login" variant="secondary" size="sm" className="shadow-card">Login</Button>
            <Button to="/signup" size="sm">Get Started Free →</Button>
          </div>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg text-navy lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-drawer"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </header>

      {/* Mobile drawer (outside <header> so backdrop-filter doesn't break `fixed`) */}
      <div
        id="mobile-drawer"
        className={`fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-white px-5 pb-10 pt-4 transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'}`}
      >
        <ul className="divide-y divide-line">
          {NAV_LINKS.map((item) => (
            <li key={item.label} className="py-1">
              {item.children ? (
                <>
                  <button
                    type="button"
                    aria-expanded={expanded === item.label}
                    onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                    className="flex w-full items-center justify-between py-3 text-base font-semibold"
                  >
                    {item.label}
                    <ChevronDown size={18} className={`transition-transform ${expanded === item.label ? 'rotate-180' : ''}`} />
                  </button>
                  {expanded === item.label && (
                    <ul className="mb-2 space-y-1 pl-3">
                      {item.children.map((c) => (
                        <li key={c.label}><Link to={c.to} onClick={closeMenu} className="block rounded-lg py-2 text-sm text-slate-brand">{c.label}</Link></li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <Link to={item.to} onClick={closeMenu} className="block py-3 text-base font-semibold">{item.label}</Link>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-3">
          <Button to="/login" variant="secondary" onClick={closeMenu}>Login</Button>
          <Button to="/signup" onClick={closeMenu}>Get Started Free →</Button>
        </div>
      </div>
    </>
  );
}