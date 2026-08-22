import { Menu } from 'lucide-react';

const TITLES = {
  dashboard: { title: 'Dashboard', subtitle: 'Visão geral da saúde financeira do seu negócio' },
  entradas: { title: 'Entradas', subtitle: 'Receitas de clientes e serviços prestados' },
  saidas: { title: 'Saídas', subtitle: 'Pagamentos a profissionais, fornecedores e custos' },
  relatorios: { title: 'Relatórios', subtitle: 'Exporte seus dados para Excel, planilhas e PDF' },
};

export default function Topbar({ active, onOpenMenu }) {
  const { title, subtitle } = TITLES[active] ?? TITLES.dashboard;
  return (
    <header className="mb-6 flex items-center gap-4">
      <button
        onClick={onOpenMenu}
        className="rounded-2xl bg-white/80 p-2.5 text-slate-500 shadow-soft lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div>
        <h1 className="font-heading text-2xl font-bold text-emerald-950 sm:text-3xl">{title}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
      </div>
    </header>
  );
}
