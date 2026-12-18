import { render, screen } from '@testing-library/react'

import { StatusBadge } from './StatusBadge'

test('correct — показывает «Верно ✅»', () => {
  render(<StatusBadge status="correct" />)
  expect(screen.getByText('Верно ✅')).toBeInTheDocument()
})

test('incorrect — показывает «Неверно ❌»', () => {
  render(<StatusBadge status="incorrect" />)
  expect(screen.getByText('Неверно ❌')).toBeInTheDocument()
})

test('pending — показывает «Ожидает»', () => {
  render(<StatusBadge status="pending" />)
  expect(screen.getByText('Ожидает')).toBeInTheDocument()
})