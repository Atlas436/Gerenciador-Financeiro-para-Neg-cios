export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-soft backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}
