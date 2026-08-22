import { CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';
import { deriveStatus } from '../../utils/status';

export default function IncomeTable({ incomes, onMarkPaid, onEdit, onDelete }) {
  if (incomes.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-400">
        Nenhuma entrada encontrada para este filtro.
      </div>
    );
  }

  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-[820px] border-separate border-spacing-y-2 text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
            <th className="px-4 py-2">Cliente</th>
            <th className="px-4 py-2">Serviço</th>
            <th className="px-4 py-2">Valor</th>
            <th className="px-4 py-2">Pagamento</th>
            <th className="px-4 py-2">Vencimento</th>
            <th className="px-4 py-2">Pago em</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2 text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {incomes.map((income) => {
            const status = deriveStatus(income);
            return (
              <tr key={income.id} className="rounded-2xl bg-white/80 shadow-soft">
                <td className="rounded-l-2xl px-4 py-3 font-semibold text-slate-700">
                  {income.cliente}
                </td>
                <td className="px-4 py-3 text-slate-500">{income.servico || '—'}</td>
                <td className="px-4 py-3 font-bold text-brand-700">{formatCurrency(income.valor)}</td>
                <td className="px-4 py-3 text-slate-500">{income.formaPagamento}</td>
                <td className="px-4 py-3 text-slate-500">
                  {income.semVencimento ? (
                    <span className="italic text-slate-400">Sem vencimento</span>
                  ) : (
                    formatDate(income.dataVencimento)
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(income.dataPagamento)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={status} />
                </td>
                <td className="rounded-r-2xl px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    {status !== 'pago' && (
                      <button
                        onClick={() => onMarkPaid(income.id)}
                        title="Marcar como pago"
                        className="rounded-xl p-2 text-brand-500 transition hover:bg-brand-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(income)}
                      title="Editar"
                      className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(income.id)}
                      title="Excluir"
                      className="rounded-xl p-2 text-coral-400 transition hover:bg-coral-50 hover:text-coral-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
