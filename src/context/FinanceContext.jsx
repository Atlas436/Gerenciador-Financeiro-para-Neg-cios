import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { todayISO } from '../utils/format';

const FinanceContext = createContext(null);

export const PAYMENT_METHODS = ['PIX', 'Cartão', 'Boleto', 'Dinheiro'];
export const EXPENSE_CATEGORIES = [
  'Custo Fixo',
  'Pró-Labore',
  'Impostos',
  'Serviços de Terceiros',
  'Marketing',
  'Outro',
];

export function FinanceProvider({ children }) {
  const [incomes, setIncomes] = useState(() => loadFromStorage('incomes', []));
  const [expenses, setExpenses] = useState(() => loadFromStorage('expenses', []));

  useEffect(() => saveToStorage('incomes', incomes), [incomes]);
  useEffect(() => saveToStorage('expenses', expenses), [expenses]);

  const addIncome = (income) =>
    setIncomes((prev) => [
      ...prev,
      { id: crypto.randomUUID(), dataPagamento: null, status: 'pendente', semVencimento: false, ...income },
    ]);

  const updateIncome = (id, patch) =>
    setIncomes((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const deleteIncome = (id) => setIncomes((prev) => prev.filter((item) => item.id !== id));

  const markIncomePaid = (id) =>
    updateIncome(id, { status: 'pago', dataPagamento: todayISO() });

  const addExpense = (expense) =>
    setExpenses((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        dataPagamento: null,
        status: 'pendente',
        semVencimento: false,
        comprovante: null,
        categoriaDescricao: '',
        ...expense,
      },
    ]);

  const updateExpense = (id, patch) =>
    setExpenses((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const deleteExpense = (id) => setExpenses((prev) => prev.filter((item) => item.id !== id));

  const markExpensePaid = (id) =>
    updateExpense(id, { status: 'pago', dataPagamento: todayISO() });

  const value = useMemo(
    () => ({
      incomes,
      expenses,
      addIncome,
      updateIncome,
      deleteIncome,
      markIncomePaid,
      addExpense,
      updateExpense,
      deleteExpense,
      markExpensePaid,
    }),
    [incomes, expenses],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  return ctx;
};
