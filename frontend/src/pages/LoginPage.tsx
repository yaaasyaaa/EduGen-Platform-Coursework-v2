import React, { useState } from 'react'

import { Button, Card } from '@edu-gen/ui-library'
import { useNavigate } from 'react-router-dom'

export const TEACHER_TOKEN = 'teacher-secret'

export const LoginPage: React.FC = () => {
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()

    if (password === '123') {
      localStorage.setItem('teacherSession', 'true')
      localStorage.setItem('teacherToken', TEACHER_TOKEN)
      navigate('/dashboard')
    } else {
      alert('Неверный пароль! (Подсказка: 123)')
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div style={{ width: '400px' }}>
        <Card title="Вход для преподавателя">
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input
              type="password"
              placeholder="Пароль (123)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
            />
            <Button onClick={() => {}}>Войти</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}