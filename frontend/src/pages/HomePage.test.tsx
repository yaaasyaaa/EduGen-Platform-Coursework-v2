import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { HomePage } from './HomePage'

test('рендерит три карточки с ссылками', () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  )
  expect(screen.getByText('Генерация заданий')).toBeInTheDocument()
  expect(screen.getByText('Проверка ответов')).toBeInTheDocument()
  expect(screen.getByText('Аналитика')).toBeInTheDocument()
})