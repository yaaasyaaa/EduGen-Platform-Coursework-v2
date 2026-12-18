import React, { useState } from 'react'

import { Button } from '../Button/Button'

export interface AnswerFormProps {
  type: 'test' | 'theory'
  options?: string[]
  onSubmit: (answer: string) => void
}

export const AnswerForm: React.FC<AnswerFormProps> = ({ type, options, onSubmit }) => {
  const [value, setValue] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim()) onSubmit(value)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {type === 'test' && options ? (
        <select value={value} onChange={(e) => setValue(e.target.value)} style={{ padding: '10px' }}>
          <option value="">Выберите вариант...</option>
          {options.map((opt, i) => (
            <option key={opt} value={String(i)}>{String.fromCharCode(65 + i)}. {opt}</option>
          ))}
        </select>
      ) : (
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Введите ответ..."
          rows={4}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
        />
      )}
      <Button onClick={() => {}}>Отправить ответ</Button>
    </form>
  )
}