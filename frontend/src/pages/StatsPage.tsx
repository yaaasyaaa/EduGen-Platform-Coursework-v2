import React, { useState, useEffect } from 'react'

import { Card } from '@edu-gen/ui-library'

import { tasksApi } from '../api/tasksApi'

import type { AnswerRecord } from '../types/models'

export const StatsPage: React.FC = () => {
  const [results, setResults] = useState<AnswerRecord[]>([])

  const loadResults = () => {
    tasksApi.getResults().then(setResults)
  }

  useEffect(() => {
    loadResults()
  }, [])

  const totalStudents = results.length
  const totalCorrect = results.reduce((sum, r) => sum + r.result.correctTasks, 0)
  const totalQuestions = results.reduce((sum, r) => sum + r.result.totalTasks, 0)
  const successRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0

  // Функция сброса
  const handleReset = async () => {
    if (window.confirm('Вы уверены, что хотите удалить всю статистику? Это действие нельзя отменить.')) {
      await tasksApi.clearResults()
      loadResults() // Обновляем список после очистки
      alert('Статистика успешно сброшена!')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Статистика платформы</h1>
        <button 
          onClick={handleReset}
          style={{ padding: '10px 16px', backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #f87171', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Сбросить все данные
        </button>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
        <Card title="Сдано вариантов">
          <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{totalStudents}</span>
        </Card>
        <Card title="Правильных ответов">
          <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{totalCorrect} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>из {totalQuestions}</span></span>
        </Card>
        <Card title="Общий успех">
          <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{successRate}%</span>
        </Card>
      </div>
    </div>
  )
}