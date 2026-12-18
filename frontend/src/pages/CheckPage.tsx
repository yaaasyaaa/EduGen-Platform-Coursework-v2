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
    loadResults() // Перезагружаем данные после изменения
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
                {row.result.details.map(d => (
                  <div key={d.taskId} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                    <StatusBadge status={d.correct ? 'correct' : 'incorrect'} />
                    <span style={{ flex: 1 }}>{d.taskQuestion}</span>
                    <button 
                      onClick={() => handleToggle(row.id, d.taskId, d.correct)}
                      style={{ padding: '5px 10px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #cbd5e1', background: 'white' }}
                    >
                      Изменить статус
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}