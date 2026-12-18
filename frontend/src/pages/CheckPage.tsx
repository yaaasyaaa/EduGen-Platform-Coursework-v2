import React, { useState, useEffect } from 'react'

import { Card, StatusBadge } from '@edu-gen/ui-library'

import { tasksApi } from '../api/tasksApi'

import type { AnswerRecord } from '../types/models'

export const CheckPage: React.FC = () => {
  const [results, setResults] = useState<AnswerRecord[]>([])

  const loadResults = () => {
    tasksApi.getResults().then(setResults)
  }

  useEffect(() => {
    loadResults()
  }, [])

  const handleToggle = async (recordId: string, taskId: string, current: boolean) => {
    await tasksApi.updateStudentResult(recordId, taskId, !current)
    loadResults()
  }

  return (
    <div>
      <h1>Проверка работ</h1>
      {results.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>Пока нет сданных работ.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {results.map(row => (
            <Card key={row.id} title={`Студент: ${row.studentName}`}>
              <p style={{ fontWeight: 'bold', marginBottom: '15px' }}>
                Результат: {row.result.correctTasks} / {row.result.totalTasks}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {row.result.details.map(d => {
                  const correctText =
                    d.options && typeof d.correctAnswer === 'number' && d.options[d.correctAnswer] !== undefined
                      ? `${String.fromCharCode(65 + d.correctAnswer)}. ${d.options[d.correctAnswer]}`
                      : d.correctAnswer !== undefined
                        ? String(d.correctAnswer)
                        : '—'

                  return (
                    <div
                      key={d.taskId}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '10px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '6px'
                      }}
                    >
                      <StatusBadge status={d.correct ? 'correct' : 'incorrect'} />
                      <div style={{ flex: 1 }}>
                        <div>{d.taskQuestion}</div>
                        <div style={{ fontSize: '0.9rem', color: '#475569', marginTop: '4px' }}>
                          Ответ студента: <strong>{d.studentAnswer || '—'}</strong>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#166534', marginTop: '2px' }}>
                          Правильный ответ: <strong>{correctText}</strong>
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggle(row.id, d.taskId, d.correct)}
                        style={{
                          padding: '5px 10px',
                          cursor: 'pointer',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          background: 'white'
                        }}
                      >
                        Изменить статус
                      </button>
                    </div>
                  )
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}