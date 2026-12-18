import { render, screen } from '@testing-library/react'

import { TaskCard } from './TaskCard'

test('рендерит заголовок «Тест» и опции', () => {
  render(
    <TaskCard question="Q?" type="test" options={['a', 'b']}>
      <div>Форма</div>
    </TaskCard>
  )
  expect(screen.getByText('Задание (Тест)')).toBeInTheDocument()
  expect(screen.getByText('A. a')).toBeInTheDocument()
  expect(screen.getByText('B. b')).toBeInTheDocument()
  expect(screen.getByText('Форма')).toBeInTheDocument()
})

test('рендерит «Теория» без опций', () => {
  render(
    <TaskCard question="Q?" type="theory">
      <div>Форма</div>
    </TaskCard>
  )
  expect(screen.getByText('Задание (Теория)')).toBeInTheDocument()
  expect(screen.queryByText('A. a')).not.toBeInTheDocument()
})