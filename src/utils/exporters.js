import { formatCurrency, formatDate, monthLabel } from './format';
import { deriveStatus } from './status';

const STATUS_LABEL = { pago: 'Pago', pendente: 'Pendente', atrasado: 'Atrasado' };

const dueDateLabel = (record) => (record.semVencimento ? 'Sem vencimento' : formatDate(record.dataVencimento));

const categoriaLabel = (expense) =>
  expense.categoria === 'Outro' && expense.categoriaDescricao
    ? `Outro: ${expense.categoriaDescricao}`
    : expense.categoria;

const incomeRows = (incomes) =>
  incomes.map((i) => ({
    Cliente: i.cliente,
    Serviço: i.servico || '',
    'Valor (R$)': Number(i.valor || 0),
    'Forma de Pagamento': i.formaPagamento,
    'Data de Vencimento': dueDateLabel(i),
    'Data de Pagamento': formatDate(i.dataPagamento),
    Status: STATUS_LABEL[deriveStatus(i)],
  }));

const expenseRows = (expenses) =>
  expenses.map((e) => ({
    'Profissional/Fornecedor': e.profissional,
    Categoria: categoriaLabel(e),
    'Valor (R$)': Number(e.valor || 0),
    'Data de Vencimento': dueDateLabel(e),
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
      dueDateLabel(i),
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
      categoriaLabel(e),
      formatCurrency(e.valor),
      dueDateLabel(e),
      STATUS_LABEL[deriveStatus(e)],
    ]),
    theme: 'striped',
    headStyles: { fillColor: [222, 63, 20] },
    styles: { fontSize: 9 },
  });

  doc.save(`relatorio-financeiro-${period.year}-${period.month + 1}.pdf`);
};
