import { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { computeSummary, getAlerts } from '../../utils/summary';
import SummaryCards from './SummaryCards';
import AlertsBanner from './AlertsBanner';
import PeriodFilter from './PeriodFilter';
import RecentActivity from './RecentActivity';

export default function Dashboard() {
  const { incomes, expenses } = useFinance();
  const now = new Date();
  const [period, setPeriod] = useState({ month: now.getMonth(), year: now.getFullYear() });

  const summary = useMemo(() => computeSummary(incomes, expenses, period), [incomes, expenses, period]);
  const alerts = useMemo(() => getAlerts(incomes, expenses), [incomes, expenses]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Resultados calculados para o período selecionado
        </p>
        <PeriodFilter month={period.month} year={period.year} onChange={setPeriod} />
      </div>

      <AlertsBanner dueToday={alerts.dueToday} overdue={alerts.overdue} />

      <SummaryCards summary={summary} />

      <RecentActivity incomes={incomes} expenses={expenses} period={period} />
    </div>
  );
}
