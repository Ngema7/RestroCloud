import { Link } from 'react-router-dom';

export function LogoMark({ className = 'h-9 w-9', dark = false }) {
  const cloud = dark ? '#FFFFFF' : '#14B8A6';
  const dome = dark ? '#14B8A6' : '#101D2E';
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
      <path d="M12 33a9 9 0 0 1-.6-17.97A12.5 12.5 0 0 1 35.5 13 10 10 0 0 1 37 33z" fill={cloud} />
      <path d="M16 27a8 8 0 0 1 16 0z" fill={dome} />
      <rect x="13" y="27" width="22" height="2.4" rx="1.2" fill={dome} />
      <circle cx="24" cy="18.6" r="1.4" fill={dome} />
    </svg>
  );
}

export default function Logo({ dark = false, className = '' }) {
  return (
    <Link to="/" aria-label="RestroCloud home" className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark dark={dark} />
      <span className={`text-xl font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy'}`}>
        Restro<span className="text-teal">Cloud</span>
      </span>
    </Link>
  );
}
