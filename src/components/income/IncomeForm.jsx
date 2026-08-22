import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Field, { inputClasses } from '../ui/Field';
import { PAYMENT_METHODS } from '../../context/FinanceContext';
import { todayISO } from '../../utils/format';

const EMPTY = {
  cliente: '',
  servico: '',
  valor: '',
  formaPagamento: 'PIX',
  dataVencimento: todayISO(),
  semVencimento: false,
  status: 'pendente',
};

export default function IncomeForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const toggleSemVencimento = (e) => {
    const semVencimento = e.target.checked;
    setForm((prev) => ({
      ...prev,
      semVencimento,
      dataVencimento: semVencimento ? '' : prev.dataVencimento || todayISO(),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.cliente.trim() || !form.valor) return;
    onSave({
      ...form,
      valor: Number(form.valor),
      dataVencimento: form.semVencimento ? null : form.dataVencimento,
      dataPagamento: form.status === 'pago' ? form.dataPagamento || todayISO() : null,
    });
  };

  return (
    <Modal title={initial ? 'Editar entrada' : 'Nova entrada'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Cliente">
          <input
            required
            className={inputClasses}
            value={form.cliente}
            onChange={set('cliente')}
            placeholder="Ex: Studio Aurora Design"
          />
        </Field>
        <Field label="Serviço">
          <input
            className={inputClasses}
            value={form.servico}
            onChange={set('servico')}
            placeholder="Ex: Gestão de redes sociais"
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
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
          <Field label="Forma de pagamento">
            <select className={inputClasses} value={form.formaPagamento} onChange={set('formaPagamento')}>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </Field>
        </div>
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
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-brand-500"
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
