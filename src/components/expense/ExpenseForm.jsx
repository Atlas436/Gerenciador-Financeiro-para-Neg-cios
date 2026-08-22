import { useRef, useState } from 'react';
import { Paperclip, X } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Field, { inputClasses } from '../ui/Field';
import { EXPENSE_CATEGORIES } from '../../context/FinanceContext';
import { todayISO } from '../../utils/format';

const EMPTY = {
  profissional: '',
  categoria: 'Custo Fixo',
  categoriaDescricao: '',
  valor: '',
  dataVencimento: todayISO(),
  semVencimento: false,
  status: 'pendente',
  comprovante: null,
};

const MAX_FILE_SIZE = 1.5 * 1024 * 1024;

export default function ExpenseForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [fileError, setFileError] = useState('');
  const fileInputRef = useRef(null);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleCategoriaChange = (e) => {
    const categoria = e.target.value;
    setForm((prev) => ({
      ...prev,
      categoria,
      categoriaDescricao: categoria === 'Outro' ? prev.categoriaDescricao : '',
    }));
  };

  const toggleSemVencimento = (e) => {
    const semVencimento = e.target.checked;
    setForm((prev) => ({
      ...prev,
      semVencimento,
      dataVencimento: semVencimento ? '' : prev.dataVencimento || todayISO(),
    }));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');
    if (file.size > MAX_FILE_SIZE) {
      setFileError('Arquivo muito grande. Limite de 1,5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        comprovante: { name: file.name, type: file.type, dataUrl: reader.result },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.profissional.trim() || !form.valor) return;
    onSave({
      ...form,
      valor: Number(form.valor),
      dataVencimento: form.semVencimento ? null : form.dataVencimento,
      dataPagamento: form.status === 'pago' ? form.dataPagamento || todayISO() : null,
    });
  };

  return (
    <Modal title={initial ? 'Editar saída' : 'Nova saída'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Profissional / Fornecedor">
          <input
            required
            className={inputClasses}
            value={form.profissional}
            onChange={set('profissional')}
            placeholder="Ex: Juliana Freitas (Designer)"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Categoria">
            <select className={inputClasses} value={form.categoria} onChange={handleCategoriaChange}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Valor (R$)">
            <input
              required
              type="number"
              min="0"
              step="0.01"
              className={inputClasses}
              value={form.valor}
              onChange={set('valor')}
              placeholder="0,00"
            />
          </Field>
        </div>
        {form.categoria === 'Outro' && (
          <Field label="Descreva a categoria">
            <input
              className={inputClasses}
              value={form.categoriaDescricao}
              onChange={set('categoriaDescricao')}
              placeholder="Ex: Equipamento novo"
            />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Data de vencimento">
            <div className="flex flex-wrap items-center gap-2">
              <input
                required={!form.semVencimento}
                disabled={form.semVencimento}
                type="date"
                className={`${inputClasses} min-w-0 flex-1 disabled:opacity-50`}
                value={form.dataVencimento || ''}
                onChange={set('dataVencimento')}
              />
              <label className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-coral-500"
                  checked={form.semVencimento}
                  onChange={toggleSemVencimento}
                />
                Sem vencimento
              </label>
            </div>
          </Field>
          <Field label="Status">
            <select className={inputClasses} value={form.status} onChange={set('status')}>
              <option value="pendente">Pendente</option>
              <option value="pago">Pago</option>
            </select>
          </Field>
        </div>
        {form.status === 'pago' && (
          <Field label="Data de pagamento">
            <input
              type="date"
              className={inputClasses}
              value={form.dataPagamento || todayISO()}
              onChange={set('dataPagamento')}
            />
          </Field>
        )}

        <Field label="Comprovante (opcional)">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-cream-50 px-3.5 py-2.5 text-xs font-semibold text-slate-500 transition hover:border-brand-300 hover:text-brand-600"
            >
              <Paperclip className="h-4 w-4" />
              Anexar arquivo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleFile}
            />
            {form.comprovante && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                {form.comprovante.name}
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, comprovante: null }))}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
          {fileError && <span className="text-xs font-medium text-coral-600">{fileError}</span>}
        </Field>

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">Salvar</Button>
        </div>
      </form>
    </Modal>
  );
}
