import React from 'react'

export interface TaskCardProps {
  question: string
  type: 'test' | 'theory'
  options?: string[]
  children: React.ReactNode
}

export const TaskCard: React.FC<TaskCardProps> = ({ question, type, options, children }) => {
  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px', backgroundColor: '#fff' }}>
      <h3 style={{ marginTop: 0, color: '#1e293b' }}>Задание ({type === 'test' ? 'Тест' : 'Теория'})</h3>
      <p style={{ fontSize: '1.1rem', marginBottom: '20px' }}>{question}</p>
      {options && (
        <ul style={{ listStyleType: 'none', padding: 0, marginBottom: '20px' }}>
          {options.map((opt, i) => (
            <li key={opt} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '4px', marginBottom: '8px' }}>
              {String.fromCharCode(65 + i)}. {opt}
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  )
}