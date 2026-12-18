import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { TaskPage } from './TaskPage'
import { tasksApi } from '../api/tasksApi'

import type { Variant, VariantCheckResult } from '../types/models'

const variant: Variant = {
  id: 'v1',
  title: 'Контрольная №1',
  topic: 'JS',
  tasks: [
    {
      id: 'js1',
      type: 'test',
      topic: 'JS',
      question: 'Какой оператор строгого сравнения?',
      options: ['==', '===', '=', '!='],
      correctAnswer: 1,
      explanation: '==='
    }
  ]
}

const checkResult: VariantCheckResult = {
  totalTasks: 1,
  correctTasks: 1,
  details: [
    {
      taskId: 'js1',
      taskQuestion: 'Q',
      taskType: 'test',
      options: ['==', '===', '=', '!='],
      studentAnswer: '1',
      correctAnswer: 1,
      correct: true,
      explanation: '==='
    }
  ]
}

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/task/v1']}>
      <Routes>
        <Route path="/task/:id" element={<TaskPage />} />
      </Routes>
    </MemoryRouter>
  )

beforeEach(() => {
  localStorage.clear()
  jest.restoreAllMocks()
  jest.spyOn(tasksApi, 'getVariantById').mockResolvedValue(variant)
  jest.spyOn(tasksApi, 'checkVariant').mockResolvedValue(checkResult)
})

test('рендерит вопрос варианта', async () => {
  renderPage()
  await waitFor(() =>
    expect(screen.getByText('Какой оператор строгого сравнения?')).toBeInTheDocument()
  )
  expect(screen.getByRole('option', { name: 'A. ==' })).toBeInTheDocument()
  expect(screen.getByRole('option', { name: 'B. ===' })).toBeInTheDocument()
})

test('показывает 404 для несуществующего варианта', async () => {
  jest.spyOn(tasksApi, 'getVariantById').mockResolvedValue(null)
  renderPage()
  await waitFor(() => expect(screen.getByText('Ошибка 404')).toBeInTheDocument())
})

test('предупреждает, если имя не введено', async () => {
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})

  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))
  expect(alertMock).toHaveBeenCalledWith('Пожалуйста, введите ваше имя!')
})

test('отправляет ответы и показывает результат', async () => {
  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.change(screen.getByPlaceholderText('Ваше ФИО'), { target: { value: 'Иван' } })
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))

  await waitFor(() =>
    expect(screen.getByText(/Вы ответили правильно на 1 из 1 заданий/)).toBeInTheDocument()
  )
})

test('сохраняет черновик в localStorage', async () => {
  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.change(screen.getByPlaceholderText('Ваше ФИО'), { target: { value: 'Иван' } })

  await waitFor(() => {
    const draft = JSON.parse(localStorage.getItem('draft_v1') || '{}')

    expect(draft.studentName).toBe('Иван')
  })
})