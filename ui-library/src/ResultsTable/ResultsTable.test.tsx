import { render, screen } from '@testing-library/react'

import { ResultsTable } from './ResultsTable'

test('показывает сообщение при пустом массиве', () => {
  render(<ResultsTable data={[]} />)
  expect(screen.getByText('Пока нет результатов.')).toBeInTheDocument()
})

test('рендерит строки и статусы', () => {
  render(
    <ResultsTable
      data={[
        { id: '1', studentName: 'Иван', taskQuestion: 'Q1?', isCorrect: true },
        { id: '2', studentName: 'Анна', taskQuestion: 'Q2?', isCorrect: false }
      ]}
    />
  )
  expect(screen.getByText('Иван')).toBeInTheDocument()
  expect(screen.getByText('Q2?')).toBeInTheDocument()
  expect(screen.getByText('Верно ✅')).toBeInTheDocument()
  expect(screen.getByText('Неверно ❌')).toBeInTheDocument()
})