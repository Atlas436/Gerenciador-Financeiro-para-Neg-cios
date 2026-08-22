/** Formas orgânicas decorativas usadas como pano de fundo das telas. */
export default function Blobs() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-float-slow absolute -top-24 -left-20 h-80 w-80 rounded-full bg-brand-200/50 blur-3xl" />
      <div className="animate-float-slower absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-sun-200/40 blur-3xl" />
      <div className="animate-float-slow absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-coral-200/30 blur-3xl" />
    </div>
  );
}
