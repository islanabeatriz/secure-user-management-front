import { useEffect, useMemo, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, Wallet, LogOut } from 'lucide-react';
import { TransactionList } from './TransactionList';
import { FinancialChart } from './FinancialChart';
import { AddTransactionModal } from './AddTransactionModal';
import { WavyBackground } from './WavyBackground';
import type { User } from '@/app/api';
import {
  createTransactionId,
  loadTransactions,
  monthlySummary,
  saveTransactions,
  sortByDateDesc,
  summarize,
  type Transaction,
} from '@/app/transactions';
import { formatCurrency } from '@/lib/format';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const cardClass =
  'bg-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 border border-blue-400/20';

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadTransactions(user.id),
  );

  useEffect(() => {
    saveTransactions(user.id, transactions);
  }, [user.id, transactions]);

  const sortedTransactions = useMemo(() => sortByDateDesc(transactions), [transactions]);
  const totals = useMemo(() => summarize(transactions), [transactions]);
  const chartData = useMemo(() => monthlySummary(transactions), [transactions]);

  const handleAddTransaction = (newTransaction: Omit<Transaction, 'id'>) => {
    setTransactions((current) => [{ ...newTransaction, id: createTransactionId() }, ...current]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((current) => current.filter((t) => t.id !== id));
  };

  return (
    <div className="min-h-screen relative">
      <WavyBackground />
      <header className="bg-white/10 backdrop-blur-md shadow-sm border-b border-blue-400/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg shadow-lg">
                <Wallet className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-white">Minhas Finanças</h1>
                <p className="text-sm text-blue-200 truncate">
                  {user.name} · {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-blue-100 hover:bg-white/10 rounded-lg transition shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8" aria-label="Resumo">
          <div className={cardClass}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-100">Saldo Total</span>
              <Wallet className="w-5 h-5 text-blue-400" aria-hidden="true" />
            </div>
            <p
              className={`text-3xl font-bold ${totals.balance >= 0 ? 'text-blue-400' : 'text-red-400'}`}
            >
              {formatCurrency(totals.balance)}
            </p>
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-100">Receitas</span>
              <TrendingUp className="w-5 h-5 text-green-400" aria-hidden="true" />
            </div>
            <p className="text-3xl font-bold text-green-400">{formatCurrency(totals.income)}</p>
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-100">Despesas</span>
              <TrendingDown className="w-5 h-5 text-red-400" aria-hidden="true" />
            </div>
            <p className="text-3xl font-bold text-red-400">{formatCurrency(totals.expense)}</p>
          </div>
        </section>

        <div className="mb-6">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium shadow-lg shadow-blue-500/30"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Nova Transação
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FinancialChart data={chartData} />
          <TransactionList
            transactions={sortedTransactions}
            onDelete={handleDeleteTransaction}
          />
        </div>
      </main>

      <AddTransactionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onAdd={handleAddTransaction}
      />
    </div>
  );
}
