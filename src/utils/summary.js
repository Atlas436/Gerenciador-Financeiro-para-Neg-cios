import { todayISO } from './format';

export const inPeriod = (isoDate, month, year) => {
  if (!isoDate) return false;
  const [y, m] = isoDate.split('-').map(Number);
  return y === year && m - 1 === month;
};

export const computeSummary = (incomes, expenses, { month, year }) => {
  const totalRecebido = incomes
    .filter((i) => i.status === 'pago' && inPeriod(i.dataPagamento, month, year))
    .reduce((sum, i) => sum + Number(i.valor || 0), 0);

  const totalAReceber = incomes
    .filter((i) => i.status !== 'pago' && inPeriod(i.dataVencimento, month, year))
    .reduce((sum, i) => sum + Number(i.valor || 0), 0);

  const totalDespesas = expenses
    .filter((e) => inPeriod(e.dataVencimento, month, year))
    .reduce((sum, e) => sum + Number(e.valor || 0), 0);

  const totalDespesasPagas = expenses
    .filter((e) => e.status === 'pago' && inPeriod(e.dataPagamento, month, year))
    .reduce((sum, e) => sum + Number(e.valor || 0), 0);

  const saldoLiquido = totalRecebido - totalDespesasPagas;

  return { totalRecebido, totalAReceber, totalDespesas, totalDespesasPagas, saldoLiquido };
};

export const getAlerts = (incomes, expenses) => {
  const today = todayISO();

  const dueToday = [
    ...incomes
      .filter((i) => i.status !== 'pago' && !i.semVencimento && i.dataVencimento === today)
      .map((i) => ({ id: i.id, label: i.cliente, valor: i.valor, kind: 'entrada' })),
    ...expenses
      .filter((e) => e.status !== 'pago' && !e.semVencimento && e.dataVencimento === today)
      .map((e) => ({ id: e.id, label: e.profissional, valor: e.valor, kind: 'saida' })),
  ];

  const overdue = [
    ...incomes
      .filter((i) => i.status !== 'pago' && !i.semVencimento && i.dataVencimento < today)
      .map((i) => ({ id: i.id, label: i.cliente, valor: i.valor, kind: 'entrada', dataVencimento: i.dataVencimento })),
    ...expenses
      .filter((e) => e.status !== 'pago' && !e.semVencimento && e.dataVencimento < today)
      .map((e) => ({ id: e.id, label: e.profissional, valor: e.valor, kind: 'saida', dataVencimento: e.dataVencimento })),
  ];

  return { dueToday, overdue };
};
