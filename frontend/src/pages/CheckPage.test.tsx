import { render, screen, waitFor, fireEvent } from '@testing-library/react'

import { CheckPage } from './CheckPage'
import { tasksApi } from '../api/tasksApi'

import type { AnswerRecord } from '../types/models'

const results: AnswerRecord[] = [
  {
    id: 'r1',
    studentName: 'Иван',
    variantTitle: 'Т',
    result: {
      totalTasks: 1,
      correctTasks: 1,
      details: [
        {
          taskId: 'js1',
          taskQuestion: 'Q?',
          taskType: 'test',
          options: ['a', 'b'],
          studentAnswer: '1',
          correctAnswer: 1,
          correct: true,
          explanation: 'e'
        }
      ]
    }
  }
]

beforeEach(() => {
  jest.restoreAllMocks()
  jest.spyOn(tasksApi, 'getResults').mockResolvedValue(results)
})

test('показывает сообщение при пустом списке', async () => {
  jest.spyOn(tasksApi, 'getResults').mockResolvedValue([])
  render(<CheckPage />)
  await waitFor(() => expect(screen.getByText('Пока нет сданных работ.')).toBeInTheDocument())
})

test('отображает работы и позволяет изменить статус', async () => {
  const updateMock = jest.spyOn(tasksApi, 'updateStudentResult').mockResolvedValue()

  render(<CheckPage />)
  await waitFor(() => expect(screen.getByText(/Студент: Иван/)).toBeInTheDocument())
  expect(screen.getByText('Q?')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Изменить статус' }))
  await waitFor(() => expect(updateMock).toHaveBeenCalledWith('r1', 'js1', false))
})