import React from 'react'

import { StatusBadge } from '../Badge/StatusBadge'

export interface ResultRow {
  id: string
  studentName: string
  taskQuestion: string
  isCorrect: boolean
}

export const ResultsTable: React.FC<{ data: ResultRow[] }> = ({ data }) => {
  if (data.length === 0) return <p>Пока нет результатов.</p>

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
          <th style={{ padding: '10px' }}>Студент</th>
          <th style={{ padding: '10px' }}>Задание</th>
          <th style={{ padding: '10px' }}>Статус</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
            <td style={{ padding: '10px' }}>{row.studentName}</td>
            <td style={{ padding: '10px' }}>{row.taskQuestion}</td>
            <td style={{ padding: '10px' }}>
              <StatusBadge status={row.isCorrect ? 'correct' : 'incorrect'} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}