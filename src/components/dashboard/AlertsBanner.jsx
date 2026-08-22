import { AlertTriangle, CalendarClock } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/format';

function AlertGroup({ title, icon: Icon, tone, items, showDate }) {
  if (items.length === 0) return null;
  const tones = {
    sun: 'bg-sun-50 ring-sun-200 text-sun-500',
    coral: 'bg-coral-50 ring-coral-200 text-coral-600',
  };

  return (
    <div className={`flex-1 rounded-[1.75rem] p-5 shadow-soft ring-1 ring-inset ${tones[tone]}`}>
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4" strokeWidth={2.4} />
        <p className="text-sm font-bold">{title}</p>
        <span className="ml-auto rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-bold">
          {items.length}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {items.slice(0, 4).map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2 text-xs font-medium text-slate-700"
          >
            <span className="truncate pr-2">{item.label}</span>
            <span className="flex shrink-0 items-center gap-2">
              {showDate && <span className="text-slate-400">{formatDate(item.dataVencimento)}</span>}
              <span className="font-bold">{formatCurrency(item.valor)}</span>
            </span>
          </li>
        ))}
        {items.length > 4 && (
          <li className="text-center text-xs font-semibold opacity-70">
            + {items.length - 4} outro(s)
          </li>
        )}
      </ul>
    </div>
  );
}

export default function AlertsBanner({ dueToday, overdue }) {
  if (dueToday.length === 0 && overdue.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <AlertGroup
        title="Contas que vencem hoje"
        icon={CalendarClock}
        tone="sun"
        items={dueToday}
      />
      <AlertGroup
        title="Pagamentos atrasados"
        icon={AlertTriangle}
        tone="coral"
        items={overdue}
        showDate
      />
    </div>
  );
}
