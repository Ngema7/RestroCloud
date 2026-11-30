const COPY = {
  privacy: ['Privacy Policy', 'Our full privacy policy will be published before launch. RestroCloud is designed to keep each restaurant’s data isolated and protected.'],
  terms: ['Terms of Service', 'Our terms of service will be published before launch.'],
};
export default function LegalPage({ kind }) {
  const [title, text] = COPY[kind];
  return (
    <section className="section-y pt-32 lg:pt-40">
      <div className="container-x max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p className="mt-4 text-slate-brand">{text}</p>
      </div>
    </section>
  );
}
