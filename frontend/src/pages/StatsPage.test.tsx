import { render, screen, waitFor, fireEvent } from '@testing-library/react'

import { StatsPage } from './StatsPage'
import { tasksApi } from '../api/tasksApi'

import type { AnswerRecord } from '../types/models'

const results: AnswerRecord[] = [
  { id: 'r1', studentName: 'Иван', variantTitle: 'Т', result: { totalTasks: 4, correctTasks: 3, details: [] } },
  { id: 'r2', studentName: 'Анна', variantTitle: 'Т', result: { totalTasks: 2, correctTasks: 1, details: [] } }
]

beforeEach(() => {
  jest.restoreAllMocks()
  jest.spyOn(tasksApi, 'getResults').mockResolvedValue(results)
})

test('отображает сводную статистику', async () => {
  render(<StatsPage />)
  await waitFor(() => expect(screen.getByText('2')).toBeInTheDocument())
  expect(screen.getByText(/4/)).toBeInTheDocument()
  expect(screen.getByText('67%')).toBeInTheDocument()
})

test('показывает 0% при пустых результатах', async () => {
  jest.spyOn(tasksApi, 'getResults').mockResolvedValue([])
  render(<StatsPage />)
  await waitFor(() => expect(screen.getByText('0%')).toBeInTheDocument())
})

test('сбрасывает статистику при подтверждении', async () => {
  const confirmMock = jest.spyOn(window, 'confirm').mockReturnValue(true)
  const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {})
  const clearMock = jest.spyOn(tasksApi, 'clearResults').mockResolvedValue()

  render(<StatsPage />)
  await waitFor(() => screen.getByText('2'))
  fireEvent.click(screen.getByRole('button', { name: /Сбросить/ }))

  await waitFor(() => expect(clearMock).toHaveBeenCalled())
  expect(alertMock).toHaveBeenCalledWith('Статистика успешно сброшена!')
  confirmMock.mockRestore()
  alertMock.mockRestore()
})