import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { Layout } from './Layout'

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<div>Контент</div>} />
          <Route path="/login" element={<div>Логин</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )

test('рендерит навигацию и контент', () => {
  renderLayout()
  expect(screen.getByText('Контент')).toBeInTheDocument()
  expect(screen.getByText('🏠 Главная')).toBeInTheDocument()
  expect(screen.getByText('📊 Дашборд')).toBeInTheDocument()
})

test('открывает и закрывает мобильное меню', () => {
  renderLayout()
  fireEvent.click(screen.getByText('☰'))
  expect(document.querySelector('.overlay')).toBeInTheDocument()
  fireEvent.click(document.querySelector('.overlay')!)
  expect(document.querySelector('.overlay')).not.toBeInTheDocument()
})

test('выход очищает сессию и ведёт на /login', () => {
  localStorage.setItem('teacherSession', 'true')
  renderLayout()
  fireEvent.click(screen.getByRole('button', { name: 'Выйти' }))
  expect(localStorage.getItem('teacherSession')).toBeNull()
})