import React from 'react'

import { Card } from '@edu-gen/ui-library'
import { Link } from 'react-router-dom'

export const HomePage: React.FC = () => {
  return (
    <div>
      <h1>Добро пожаловать в EduGenPlatform!</h1>
      <p style={{ marginBottom: '30px', color: '#64748b' }}>Платформа для автоматической генерации и проверки заданий.</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        <Link to="/generate" style={{ textDecoration: 'none' }}>
          <div className="hover-card">
            <Card title="Генерация заданий">
              <p style={{ color: '#475569' }}>Создавайте тесты и теоретические вопросы по разным темам за пару кликов.</p>
            </Card>
          </div>
        </Link>

        <Link to="/check" style={{ textDecoration: 'none' }}>
          <div className="hover-card">
            <Card title="Проверка ответов">
              <p style={{ color: '#475569' }}>Автоматическая проверка работ с возможностью ручной корректировки.</p>
            </Card>
          </div>
        </Link>

        <Link to="/stats" style={{ textDecoration: 'none' }}>
          <div className="hover-card">
            <Card title="Аналитика">
              <p style={{ color: '#475569' }}>Отслеживайте прогресс группы и успеваемость каждого студента.</p>
            </Card>
          </div>
        </Link>
      </div>
    </div>
  )
}