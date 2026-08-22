export const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value) || 0);

export const formatDate = (isoDate) => {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
};

export const todayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
};

export const monthLabel = (monthIndex) =>
  [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ][monthIndex];

/** Ordena por vencimento (mais recente primeiro); registros sem vencimento vão para o fim. */
export const compareByDueDate = (a, b) => {
  if (!a.dataVencimento && !b.dataVencimento) return 0;
  if (!a.dataVencimento) return 1;
  if (!b.dataVencimento) return -1;
  return a.dataVencimento < b.dataVencimento ? 1 : -1;
};
