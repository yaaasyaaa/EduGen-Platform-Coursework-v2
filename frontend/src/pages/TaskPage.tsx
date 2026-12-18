import React, { useState, useEffect } from 'react'

import { Card, StatusBadge, Button } from '@edu-gen/ui-library'
import { useParams } from 'react-router-dom'

import { tasksApi } from '../api/tasksApi'

import type { Task, Variant, VariantCheckResult } from '../types/models'

export const TaskPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()

  const [variant, setVariant] = useState<Variant | null>(null)
  const [loadedId, setLoadedId] = useState<string | null>(null)

  const [studentName, setStudentName] = useState<string>(() => {
    if (!id) return ''

    try {
      const raw = localStorage.getItem(`draft_${id}`)

      return raw ? JSON.parse(raw).studentName || '' : ''
    } catch {
      return ''
    }
  })

  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    if (!id) return {}

    try {
      const raw = localStorage.getItem(`draft_${id}`)

      return raw ? JSON.parse(raw).answers || {} : {}
    } catch {
      return {}
    }
  })

  const [result, setResult] = useState<VariantCheckResult | null>(null)

  useEffect(() => {
    if (!id) return
    let ignore = false
    const load = async () => {
      try {
        const v = await tasksApi.getVariantById(id)

        if (!ignore) setVariant(v)
      } catch (error) {
        console.error('Ошибка загрузки варианта:', error)
        if (!ignore) setVariant(null)
      } finally {
        if (!ignore) setLoadedId(id)
      }
    }

    load()

    return () => { ignore = true }
  }, [id])

  useEffect(() => {
    if (id && !result) {
      localStorage.setItem(`draft_${id}`, JSON.stringify({ studentName, answers }))
    }
  }, [id, studentName, answers, result])

  const handleAnswerChange = (taskId: string, value: string): void => {
    setAnswers(prev => ({ ...prev, [taskId]: value }))
  }

  const handleSubmit = async (): Promise<void> => {
    if (!studentName.trim()) return alert('Пожалуйста, введите ваше имя!')
    if (!variant) return alert('Вариант не найден')

    const emptyAnswers = variant.tasks.filter(task => !(answers[task.id] || '').trim())

    if (emptyAnswers.length > 0) {
      const ok = window.confirm(`Вы не ответили на ${emptyAnswers.length} вопрос(ов). Отправить работу?`)

      if (!ok) return
    }

    const shortTheoryAnswers = variant.tasks.filter(task => {
      if (task.type === 'theory') {
        const ans = (answers[task.id] || '').trim()

        return ans.length > 0 && ans.length < 15
      }

      return false
    })

    if (shortTheoryAnswers.length > 0) {
      const ok = window.confirm(`У вас есть ${shortTheoryAnswers.length} слишком коротких ответов на теорию. Они не будут засчитаны. Отправить как есть?`)

      if (!ok) return
    }

    try {
      const res = await tasksApi.checkVariant(
        { variantId: variant.id, studentName, answers },
        variant.tasks
      )

      setResult(res)
      localStorage.removeItem(`draft_${variant.id}`)
    } catch (error) {
      console.error('Ошибка отправки:', error)
      alert('Не удалось отправить ответ. Проверьте соединение с сервером. Ваши ответы сохранены как черновик.')
    }
  }

  const isLoading = id !== undefined && loadedId !== id

  if (isLoading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>Загрузка варианта...</div>
  }

  if (!variant) {
    return (
      <div style={{ maxWidth: '600px', margin: '50px auto', textAlign: 'center' }}>
        <h1>Ошибка 404</h1>
        <p>Такой вариант не найден на сервере. Проверьте ссылку.</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>{variant.title}</h1>

        <Card title="Введите ваши данные">
          <input
            placeholder="Ваше ФИО"
            value={studentName}
            onChange={e => setStudentName(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', marginBottom: '20px' }}
          />
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
          {variant.tasks.map((task: Task, index: number) => (
            <Card key={task.id} title={`Вопрос ${index + 1}`}>
              <p style={{ fontSize: '1.1rem', marginBottom: '15px', fontWeight: 500 }}>{task.question}</p>

              {task.type === 'test' ? (
                <select
                  value={answers[task.id] || ''}
                  onChange={e => handleAnswerChange(task.id, e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem' }}
                >
                  <option value="">Выберите вариант...</option>
                  {task.options?.map((opt: string, i: number) => (
                    <option key={opt} value={String(i)}>
                      {String.fromCharCode(65 + i)}. {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <textarea
                  placeholder="Введите развернутый ответ..."
                  value={answers[task.id] || ''}
                  onChange={e => handleAnswerChange(task.id, e.target.value)}
                  rows={3}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', fontFamily: 'inherit' }}
                />
              )}
            </Card>
          ))}
        </div>

        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <Button onClick={handleSubmit}>Завершить тест</Button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      <Card title="Результаты теста">
        <h2 style={{ textAlign: 'center', color: '#166534', marginBottom: '30px' }}>
          Вы ответили правильно на {result.correctTasks} из {result.totalTasks} заданий!
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {result.details.map((detail, i) => (
            <div key={detail.taskId} style={{ padding: '15px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <strong>Вопрос {i + 1}: {detail.taskQuestion}</strong>
                <StatusBadge status={detail.correct ? 'correct' : 'incorrect'} />
              </div>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>💡 {detail.explanation}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}