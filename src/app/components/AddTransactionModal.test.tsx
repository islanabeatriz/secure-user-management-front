import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddTransactionModal } from './AddTransactionModal'

function setup() {
  const onAdd = vi.fn()
  const onOpenChange = vi.fn()
  render(<AddTransactionModal open onOpenChange={onOpenChange} onAdd={onAdd} />)
  return { onAdd, onOpenChange, user: userEvent.setup() }
}

describe('AddTransactionModal', () => {
  it('adds a valid transaction', async () => {
    const { onAdd, onOpenChange, user } = setup()

    await user.type(screen.getByLabelText('Descrição'), '  Mercado ')
    await user.type(screen.getByLabelText('Valor (R$)'), '1.234,56')
    await user.selectOptions(screen.getByLabelText('Categoria'), 'Alimentação')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        description: 'Mercado',
        amount: 1234.56,
        type: 'expense',
        category: 'Alimentação',
      }),
    )
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('rejects a zero amount', async () => {
    const { onAdd, user } = setup()

    await user.type(screen.getByLabelText('Descrição'), 'Teste')
    await user.type(screen.getByLabelText('Valor (R$)'), '0')
    await user.selectOptions(screen.getByLabelText('Categoria'), 'Lazer')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('maior que zero')
  })

  it('clears a category that does not belong to the new type', async () => {
    const { user } = setup()
    const select = screen.getByLabelText('Categoria') as HTMLSelectElement

    await user.selectOptions(select, 'Alimentação')
    await user.click(screen.getByRole('button', { name: 'Receita' }))

    expect(select.value).toBe('')
  })
})
