import { describe, expect, it } from 'vitest'
import { formatCurrency, formatShortDate, parseLocalDate, toISODate } from './format'

describe('format', () => {
  it('formats BRL currency', () => {
    expect(formatCurrency(1234.5).replace(/\s/g, ' ')).toBe('R$ 1.234,50')
  })

  it('parses YYYY-MM-DD as a local date, not UTC', () => {
    const date = parseLocalDate('2026-02-01')
    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(1)
    expect(date.getDate()).toBe(1)
  })

  it('shows the same calendar day that was stored', () => {
    expect(formatShortDate('2026-02-01')).toMatch(/^01/)
  })

  it('serializes a local date without shifting to UTC', () => {
    expect(toISODate(new Date(2026, 11, 8, 23, 30))).toBe('2026-12-08')
  })
})
