import { useState } from 'react'

import { Button } from '@edu-gen/ui-library'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

export const Layout: React.FC = () => {
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  
  const handleLogout = () => {
    localStorage.removeItem('teacherSession')
    navigate('/login')
  }

  const closeMenu = () => setIsMenuOpen(false)

  const navStyle = ({ isActive }: { isActive: boolean }) => ({
    color: isActive ? '#38bdf8' : '#94a3b8',
    textDecoration: 'none',
    padding: '12px 16px',
    borderRadius: '8px',
    fontWeight: isActive ? 'bold' : 'normal',
    backgroundColor: isActive ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
    transition: 'all 0.2s',
    display: 'block'
  })

  return (
    <div className="app-layout">
      {/* Мобильная шапка с кнопкой-гамбургером */}
      <header className="mobile-header">
        <button className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          ☰
        </button>
        <span>EduGenPlatform</span>
      </header>

      {/* Оверлей (затемнение), который закрывает меню при клике на него */}
      {isMenuOpen && <div className="overlay" onClick={closeMenu} />}

      {/* Боковое меню */}
      <aside className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
        <h2 style={{ color: '#38bdf8', textAlign: 'center', marginBottom: '40px', fontSize: '1.5rem', letterSpacing: '1px' }}>
          EduGenPlatform
        </h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavLink to="/" style={navStyle} onClick={closeMenu}>🏠 Главная</NavLink>
          <NavLink to="/dashboard" style={navStyle} onClick={closeMenu}>📊 Дашборд</NavLink>
          <NavLink to="/generate" style={navStyle} onClick={closeMenu}>⚙️ Генерация</NavLink>
          <NavLink to="/check" style={navStyle} onClick={closeMenu}>📝 Проверка</NavLink>
          <NavLink to="/stats" style={navStyle} onClick={closeMenu}>📈 Статистика</NavLink>
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: '40px' }}>
          <Button onClick={handleLogout}>Выйти</Button>
        </div>
      </aside>

      {/* Основной контент */}
      <main className="main-content">
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}