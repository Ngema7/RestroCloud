import Button from '@/components/common/Button';
export default function NotFoundPage() {
  return (
    <section className="grid min-h-[70vh] place-items-center px-5 pt-24 text-center">
      <div>
        <p className="text-6xl font-extrabold text-teal">404</p>
        <h1 className="mt-3 text-2xl font-extrabold">This page doesn’t exist</h1>
        <p className="mt-2 text-slate-brand">The link may be wrong or the page may have moved.</p>
        <Button to="/" className="mt-6">Back to home</Button>
      </div>
    </section>
  );
}
