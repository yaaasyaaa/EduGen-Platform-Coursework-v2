import { render, screen, fireEvent } from '@testing-library/react'

import { AnswerForm } from './AnswerForm'

test('рендерит select для тестового вопроса', () => {
  render(<AnswerForm type="test" options={['a', 'b']} onSubmit={jest.fn()} />)
  expect(screen.getByText('A. a')).toBeInTheDocument()
  expect(screen.getByText('B. b')).toBeInTheDocument()
})

test('рендерит textarea для теории', () => {
  render(<AnswerForm type="theory" onSubmit={jest.fn()} />)
  expect(screen.getByPlaceholderText('Введите ответ...')).toBeInTheDocument()
})

test('вызывает onSubmit с выбранным значением', () => {
  const onSubmit = jest.fn()

  render(<AnswerForm type="test" options={['a', 'b']} onSubmit={onSubmit} />)

  fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: 'Отправить ответ' }))

  expect(onSubmit).toHaveBeenCalledWith('1')
})

test('не вызывает onSubmit при пустом значении', () => {
  const onSubmit = jest.fn()

  render(<AnswerForm type="theory" onSubmit={onSubmit} />)
  fireEvent.click(screen.getByRole('button', { name: 'Отправить ответ' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

test('вызывает onSubmit с текстом для теории', () => {
  const onSubmit = jest.fn()

  render(<AnswerForm type="theory" onSubmit={onSubmit} />)
  fireEvent.change(screen.getByPlaceholderText('Введите ответ...'), {
    target: { value: 'Замыкание — это функция' }
  })
  fireEvent.click(screen.getByRole('button', { name: 'Отправить ответ' }))
  expect(onSubmit).toHaveBeenCalledWith('Замыкание — это функция')
})