import { useEffect, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { CATEGORIES, type Transaction, type TransactionType } from '@/app/transactions';
import { todayISODate } from '@/lib/format';
import { parseAmount } from '@/lib/validation';

interface AddTransactionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
}

const fieldClass =
  'w-full px-4 py-2 bg-white/10 border border-blue-400/30 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-white placeholder:text-blue-200/50';

export function AddTransactionModal({ open, onOpenChange, onAdd }: AddTransactionModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(todayISODate);
  const [error, setError] = useState<string | null>(null);

  // Start from a clean form every time the dialog opens.
  useEffect(() => {
    if (!open) return;
    setDescription('');
    setAmount('');
    setType('expense');
    setCategory('');
    setDate(todayISODate());
    setError(null);
  }, [open]);

  const changeType = (next: TransactionType) => {
    setType(next);
    // A category from the other type is not valid anymore.
    if (!CATEGORIES[next].includes(category)) setCategory('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      setError('Informe um valor maior que zero, com até 2 casas decimais.');
      return;
    }
    if (!description.trim()) {
      setError('Informe uma descrição.');
      return;
    }
    if (!CATEGORIES[type].includes(category)) {
      setError('Selecione uma categoria.');
      return;
    }
    if (date > todayISODate()) {
      setError('A data não pode estar no futuro.');
      return;
    }

    onAdd({ description: description.trim(), amount: parsedAmount, type, category, date });
    onOpenChange(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-blue-400/20 bg-slate-950/90 shadow-2xl backdrop-blur-md max-h-[calc(100vh-2rem)] overflow-y-auto data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="flex items-center justify-between p-6 border-b border-blue-400/20">
            <DialogPrimitive.Title className="text-xl font-semibold text-white">
              Nova Transação
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="p-1 hover:bg-white/10 rounded-lg transition text-blue-100"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                {error}
              </p>
            )}

            <fieldset>
              <legend className="block text-sm font-medium text-blue-100 mb-2">Tipo</legend>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => changeType('income')}
                  aria-pressed={type === 'income'}
                  className={`flex-1 py-2 px-4 rounded-lg border transition ${
                    type === 'income'
                      ? 'bg-green-500/20 border-green-400 text-green-300'
                      : 'border-blue-400/30 text-blue-100 hover:bg-white/5'
                  }`}
                >
                  Receita
                </button>
                <button
                  type="button"
                  onClick={() => changeType('expense')}
                  aria-pressed={type === 'expense'}
                  className={`flex-1 py-2 px-4 rounded-lg border transition ${
                    type === 'expense'
                      ? 'bg-red-500/20 border-red-400 text-red-300'
                      : 'border-blue-400/30 text-blue-100 hover:bg-white/5'
                  }`}
                >
                  Despesa
                </button>
              </div>
            </fieldset>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-blue-100 mb-2">
                Descrição
              </label>
              <input
                id="description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={fieldClass}
                placeholder="Ex: Salário, Supermercado..."
                maxLength={100}
                required
              />
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-blue-100 mb-2">
                Valor (R$)
              </label>
              <input
                id="amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={fieldClass}
                placeholder="0,00"
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-blue-100 mb-2">
                Categoria
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={fieldClass}
                required
              >
                <option value="" className="bg-gray-900">
                  Selecione uma categoria
                </option>
                {CATEGORIES[type].map((option) => (
                  <option key={option} value={option} className="bg-gray-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-medium text-blue-100 mb-2">
                Data
              </label>
              <input
                id="date"
                type="date"
                value={date}
                max={todayISODate()}
                onChange={(e) => setDate(e.target.value)}
                className={`${fieldClass} [color-scheme:dark]`}
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <DialogPrimitive.Close className="flex-1 py-2 px-4 border border-blue-400/30 rounded-lg text-blue-100 hover:bg-white/5 transition">
                Cancelar
              </DialogPrimitive.Close>
              <button
                type="submit"
                className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
              >
                Adicionar
              </button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
