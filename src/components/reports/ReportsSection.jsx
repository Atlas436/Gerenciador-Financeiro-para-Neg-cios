import { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, Sheet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import PeriodFilter from '../dashboard/PeriodFilter';
import SummaryCards from '../dashboard/SummaryCards';
import { computeSummary } from '../../utils/summary';
import { exportToExcel, exportToCSV, exportToPDF } from '../../utils/exporters';

const inPeriod = (isoDate, month, year) => {
  if (!isoDate) return false;
  const [y, m] = isoDate.split('-').map(Number);
  return y === year && m - 1 === month;
};

export default function ReportsSection() {
  const { incomes, expenses } = useFinance();
  const now = new Date();
  const [period, setPeriod] = useState({ month: now.getMonth(), year: now.getFullYear() });

  const periodIncomes = useMemo(
    () => incomes.filter((i) => inPeriod(i.dataVencimento, period.month, period.year)),
    [incomes, period],
  );
  const periodExpenses = useMemo(
    () => expenses.filter((e) => inPeriod(e.dataVencimento, period.month, period.year)),
    [expenses, period],
  );
  const summary = useMemo(() => computeSummary(incomes, expenses, period), [incomes, expenses, period]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Selecione o período para gerar o relatório correspondente
        </p>
        <PeriodFilter month={period.month} year={period.year} onChange={setPeriod} />
      </div>

      <SummaryCards summary={summary} />

      <Card>
        <h3 className="font-heading mb-1 text-lg font-bold text-emerald-950">Exportar dados</h3>
        <p className="mb-5 text-sm text-slate-500">
          {periodIncomes.length} entrada(s) e {periodExpenses.length} saída(s) neste período.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            icon={FileSpreadsheet}
            onClick={() => exportToExcel(periodIncomes, periodExpenses, summary, period)}
          >
            Exportar para Excel (.xlsx)
          </Button>
          <Button
            icon={Sheet}
            variant="secondary"
            onClick={() => exportToCSV(periodIncomes, periodExpenses, summary, period)}
          >
            Exportar para Google Sheets (CSV)
          </Button>
          <Button
            icon={FileText}
            variant="coral"
            onClick={() => exportToPDF(periodIncomes, periodExpenses, summary, period)}
          >
            Gerar Relatório em PDF
          </Button>
        </div>
      </Card>
    </div>
  );
}
