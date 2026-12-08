import { ArrowDownRight, ArrowUpRight, Calendar, Trash2 } from 'lucide-react';
import type { Transaction } from '@/app/transactions';
import { formatCurrency, formatShortDate } from '@/lib/format';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export function TransactionList({ transactions, onDelete }: TransactionListProps) {
  return (
    <section className="bg-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 border border-blue-400/20">
      <h2 className="text-xl font-semibold mb-4 text-white">Transações Recentes</h2>

      {transactions.length === 0 ? (
        <p className="text-blue-200 text-center py-8">
          Nenhuma transação ainda. Clique em “Nova Transação” para começar.
        </p>
      ) : (
        <ul className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
          {transactions.map((transaction) => {
            const isIncome = transaction.type === 'income';
            return (
              <li
                key={transaction.id}
                className="group flex items-center justify-between gap-3 p-4 rounded-lg border border-blue-400/20 hover:bg-white/5 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-full shrink-0 ${
                      isIncome ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">{transaction.description}</p>
                    <div className="flex items-center gap-2 text-sm text-blue-200">
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      <time dateTime={transaction.date}>{formatShortDate(transaction.date)}</time>
                      <span aria-hidden="true">•</span>
                      <span>{transaction.category}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-semibold ${isIncome ? 'text-green-400' : 'text-red-400'}`}
                  >
                    <span className="sr-only">{isIncome ? 'Receita de' : 'Despesa de'} </span>
                    <span aria-hidden="true">{isIncome ? '+' : '-'}</span>
                    {formatCurrency(transaction.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Excluir "${transaction.description}"?`)) {
                        onDelete(transaction.id);
                      }
                    }}
                    className="p-1.5 rounded-md text-blue-200/60 hover:text-red-300 hover:bg-red-500/10 transition opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                    aria-label={`Excluir transação ${transaction.description}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
