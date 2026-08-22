import { todayISO } from './format';

/**
 * Deriva o status visual (pago | pendente | atrasado) a partir do
 * status bruto salvo no registro + data de vencimento.
 */
export const deriveStatus = (record) => {
  if (record.status === 'pago') return 'pago';
  if (record.semVencimento) return 'pendente';
  const today = todayISO();
  if (record.dataVencimento && record.dataVencimento < today) return 'atrasado';
  return 'pendente';
};

export const isDueToday = (record) =>
  record.status !== 'pago' && !record.semVencimento && record.dataVencimento === todayISO();

export const STATUS_META = {
  pago: {
    label: 'Pago',
    classes: 'bg-brand-100 text-brand-700 ring-1 ring-inset ring-brand-300/70',
    dot: 'bg-brand-500',
  },
  pendente: {
    label: 'Pendente',
    classes: 'bg-sun-100 text-sun-500 ring-1 ring-inset ring-sun-300/70',
    dot: 'bg-sun-400',
  },
  atrasado: {
    label: 'Atrasado',
    classes: 'bg-coral-100 text-coral-600 ring-1 ring-inset ring-coral-300/70',
    dot: 'bg-coral-500',
  },
};
