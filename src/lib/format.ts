const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
});

const shortMonthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short' });

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/**
 * Parses a `YYYY-MM-DD` string as a local calendar date.
 * `new Date('2026-02-01')` is read as midnight UTC, which shows up as the
 * previous day in timezones behind UTC (e.g. America/Sao_Paulo).
 */
export function parseLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Returns a local date as `YYYY-MM-DD` (unlike `toISOString`, which uses UTC). */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISODate(): string {
  return toISODate(new Date());
}

export function formatShortDate(isoDate: string): string {
  return shortDateFormatter.format(parseLocalDate(isoDate));
}

/** "fev." -> "Fev" */
export function formatShortMonth(date: Date): string {
  const label = shortMonthFormatter.format(date).replace('.', '');
  return label.charAt(0).toUpperCase() + label.slice(1);
}
