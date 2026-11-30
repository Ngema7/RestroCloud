import { Link } from 'react-router-dom';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal';
const variants = {
  primary: 'bg-teal text-white shadow-teal hover:bg-teal-dark hover:-translate-y-0.5',
  secondary: 'bg-white text-navy border border-line hover:border-teal hover:text-teal-dark',
  outline: 'border border-navy/70 text-navy hover:bg-navy hover:text-white',
  dark: 'bg-navy text-white hover:bg-navy/90',
};
const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-6 py-3 text-sm sm:text-base', lg: 'px-7 py-3.5 text-base' };

/** Renders <Link> when `to` is given, <a> for `href`, otherwise <button>. */
export default function Button({ to, href, variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return <button type="button" className={cls} {...rest}>{children}</button>;
}
