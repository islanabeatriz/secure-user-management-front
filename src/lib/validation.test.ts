import { describe, expect, it } from 'vitest'
import { parseAmount, validatePassword } from './validation'

describe('validatePassword', () => {
  it.each([
    ['short1', 'pelo menos 8'],
    ['12345678', 'letra'],
    ['abcdefgh', 'número'],
  ])('rejects %s', (password, message) => {
    expect(validatePassword(password)).toContain(message)
  })

  it('accepts a password with letters and digits', () => {
    expect(validatePassword('Senha1234')).toBeNull()
  })
})

describe('parseAmount', () => {
  it.each([
    ['50', 50],
    ['10.5', 10.5],
    ['10,50', 10.5],
    ['1.234,56', 1234.56],
  ])('parses %s', (input, expected) => {
    expect(parseAmount(input)).toBe(expected)
  })

  it.each(['', '0', '-5', 'abc', '1,234', '10.123', 'NaN'])('rejects %s', (input) => {
    expect(parseAmount(input)).toBeNull()
  })
})
