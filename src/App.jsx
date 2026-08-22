import { useState } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import Blobs from './components/ui/Blobs';
import Dashboard from './components/dashboard/Dashboard';
import IncomeSection from './components/income/IncomeSection';
import ExpenseSection from './components/expense/ExpenseSection';
import ReportsSection from './components/reports/ReportsSection';

const SECTIONS = {
  dashboard: Dashboard,
  entradas: IncomeSection,
  saidas: ExpenseSection,
  relatorios: ReportsSection,
};

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const ActiveSection = SECTIONS[active];

  return (
    <FinanceProvider>
      <Blobs />
      <div className="flex min-h-screen">
        <Sidebar active={active} onNavigate={setActive} />

        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-emerald-950/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <Sidebar
              active={active}
              onNavigate={setActive}
              mobile
              onClose={() => setMobileOpen(false)}
            />
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <Topbar active={active} onOpenMenu={() => setMobileOpen(true)} />
          <ActiveSection />
        </main>
      </div>
    </FinanceProvider>
  );
}
