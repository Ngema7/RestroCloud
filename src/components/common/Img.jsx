import { useState } from 'react';

/** Image with graceful fallback so a broken URL never leaves an empty hole. */
export default function Img({ src, alt, className = '', eager = false, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div role="img" aria-label={alt} className={`bg-gradient-to-br from-teal-light to-slate-200 ${className}`} />;
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
