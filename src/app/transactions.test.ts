import { describe, expect, it } from 'vitest'
import {
  loadTransactions,
  monthlySummary,
  saveTransactions,
  sortByDateDesc,
  summarize,
  type Transaction,
} from './transactions'

const tx = (overrides: Partial<Transaction>): Transaction => ({
  id: Math.random().toString(),
  description: 'x',
  amount: 100,
  type: 'expense',
  category: 'Outros',
  date: '2026-12-01',
  ...overrides,
})

describe('transactions', () => {
  it('summarizes income, expense and balance', () => {
    const totals = summarize([
      tx({ type: 'income', amount: 5000 }),
      tx({ amount: 450 }),
      tx({ amount: 200 }),
    ])
    expect(totals).toEqual({ income: 5000, expense: 650, balance: 4350 })
  })

  it('groups the last 6 months, oldest first, ignoring older entries', () => {
    const today = new Date(2026, 11, 8)
    const data = monthlySummary(
      [
        tx({ type: 'income', amount: 1000, date: '2026-12-01' }),
        tx({ amount: 300, date: '2026-12-31' }),
        tx({ amount: 50, date: '2026-07-15' }),
        tx({ amount: 999, date: '2026-06-30' }),
      ],
      6,
      today,
    )
    expect(data).toHaveLength(6)
    expect(data[0]).toMatchObject({ month: 'Jul', expense: 50 })
    expect(data[5]).toMatchObject({ month: 'Dez', income: 1000, expense: 300 })
    expect(data.reduce((sum, m) => sum + m.expense, 0)).toBe(350)
  })

  it('sorts newest first', () => {
    const sorted = sortByDateDesc([tx({ date: '2026-01-01' }), tx({ date: '2026-03-01' })])
    expect(sorted.map((t) => t.date)).toEqual(['2026-03-01', '2026-01-01'])
  })

  it('stores transactions per user and drops invalid entries', () => {
    saveTransactions(1, [tx({ id: 'a' })])
    expect(loadTransactions(1).map((t) => t.id)).toEqual(['a'])
    expect(loadTransactions(2)).toEqual([])

    localStorage.setItem('fintracky-transactions:3', JSON.stringify([{ id: 1 }, tx({ id: 'ok' })]))
    expect(loadTransactions(3).map((t) => t.id)).toEqual(['ok'])

    localStorage.setItem('fintracky-transactions:4', '{not json')
    expect(loadTransactions(4)).toEqual([])
  })
})
