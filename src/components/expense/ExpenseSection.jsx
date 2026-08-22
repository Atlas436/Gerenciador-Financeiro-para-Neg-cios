import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ExpenseTable from './ExpenseTable';
import ExpenseForm from './ExpenseForm';
import { deriveStatus } from '../../utils/status';
import { compareByDueDate } from '../../utils/format';

const FILTERS = [
  { id: 'todos', label: 'Todos' },
  { id: 'pago', label: 'Pagos' },
  { id: 'pendente', label: 'Pendentes' },
  { id: 'atrasado', label: 'Atrasados' },
];

export default function ExpenseSection() {
  const { expenses, addExpense, updateExpense, deleteExpense, markExpensePaid } = useFinance();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => {
        if (filter === 'todos') return true;
        return deriveStatus(e) === filter;
      })
      .filter((e) => {
        const term = search.trim().toLowerCase();
        if (!term) return true;
        return (
          e.profissional.toLowerCase().includes(term) || e.categoria?.toLowerCase().includes(term)
        );
      })
      .sort(compareByDueDate);
  }, [expenses, filter, search]);

  const handleSave = (data) => {
    if (editing) updateExpense(editing.id, data);
    else addExpense(data);
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar profissional ou categoria..."
            className="w-64 rounded-2xl border border-white/60 bg-white/80 py-2.5 pl-10 pr-4 text-sm shadow-soft outline-none focus:ring-2 focus:ring-brand-200"
          />
        </div>
        <Button icon={Plus} variant="coral" onClick={() => { setEditing(null); setFormOpen(true); }}>
          Nova saída
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === f.id
                ? 'bg-coral-500 text-white shadow-soft'
                : 'bg-white/70 text-slate-500 hover:bg-coral-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card className="p-4 sm:p-5">
        <ExpenseTable
          expenses={filtered}
          onMarkPaid={markExpensePaid}
          onEdit={(expense) => {
            setEditing(expense);
            setFormOpen(true);
          }}
          onDelete={(id) => {
            if (window.confirm('Excluir esta saída?')) deleteExpense(id);
          }}
        />
      </Card>

      {formOpen && (
        <ExpenseForm
          initial={editing}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
