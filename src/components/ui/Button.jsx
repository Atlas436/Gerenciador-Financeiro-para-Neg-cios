const VARIANTS = {
  primary:
    'bg-brand-500 text-white shadow-soft hover:bg-brand-600 active:scale-[0.98]',
  secondary:
    'bg-white text-brand-700 ring-1 ring-inset ring-brand-200 hover:bg-brand-50 active:scale-[0.98]',
  ghost: 'text-slate-500 hover:bg-black/5 active:scale-[0.98]',
  coral:
    'bg-coral-500 text-white shadow-soft hover:bg-coral-600 active:scale-[0.98]',
};

export default function Button({
  children,
  variant = 'primary',
  className = '',
  icon: Icon,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4" strokeWidth={2.4} />}
      {children}
    </button>
  );
}
