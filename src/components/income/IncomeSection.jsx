import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import IncomeTable from './IncomeTable';
import IncomeForm from './IncomeForm';
import { deriveStatus } from '../../utils/status';
import { compareByDueDate } from '../../utils/format';

const FILTERS = [
  { id: 'todos', label: 'Todos' },
  { id: 'pago', label: 'Pagos' },
  { id: 'pendente', label: 'Pendentes' },
  { id: 'atrasado', label: 'Atrasados' },
];

export default function IncomeSection() {
  const { incomes, addIncome, updateIncome, deleteIncome, markIncomePaid } = useFinance();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    return incomes
      .filter((i) => {
        if (filter === 'todos') return true;
        return deriveStatus(i) === filter;
      })
      .filter((i) => {
        const term = search.trim().toLowerCase();
        if (!term) return true;
        return i.cliente.toLowerCase().includes(term) || i.servico?.toLowerCase().includes(term);
      })
      .sort(compareByDueDate);
  }, [incomes, filter, search]);

  const handleSave = (data) => {
    if (editing) updateIncome(editing.id, data);
    else addIncome(data);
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
            placeholder="Buscar cliente ou serviço..."
            className="w-64 rounded-2xl border border-white/60 bg-white/80 py-2.5 pl-10 pr-4 text-sm shadow-soft outline-none focus:ring-2 focus:ring-brand-200"
          />
        </div>
        <Button icon={Plus} onClick={() => { setEditing(null); setFormOpen(true); }}>
          Nova entrada
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === f.id
                ? 'bg-brand-500 text-white shadow-soft'
                : 'bg-white/70 text-slate-500 hover:bg-brand-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card className="p-4 sm:p-5">
        <IncomeTable
          incomes={filtered}
          onMarkPaid={markIncomePaid}
          onEdit={(income) => {
            setEditing(income);
            setFormOpen(true);
          }}
          onDelete={(id) => {
            if (window.confirm('Excluir esta entrada?')) deleteIncome(id);
          }}
        />
      </Card>

      {formOpen && (
        <IncomeForm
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
