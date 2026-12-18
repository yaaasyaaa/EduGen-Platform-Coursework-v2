import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { LoginPage } from './LoginPage'

test('входит при верном пароле', () => {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  )
  fireEvent.change(screen.getByPlaceholderText('Пароль (123)'), { target: { value: '123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }))
  expect(localStorage.getItem('teacherSession')).toBe('true')
})

test('показывает ошибку при неверном пароле', () => {
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})

  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  )
  fireEvent.change(screen.getByPlaceholderText('Пароль (123)'), { target: { value: 'wrong' } })
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }))
  expect(alertMock).toHaveBeenCalledWith(expect.stringContaining('Неверный пароль'))
})