import { render, screen, waitFor, fireEvent } from '@testing-library/react'

import { GeneratePage } from './GeneratePage'
import { tasksApi } from '../api/tasksApi'

import type { Task, Variant } from '../types/models'

const tasks: Task[] = [
  { id: 'js1', type: 'test', topic: 'JS', question: 'Q1?', options: ['a', 'b'], correctAnswer: 1, explanation: 'e' },
  { id: 'js2', type: 'theory', topic: 'JS', question: 'Q2?', correctAnswer: 'k', explanation: 'e' }
]

const createdVariant: Variant = {
  id: 'v1',
  title: 'T',
  topic: 'Смешанный',
  tasks: []
}

beforeEach(() => {
  jest.restoreAllMocks()
  jest.spyOn(tasksApi, 'getAllTasks').mockResolvedValue(tasks)
  jest.spyOn(tasksApi, 'createVariant').mockResolvedValue(createdVariant)
})

test('рендерит список задач в ручном режиме', async () => {
  render(<GeneratePage />)
  await waitFor(() => expect(tasksApi.getAllTasks).toHaveBeenCalled())
  fireEvent.click(screen.getByRole('button', { name: /Вручную/ }))
  await waitFor(() => expect(screen.getByText('Q1?')).toBeInTheDocument())
  expect(screen.getByText('Q2?')).toBeInTheDocument()
  expect(screen.getByText(/Сформировать из выбранных \(0\)/)).toBeInTheDocument()
})

test('создаёт вариант в случайном режиме', async () => {
  render(<GeneratePage />)
  await waitFor(() => expect(tasksApi.getAllTasks).toHaveBeenCalled())
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '2' } })
  fireEvent.click(screen.getByRole('button', { name: 'Сгенерировать' }))
  await waitFor(() => expect(screen.getByText(/Вариант успешно создан/)).toBeInTheDocument())
})

test('предупреждает при количестве заданий меньше 1', async () => {
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})

  render(<GeneratePage />)
  await waitFor(() => expect(tasksApi.getAllTasks).toHaveBeenCalled())
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Сгенерировать' }))
  expect(alertMock).toHaveBeenCalledWith('Количество заданий должно быть не меньше 1')
  alertMock.mockRestore()
})

test('предупреждает при пустом выборе в ручном режиме', async () => {
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})

  render(<GeneratePage />)
  await waitFor(() => expect(tasksApi.getAllTasks).toHaveBeenCalled())
  fireEvent.click(screen.getByRole('button', { name: /Вручную/ }))
  fireEvent.click(screen.getByRole('button', { name: /Сформировать из выбранных/ }))
  expect(alertMock).toHaveBeenCalledWith('Выберите задания!')
  alertMock.mockRestore()
})

test('создаёт вариант из выбранных заданий', async () => {
  render(<GeneratePage />)
  await waitFor(() => expect(tasksApi.getAllTasks).toHaveBeenCalled())
  fireEvent.click(screen.getByRole('button', { name: /Вручную/ }))
  await waitFor(() => screen.getByText('Q1?'))
  fireEvent.click(screen.getAllByRole('checkbox')[0])
  fireEvent.click(screen.getByRole('button', { name: /Сформировать из выбранных \(1\)/ }))
  await waitFor(() => expect(screen.getByText(/Вариант успешно создан/)).toBeInTheDocument())
})

test('фильтрует задания по выбранной теме', async () => {
  render(<GeneratePage />)
  await waitFor(() => expect(tasksApi.getAllTasks).toHaveBeenCalled())
  fireEvent.click(screen.getByRole('button', { name: /Вручную/ }))
  await waitFor(() => screen.getByText('Q1?'))
  fireEvent.change(screen.getByLabelText('Тема:'), { target: { value: 'JS' } })
  expect(screen.getByText('Q1?')).toBeInTheDocument()
})