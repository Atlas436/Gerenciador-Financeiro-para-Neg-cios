import { formatCurrency, formatDate, monthLabel } from './format';
import { deriveStatus } from './status';

const STATUS_LABEL = { pago: 'Pago', pendente: 'Pendente', atrasado: 'Atrasado' };

const incomeRows = (incomes) =>
  incomes.map((i) => ({
    Cliente: i.cliente,
    Serviço: i.servico || '',
    'Valor (R$)': Number(i.valor || 0),
    'Forma de Pagamento': i.formaPagamento,
    'Data de Vencimento': formatDate(i.dataVencimento),
    'Data de Pagamento': formatDate(i.dataPagamento),
    Status: STATUS_LABEL[deriveStatus(i)],
  }));

const expenseRows = (expenses) =>
  expenses.map((e) => ({
    'Profissional/Fornecedor': e.profissional,
    Categoria: e.categoria,
    'Valor (R$)': Number(e.valor || 0),
    'Data de Vencimento': formatDate(e.dataVencimento),
    'Data de Pagamento': formatDate(e.dataPagamento),
    Status: STATUS_LABEL[deriveStatus(e)],
    Comprovante: e.comprovante ? e.comprovante.name : '',
  }));

const summaryRows = (summary, period) => [
  { Indicador: 'Período', Valor: `${monthLabel(period.month)} ${period.year}` },
  { Indicador: 'Total Recebido', Valor: formatCurrency(summary.totalRecebido) },
  { Indicador: 'Total a Receber', Valor: formatCurrency(summary.totalAReceber) },
  { Indicador: 'Total de Despesas', Valor: formatCurrency(summary.totalDespesas) },
  { Indicador: 'Saldo Líquido', Valor: formatCurrency(summary.saldoLiquido) },
];

export const exportToExcel = async (incomes, expenses, summary, period) => {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summaryRows(summary, period)), 'Resumo');
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(incomeRows(incomes)), 'Entradas');
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(expenseRows(expenses)), 'Saídas');
  XLSX.writeFile(workbook, `relatorio-financeiro-${period.year}-${period.month + 1}.xlsx`);
};

const toCsvValue = (value) => {
  const str = String(value ?? '');
  return /[",\n;]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

const rowsToCsv = (rows) => {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(',')];
  rows.forEach((row) => {
    lines.push(headers.map((h) => toCsvValue(row[h])).join(','));
  });
  return lines.join('\n');
};

export const exportToCSV = (incomes, expenses, summary, period) => {
  const parts = [
    '"RESUMO"',
    rowsToCsv(summaryRows(summary, period)),
    '',
    '"ENTRADAS"',
    rowsToCsv(incomeRows(incomes)),
    '',
    '"SAÍDAS"',
    rowsToCsv(expenseRows(expenses)),
  ];
  const csvContent = '﻿' + parts.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `relatorio-financeiro-${period.year}-${period.month + 1}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportToPDF = async (incomes, expenses, summary, period) => {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const doc = new jsPDF();
  const brand = [21, 143, 112];

  doc.setFontSize(18);
  doc.setTextColor(...brand);
  doc.text('Relatório Financeiro', 14, 18);
  doc.setFontSize(11);
  doc.setTextColor(90, 90, 90);
  doc.text(`${monthLabel(period.month)} ${period.year}`, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [['Indicador', 'Valor']],
    body: [
      ['Total Recebido', formatCurrency(summary.totalRecebido)],
      ['Total a Receber', formatCurrency(summary.totalAReceber)],
      ['Total de Despesas', formatCurrency(summary.totalDespesas)],
      ['Saldo Líquido', formatCurrency(summary.saldoLiquido)],
    ],
    theme: 'grid',
    headStyles: { fillColor: brand },
    styles: { fontSize: 10 },
  });

  const afterSummaryY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(13);
  doc.setTextColor(...brand);
  doc.text('Entradas', 14, afterSummaryY);

  autoTable(doc, {
    startY: afterSummaryY + 4,
    head: [['Cliente', 'Serviço', 'Valor', 'Vencimento', 'Status']],
    body: incomes.map((i) => [
      i.cliente,
      i.servico || '',
      formatCurrency(i.valor),
      formatDate(i.dataVencimento),
      STATUS_LABEL[deriveStatus(i)],
    ]),
    theme: 'striped',
    headStyles: { fillColor: brand },
    styles: { fontSize: 9 },
  });

  const afterIncomeY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(13);
  doc.setTextColor(222, 63, 20);
  doc.text('Saídas', 14, afterIncomeY);

  autoTable(doc, {
    startY: afterIncomeY + 4,
    head: [['Profissional/Fornecedor', 'Categoria', 'Valor', 'Vencimento', 'Status']],
    body: expenses.map((e) => [
      e.profissional,
      e.categoria,
      formatCurrency(e.valor),
      formatDate(e.dataVencimento),
      STATUS_LABEL[deriveStatus(e)],
    ]),
    theme: 'striped',
    headStyles: { fillColor: [222, 63, 20] },
    styles: { fontSize: 9 },
  });

  doc.save(`relatorio-financeiro-${period.year}-${period.month + 1}.pdf`);
};
