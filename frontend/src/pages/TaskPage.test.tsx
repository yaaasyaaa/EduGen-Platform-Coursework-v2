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
    },
    {
      id: 'js3',
      type: 'theory',
      topic: 'JS',
      question: 'Что такое замыкание?',
      correctAnswer: 'функция',
      explanation: 'функция, запоминающая окружение'
    }
  ]
}

const checkResult: VariantCheckResult = {
  totalTasks: 2,
  correctTasks: 2,
  details: [
    {
      taskId: 'js1',
      taskQuestion: 'Какой оператор строгого сравнения?',
      taskType: 'test',
      options: ['==', '===', '=', '!='],
      studentAnswer: '1',
      correctAnswer: 1,
      correct: true,
      explanation: '==='
    },
    {
      taskId: 'js3',
      taskQuestion: 'Что такое замыкание?',
      taskType: 'theory',
      studentAnswer: 'Замыкание — это функция с окружением',
      correctAnswer: 'функция',
      correct: true,
      explanation: 'функция, запоминающая окружение'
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
  expect(screen.getByText('Что такое замыкание?')).toBeInTheDocument()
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
  alertMock.mockRestore()
})

test('отправляет ответы и показывает результат', async () => {
  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.change(screen.getByPlaceholderText('Ваше ФИО'), { target: { value: 'Иван' } })
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
  fireEvent.change(screen.getByPlaceholderText('Введите развернутый ответ...'), {
    target: { value: 'Замыкание — это функция с окружением' }
  })
  fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))

  await waitFor(() =>
    expect(screen.getByText(/Вы ответили правильно на 2 из 2 заданий/)).toBeInTheDocument()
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

test('восстанавливает черновик из localStorage', async () => {
  localStorage.setItem(
    'draft_v1',
    JSON.stringify({ studentName: 'Пётр', answers: { js1: '1' } })
  )
  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  expect(screen.getByPlaceholderText('Ваше ФИО')).toHaveValue('Пётр')
  expect(screen.getByRole('combobox')).toHaveValue('1')
})

test('не падает при битом черновике в localStorage', async () => {
  localStorage.setItem('draft_v1', '{невалидный json')
  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  expect(screen.getByPlaceholderText('Ваше ФИО')).toHaveValue('')
})

test('предупреждает о пустых ответах при подтверждении', async () => {
  const confirmMock = jest.spyOn(window, 'confirm').mockReturnValue(false)

  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.change(screen.getByPlaceholderText('Ваше ФИО'), { target: { value: 'Иван' } })
  fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))

  expect(confirmMock).toHaveBeenCalledWith(expect.stringMatching(/не ответили на 2/))
  expect(tasksApi.checkVariant).not.toHaveBeenCalled()
  confirmMock.mockRestore()
})

test('предупреждает о слишком коротком ответе на теорию', async () => {
  const confirmMock = jest.spyOn(window, 'confirm').mockReturnValue(false)

  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.change(screen.getByPlaceholderText('Ваше ФИО'), { target: { value: 'Иван' } })
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
  fireEvent.change(screen.getByPlaceholderText('Введите развернутый ответ...'), {
    target: { value: 'функция' }
  })
  fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))

  expect(confirmMock).toHaveBeenCalledWith(expect.stringMatching(/слишком коротких/))
  confirmMock.mockRestore()
})

test('показывает сообщение при ошибке отправки', async () => {
  jest.spyOn(tasksApi, 'checkVariant').mockRejectedValue(new Error('network'))
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

  renderPage()
  await waitFor(() => screen.getByText('Какой оператор строгого сравнения?'))
  fireEvent.change(screen.getByPlaceholderText('Ваше ФИО'), { target: { value: 'Иван' } })
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
  fireEvent.change(screen.getByPlaceholderText('Введите развернутый ответ...'), {
    target: { value: 'Замыкание — это функция с окружением' }
  })
  fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))

  await waitFor(() =>
    expect(alertMock).toHaveBeenCalledWith(expect.stringMatching(/Не удалось отправить/))
  )
  alertMock.mockRestore()
  consoleError.mockRestore()
})

test('показывает ошибку загрузки варианта', async () => {
  jest.spyOn(tasksApi, 'getVariantById').mockRejectedValue(new Error('fail'))
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

  renderPage()
  await waitFor(() => expect(screen.getByText('Ошибка 404')).toBeInTheDocument())
  consoleError.mockRestore()
})