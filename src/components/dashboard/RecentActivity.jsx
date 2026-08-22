import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import { formatCurrency, formatDate, compareByDueDate } from '../../utils/format';
import { deriveStatus } from '../../utils/status';
import { inPeriod } from '../../utils/summary';

export default function RecentActivity({ incomes, expenses, period }) {
  const merged = [
    ...incomes
      .filter((i) => inPeriod(i.dataVencimento, period.month, period.year))
      .map((i) => ({
        id: `in-${i.id}`,
        label: i.cliente,
        detail: i.servico,
        valor: i.valor,
        dataVencimento: i.dataVencimento,
        semVencimento: i.semVencimento,
        status: deriveStatus(i),
        kind: 'entrada',
      })),
    ...expenses
      .filter((e) => inPeriod(e.dataVencimento, period.month, period.year))
      .map((e) => ({
        id: `ex-${e.id}`,
        label: e.profissional,
        detail: e.categoria === 'Outro' && e.categoriaDescricao ? e.categoriaDescricao : e.categoria,
        valor: e.valor,
        dataVencimento: e.dataVencimento,
        semVencimento: e.semVencimento,
        status: deriveStatus(e),
        kind: 'saida',
      })),
  ]
    .sort(compareByDueDate)
    .slice(0, 8);

  return (
    <Card>
      <h3 className="font-heading mb-4 text-lg font-bold text-emerald-950">
        Atividade do período
      </h3>
      {merged.length === 0 ? (
        <p className="text-sm text-slate-400">Nenhum lançamento neste período.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-slate-100">
          {merged.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  item.kind === 'entrada' ? 'bg-brand-50 text-brand-600' : 'bg-coral-50 text-coral-600'
                }`}
              >
                {item.kind === 'entrada' ? (
                  <ArrowDownCircle className="h-4 w-4" />
                ) : (
                  <ArrowUpCircle className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-700">{item.label}</p>
                <p className="truncate text-xs text-slate-400">
                  {item.detail} ·{' '}
                  {item.semVencimento ? 'sem vencimento' : `vence ${formatDate(item.dataVencimento)}`}
                </p>
              </div>
              <p
                className={`shrink-0 text-sm font-bold ${
                  item.kind === 'entrada' ? 'text-brand-600' : 'text-coral-600'
                }`}
              >
                {item.kind === 'entrada' ? '+' : '−'} {formatCurrency(item.valor)}
              </p>
              <div className="hidden shrink-0 sm:block">
                <StatusBadge status={item.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
