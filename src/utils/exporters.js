import { formatCurrency, formatDate, monthLabel } from './format';
import { deriveStatus } from './status';

const STATUS_LABEL = { pago: 'Pago', pendente: 'Pendente', atrasado: 'Atrasado' };

const dueDateLabel = (record) => (record.semVencimento ? 'Sem vencimento' : formatDate(record.dataVencimento));

const categoriaLabel = (expense) =>
  expense.categoria === 'Outro' && expense.categoriaDescricao
    ? `Outro: ${expense.categoriaDescricao}`
    : expense.categoria;

// ---------------------------------------------------------------------------
// Excel (.xlsx) — planilha estilizada com exceljs
// ---------------------------------------------------------------------------

const COLORS = {
  brand: 'FF158F70',
  brandDark: 'FF13735C',
  brandLight: 'FFEAF7F1',
  coral: 'FFDE3F14',
  sun: 'FFB8760A',
  border: 'FFE3E1D9',
  white: 'FFFFFFFF',
  gray: 'FF8A8A80',
};

const STATUS_COLORS = { pago: COLORS.brand, pendente: COLORS.sun, atrasado: COLORS.coral };

const CURRENCY_FORMAT = '"R$" #,##0.00';
const DATE_FORMAT = 'dd/mm/yyyy';

const thinBorder = { style: 'thin', color: { argb: COLORS.border } };
const allBorders = { top: thinBorder, left: thinBorder, bottom: thinBorder, right: thinBorder };

const toExcelDate = (isoDate) => {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const styleHeaderRow = (row, fillColor) => {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: COLORS.white }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } };
    cell.alignment = { vertical: 'middle' };
    cell.border = allBorders;
  });
  row.height = 22;
};

const styleDataRow = (row, isEven) => {
  row.eachCell((cell) => {
    cell.border = allBorders;
    cell.alignment = { vertical: 'middle' };
    if (isEven) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.brandLight } };
  });
};

const setDueDateCell = (cell, record) => {
  if (record.semVencimento) {
    cell.value = 'Sem vencimento';
    cell.font = { italic: true, color: { argb: COLORS.gray } };
  } else {
    cell.value = toExcelDate(record.dataVencimento);
    cell.numFmt = DATE_FORMAT;
  }
};

const setPaymentDateCell = (cell, isoDate) => {
  if (isoDate) {
    cell.value = toExcelDate(isoDate);
    cell.numFmt = DATE_FORMAT;
  } else {
    cell.value = '—';
  }
};

const setStatusCell = (cell, statusKey) => {
  cell.value = STATUS_LABEL[statusKey];
  cell.font = { bold: true, color: { argb: STATUS_COLORS[statusKey] } };
};

const buildResumoSheet = (workbook, summary, period) => {
  const sheet = workbook.addWorksheet('Resumo');
  sheet.columns = [{ width: 22 }, { width: 20 }];

  sheet.mergeCells('A1:B1');
  const title = sheet.getCell('A1');
  title.value = `Relatório Financeiro — ${monthLabel(period.month)} ${period.year}`;
  title.font = { bold: true, size: 14, color: { argb: COLORS.white } };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.brandDark } };
  title.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(1).height = 30;

  const header = sheet.addRow(['Indicador', 'Valor']);
  styleHeaderRow(header, COLORS.brand);

  const rows = [
    ['Total Recebido', summary.totalRecebido],
    ['Total a Receber', summary.totalAReceber],
    ['Total de Despesas', summary.totalDespesas],
    ['Saldo Líquido', summary.saldoLiquido],
  ];

  rows.forEach(([label, value], i) => {
    const row = sheet.addRow([label, value]);
    styleDataRow(row, i % 2 === 0);
    row.getCell(2).numFmt = CURRENCY_FORMAT;
    if (label === 'Saldo Líquido') {
      row.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: value < 0 ? COLORS.coral : COLORS.brandDark } };
      });
    }
  });
};

const buildIncomeSheet = (workbook, incomes) => {
  const sheet = workbook.addWorksheet('Entradas');
  sheet.columns = [
    { header: 'Cliente', width: 26 },
    { header: 'Serviço', width: 26 },
    { header: 'Valor (R$)', width: 16 },
    { header: 'Forma de Pagamento', width: 18 },
    { header: 'Data de Vencimento', width: 18 },
    { header: 'Data de Pagamento', width: 18 },
    { header: 'Status', width: 14 },
  ];
  styleHeaderRow(sheet.getRow(1), COLORS.brand);
  sheet.autoFilter = 'A1:G1';
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  incomes.forEach((income, i) => {
    const row = sheet.addRow([income.cliente, income.servico || '', Number(income.valor || 0), income.formaPagamento]);
    row.getCell(3).numFmt = CURRENCY_FORMAT;
    setDueDateCell(row.getCell(5), income);
    setPaymentDateCell(row.getCell(6), income.dataPagamento);
    setStatusCell(row.getCell(7), deriveStatus(income));
    styleDataRow(row, i % 2 === 0);
  });
};

const buildExpenseSheet = (workbook, expenses) => {
  const sheet = workbook.addWorksheet('Saídas');
  sheet.columns = [
    { header: 'Profissional/Fornecedor', width: 28 },
    { header: 'Categoria', width: 24 },
    { header: 'Valor (R$)', width: 16 },
    { header: 'Data de Vencimento', width: 18 },
    { header: 'Data de Pagamento', width: 18 },
    { header: 'Status', width: 14 },
    { header: 'Comprovante', width: 22 },
  ];
  styleHeaderRow(sheet.getRow(1), COLORS.coral);
  sheet.autoFilter = 'A1:G1';
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  expenses.forEach((expense, i) => {
    const row = sheet.addRow([
      expense.profissional,
      categoriaLabel(expense),
      Number(expense.valor || 0),
      undefined,
      undefined,
      undefined,
      expense.comprovante ? expense.comprovante.name : '',
    ]);
    row.getCell(3).numFmt = CURRENCY_FORMAT;
    setDueDateCell(row.getCell(4), expense);
    setPaymentDateCell(row.getCell(5), expense.dataPagamento);
    setStatusCell(row.getCell(6), deriveStatus(expense));
    styleDataRow(row, i % 2 === 0);
  });
};

const downloadBlob = (buffer, filename, mimeType) => {
  const blob = new Blob([buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportToExcel = async (incomes, expenses, summary, period) => {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Finanças+';
  workbook.created = new Date();

  buildResumoSheet(workbook, summary, period);
  buildIncomeSheet(workbook, incomes);
  buildExpenseSheet(workbook, expenses);

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    buffer,
    `relatorio-financeiro-${period.year}-${period.month + 1}.xlsx`,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
};

// ---------------------------------------------------------------------------
// PDF
// ---------------------------------------------------------------------------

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
