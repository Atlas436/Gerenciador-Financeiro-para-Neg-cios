import { TrendingUp, Clock3, TrendingDown, PiggyBank } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

const CARD_STYLES = [
  { icon: TrendingUp, accent: 'from-brand-400 to-brand-600', ring: 'ring-brand-200' },
  { icon: Clock3, accent: 'from-sun-300 to-sun-500', ring: 'ring-sun-200' },
  { icon: TrendingDown, accent: 'from-coral-400 to-coral-600', ring: 'ring-coral-200' },
  { icon: PiggyBank, accent: 'from-sky-400 to-sky-600', ring: 'ring-sky-200' },
];

export default function SummaryCards({ summary }) {
  const cards = [
    { label: 'Total Recebido', value: summary.totalRecebido },
    { label: 'Total a Receber', value: summary.totalAReceber },
    { label: 'Total de Despesas', value: summary.totalDespesas },
    { label: 'Saldo Líquido', value: summary.saldoLiquido },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, idx) => {
        const style = CARD_STYLES[idx];
        const Icon = style.icon;
        const isNegative = card.label === 'Saldo Líquido' && card.value < 0;
        return (
          <div
            key={card.label}
            className={`relative overflow-hidden rounded-[1.75rem] bg-white/85 p-5 shadow-soft ring-1 ring-inset ${style.ring}`}
          >
            <div
              className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-15 blur-xl ${style.accent}`}
            />
            <div
              className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-soft ${style.accent}`}
            >
              <Icon className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {card.label}
            </p>
            <p
              className={`mt-1 font-heading text-2xl font-bold ${
                isNegative ? 'text-coral-600' : 'text-emerald-950'
              }`}
            >
              {formatCurrency(card.value)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
