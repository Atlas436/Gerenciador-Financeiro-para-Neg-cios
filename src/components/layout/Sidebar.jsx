import { LayoutDashboard, ArrowDownCircle, ArrowUpCircle, FileBarChart, Wallet } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'entradas', label: 'Entradas', icon: ArrowDownCircle },
  { id: 'saidas', label: 'Saídas', icon: ArrowUpCircle },
  { id: 'relatorios', label: 'Relatórios', icon: FileBarChart },
];

export default function Sidebar({ active, onNavigate, mobile = false, onClose }) {
  return (
    <aside
      className={
        mobile
          ? 'flex h-full w-72 flex-col bg-white/90 p-6 backdrop-blur-sm'
          : 'sticky top-0 hidden h-screen w-72 flex-col border-r border-white/60 bg-white/50 p-6 backdrop-blur-sm lg:flex'
      }
    >
      <div className="mb-10 flex items-center gap-3 px-1">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-soft">
          <Wallet className="h-5 w-5" strokeWidth={2.2} />
        </div>
        <div>
          <p className="font-heading text-lg font-bold leading-tight text-emerald-950">Finanças+</p>
          <p className="text-xs text-slate-500">Gestão do seu negócio</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => {
                onNavigate(id);
                onClose?.();
              }}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-brand-500 text-white shadow-soft'
                  : 'text-slate-500 hover:bg-brand-50 hover:text-brand-700'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white shadow-soft">
        <p className="font-heading text-sm font-semibold">Dica</p>
        <p className="mt-1 text-xs leading-relaxed text-brand-50/90">
          Marque pagamentos como "Pago" assim que confirmados para manter seu
          saldo sempre atualizado.
        </p>
      </div>
    </aside>
  );
}
