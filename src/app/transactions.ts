import { formatShortMonth, parseLocalDate } from '@/lib/format';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  /** Always positive; the sign comes from `type`. */
  amount: number;
  type: TransactionType;
  category: string;
  /** Local calendar date, `YYYY-MM-DD`. */
  date: string;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expense: number;
}

export const CATEGORIES: Record<TransactionType, readonly string[]> = {
  income: ['Salário', 'Freelance', 'Investimentos', 'Outros'],
  expense: ['Alimentação', 'Transporte', 'Moradia', 'Saúde', 'Lazer', 'Educação', 'Outros'],
};

const STORAGE_PREFIX = 'fintracky-transactions';

function storageKey(userId: number): string {
  return `${STORAGE_PREFIX}:${userId}`;
}

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== 'object') return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.description === 'string' &&
    typeof t.amount === 'number' &&
    Number.isFinite(t.amount) &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.category === 'string' &&
    typeof t.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.date)
  );
}

/** Transactions are kept per user in this browser only; the API has no endpoint for them. */
export function loadTransactions(userId: number): Transaction[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTransaction) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(userId: number, transactions: Transaction[]): void {
  localStorage.setItem(storageKey(userId), JSON.stringify(transactions));
}

export function createTransactionId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Newest first; ties keep insertion order. */
export function sortByDateDesc(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}

export function summarize(transactions: Transaction[]) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

/** Income and expense totals for the last `months` calendar months, oldest first. */
export function monthlySummary(
  transactions: Transaction[],
  months = 6,
  today: Date = new Date(),
): MonthlySummary[] {
  const buckets = new Map<string, MonthlySummary>();
  const keys: string[] = [];

  for (let offset = months - 1; offset >= 0; offset--) {
    const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    keys.push(key);
    buckets.set(key, { month: formatShortMonth(date), income: 0, expense: 0 });
  }

  for (const t of transactions) {
    const date = parseLocalDate(t.date);
    const bucket = buckets.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (!bucket) continue;
    if (t.type === 'income') bucket.income += t.amount;
    else bucket.expense += t.amount;
  }

  return keys.map((key) => buckets.get(key)!);
}
