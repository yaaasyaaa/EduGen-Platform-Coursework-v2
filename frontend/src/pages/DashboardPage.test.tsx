import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { DashboardPage } from './DashboardPage'
import { tasksApi } from '../api/tasksApi'

import type { Variant, AnswerRecord } from '../types/models'

const variants: Variant[] = [
  {
    id: 'v1',
    title: 'Контрольная №1',
    topic: 'JS',
    tasks: [
      {
        id: 'js1',
        type: 'test',
        topic: 'JS',
        question: 'Q?',
        options: ['a', 'b'],
        correctAnswer: 1,
        explanation: 'e'
      }
    ]
  }
]

const results: AnswerRecord[] = [
  {
    id: 'r1',
    studentName: 'Иван',
    variantTitle: 'Контрольная №1',
    result: { totalTasks: 2, correctTasks: 1, details: [] }
  }
]

const renderPage = () =>
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>
  )

beforeEach(() => {
  jest.restoreAllMocks()
  jest.spyOn(tasksApi, 'getResults').mockResolvedValue(results)
  jest.spyOn(tasksApi, 'getAllVariants').mockResolvedValue(variants)
})

test('отображает варианты и последние работы', async () => {
  renderPage()
  await waitFor(() => expect(screen.getByText('Контрольная №1')).toBeInTheDocument())
  expect(screen.getByText('Иван')).toBeInTheDocument()
  expect(screen.getByText(/Всего сдано работ/)).toBeInTheDocument()
})

test('раскрывает детали варианта по клику', async () => {
  renderPage()
  await waitFor(() => screen.getByText('Контрольная №1'))
  fireEvent.click(screen.getByRole('button', { name: 'Посмотреть' }))
  expect(screen.getByText(/Правильный ответ:/)).toBeInTheDocument()
  expect(screen.getAllByText('B. b').length).toBeGreaterThan(0)
})

test('удаляет вариант при подтверждении', async () => {
  jest.spyOn(window, 'confirm').mockReturnValue(true)
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})
  const deleteMock = jest.spyOn(tasksApi, 'deleteVariant').mockResolvedValue()

  jest
    .spyOn(tasksApi, 'getAllVariants')
    .mockResolvedValueOnce(variants)
    .mockResolvedValue([])

  renderPage()
  await waitFor(() => expect(screen.getByText('Контрольная №1')).toBeInTheDocument())
  fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))
  await waitFor(() => expect(deleteMock).toHaveBeenCalledWith('v1'))
  alertMock.mockRestore()
})