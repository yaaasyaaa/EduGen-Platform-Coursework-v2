/// <reference types="@testing-library/jest-dom" />
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import App from './App'

describe('App Router and Auth', () => {
  beforeEach(() => {
    // Очищаем сессию перед каждым тестом, чтобы начинать с чистого листа
    localStorage.clear()
  })

  it('перенаправляет неавторизованного пользователя на страницу входа', () => {
    render(<App />)
    // Проверяем, что видим заголовок карточки входа
    expect(screen.getByRole('heading', { level: 3, name: /Вход для преподавателя/i })).toBeInTheDocument()
  })

  it('позволяет войти по паролю и переключает страницы', async () => {
    const user = userEvent.setup()

    render(<App />)

    // Вводим правильный пароль (123) в поле ввода
    const passwordInput = screen.getByPlaceholderText(/Пароль \(123\)/i)

    await user.type(passwordInput, '123')

    // Кликаем "Войти"
    await user.click(screen.getByRole('button', { name: /Войти/i }))

    // Проверяем, что после входа открылся Личный кабинет (Дашборд)
    expect(await screen.findByRole('heading', { level: 1, name: /Личный кабинет/i })).toBeInTheDocument()
    
    // Проверяем, что появилась навигация
    const navLink = screen.getByRole('link', { name: /Генерация/i })

    expect(navLink).toBeInTheDocument()

    // Кликаем на ссылку "Генерация" и проверяем, что открылась нужная страница
    await user.click(navLink)
    expect(await screen.findByRole('heading', { level: 1, name: /Конструктор вариантов/i })).toBeInTheDocument()
  })
})