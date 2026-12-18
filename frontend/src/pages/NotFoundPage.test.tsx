import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { NotFoundPage } from './NotFoundPage'

test('рендерит 404 и ссылку на главную', () => {
  render(
    <MemoryRouter>
      <NotFoundPage />
    </MemoryRouter>
  )
  expect(screen.getByText('404')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Вернуться на главную' })).toBeInTheDocument()
})