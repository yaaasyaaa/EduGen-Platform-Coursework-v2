import React from 'react'

export interface StatusBadgeProps {
  status: 'correct' | 'incorrect' | 'pending'
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const colors = {
    correct: { bg: '#dcfce7', color: '#166534', text: 'Верно ✅' },
    incorrect: { bg: '#fee2e2', color: '#991b1b', text: 'Неверно ❌' },
    pending: { bg: '#f1f5f9', color: '#475569', text: 'Ожидает' },
  }
  const style = colors[status]

  return (
    <span style={{ backgroundColor: style.bg, color: style.color, padding: '4px 12px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 'bold' }}>
      {style.text}
    </span>
  )
}