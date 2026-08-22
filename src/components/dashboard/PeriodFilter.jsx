import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthLabel } from '../../utils/format';

export default function PeriodFilter({ month, year, onChange }) {
  const shift = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    onChange({ month: m, year: y });
  };

  return (
    <div className="flex items-center gap-1.5 rounded-2xl bg-white/80 p-1.5 shadow-soft">
      <button
        onClick={() => shift(-1)}
        className="rounded-xl p-2 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
        aria-label="Mês anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="min-w-[9rem] text-center text-sm font-semibold text-emerald-950">
        {monthLabel(month)} {year}
      </span>
      <button
        onClick={() => shift(1)}
        className="rounded-xl p-2 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
        aria-label="Próximo mês"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
