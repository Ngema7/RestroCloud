export default function SectionHeading({ label, title, description, align = 'center', id }) {
  return (
    <div className={`mx-auto max-w-3xl ${align === 'center' ? 'text-center' : 'text-left'}`}>
      {label && (
        <p className={`mb-3 flex items-center gap-3 text-sm font-semibold text-teal-dark ${align === 'center' ? 'justify-center' : ''}`}>
          <span className="h-px w-8 bg-teal/60" aria-hidden="true" />
          {label}
          <span className={`h-px w-8 bg-teal/60 ${align === 'center' ? '' : 'hidden'}`} aria-hidden="true" />
        </p>
      )}
      <h2 id={id} className="text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base text-slate-brand sm:text-lg">{description}</p>}
    </div>
  );
}
