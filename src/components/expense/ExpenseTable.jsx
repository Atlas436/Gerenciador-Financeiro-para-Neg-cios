import { CheckCircle2, FileText, Paperclip, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';
import { deriveStatus } from '../../utils/status';

export default function ExpenseTable({ expenses, onMarkPaid, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-400">
        Nenhuma saída encontrada para este filtro.
      </div>
    );
  }

  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-[900px] border-separate border-spacing-y-2 text-sm">
        <thead>
          <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
            <th className="px-4 py-2">Profissional / Fornecedor</th>
            <th className="px-4 py-2">Categoria</th>
            <th className="px-4 py-2">Valor</th>
            <th className="px-4 py-2">Vencimento</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Comprovante</th>
            <th className="px-4 py-2 text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const status = deriveStatus(expense);
            return (
              <tr key={expense.id} className="rounded-2xl bg-white/80 shadow-soft">
                <td className="rounded-l-2xl px-4 py-3 font-semibold text-slate-700">
                  {expense.profissional}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-500"
                    title={expense.categoria === 'Outro' ? expense.categoriaDescricao : undefined}
                  >
                    {expense.categoria === 'Outro' && expense.categoriaDescricao
                      ? `Outro: ${expense.categoriaDescricao}`
                      : expense.categoria}
                  </span>
                </td>
                <td className="px-4 py-3 font-bold text-coral-600">{formatCurrency(expense.valor)}</td>
                <td className="px-4 py-3 text-slate-500">
                  {expense.semVencimento ? (
                    <span className="italic text-slate-400">Sem vencimento</span>
                  ) : (
                    formatDate(expense.dataVencimento)
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={status} />
                </td>
                <td className="px-4 py-3">
                  {expense.comprovante ? (
                    <a
                      href={expense.comprovante.dataUrl}
                      download={expense.comprovante.name}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Ver
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                      <Paperclip className="h-3.5 w-3.5" />
                      —
                    </span>
                  )}
                </td>
                <td className="rounded-r-2xl px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    {status !== 'pago' && (
                      <button
                        onClick={() => onMarkPaid(expense.id)}
                        title="Marcar como pago"
                        className="rounded-xl p-2 text-brand-500 transition hover:bg-brand-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(expense)}
                      title="Editar"
                      className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(expense.id)}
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
