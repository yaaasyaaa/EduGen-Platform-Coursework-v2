import React, { useState, useEffect } from 'react'

import { Card, Button } from '@edu-gen/ui-library'

import { tasksApi } from '../api/tasksApi'

import type { Task, Variant } from '../types/models'

export const GeneratePage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [mode, setMode] = useState<'random' | 'manual'>('random')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [title, setTitle] = useState('Контрольная работа')
  const [randomCount, setRandomCount] = useState<number>(3)
  const [createdVariant, setCreatedVariant] = useState<Variant | null>(null)
  const [topic, setTopic] = useState<string>('Все')

  useEffect(() => {
    tasksApi.getAllTasks().then(setTasks)
  }, [])

  const topics = Array.from(new Set(tasks.map(t => t.topic)))
  const filteredTasks = topic === 'Все' ? tasks : tasks.filter(t => t.topic === topic)
  const testTasks = filteredTasks.filter(t => t.type === 'test')
  const theoryTasks = filteredTasks.filter(t => t.type === 'theory')

  const toggleTask = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const handleCreateManual = async () => {
    if (selectedIds.length === 0) return alert('Выберите задания!')
    const selected = tasks.filter(t => selectedIds.includes(t.id))
    const variant = await tasksApi.createVariant(title, selected)

    setCreatedVariant(variant)
    setSelectedIds([])
  }

  const handleCreateRandom = async () => {
    if (!Number.isFinite(randomCount) || randomCount < 1) {
      return alert('Количество заданий должно быть не меньше 1')
    }

    if (randomCount > filteredTasks.length) {
      return alert(`В банке только ${filteredTasks.length} заданий`)
    }
    const selected = [...filteredTasks].sort(() => 0.5 - Math.random()).slice(0, randomCount)
    const variant = await tasksApi.createVariant(title, selected)

    setCreatedVariant(variant)
  }

  const renderTaskList = (list: Task[], titleStr: string) => (
    <Card title={titleStr}>
      <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '10px' }}>
        {list.map(task => (
          <label key={task.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px', borderBottom: '1px solid #e2e8f0', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={selectedIds.includes(task.id)}
              onChange={() => toggleTask(task.id)}
              style={{ width: '18px', height: '18px', marginTop: '3px' }}
            />
            <span style={{ fontSize: '0.95rem' }}>{task.question}</span>
          </label>
        ))}
      </div>
    </Card>
  )

  return (
    <div>
      <h1>Конструктор вариантов</h1>

      <div style={{ marginBottom: '20px', maxWidth: '400px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Название варианта:</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        />
      </div>

      <div style={{ marginBottom: '20px', maxWidth: '400px' }}>
        <label htmlFor="topic-select" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Тема:
        </label>
        <select
          id="topic-select"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        >
          <option value="Все">Все</option>
          {topics.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
        <Button onClick={() => { setMode('random'); setCreatedVariant(null) }}>🎲 Авто</Button>
        <Button onClick={() => { setMode('manual'); setCreatedVariant(null) }}>✍️ Вручную</Button>
      </div>

      {mode === 'random' ? (
        <Card title="Случайная генерация">
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <input
              type="number"
              value={randomCount}
              onChange={e => setRandomCount(Number(e.target.value))}
              style={{ width: '80px', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            />
            <Button onClick={handleCreateRandom}>Сгенерировать</Button>
          </div>
        </Card>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            {renderTaskList(testTasks, 'Тесты (с вариантами)')}
            {renderTaskList(theoryTasks, 'Теория (текст)')}
          </div>
          <Button onClick={handleCreateManual}>Сформировать из выбранных ({selectedIds.length})</Button>
        </>
      )}

      {createdVariant && (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#dcfce7', borderRadius: '8px', border: '1px solid #86efac' }}>
          <h4 style={{ marginTop: 0, color: '#166534' }}>Вариант успешно создан на сервере!</h4>
          <p>Ссылка для студента: <a href={`/task/${createdVariant.id}`} target="_blank" style={{ fontWeight: 'bold', color: '#0369a1' }}>/task/{createdVariant.id}</a></p>
        </div>
      )}
    </div>
  )
}