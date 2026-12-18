import type { ReactNode } from 'react'

import { Navigate, useLocation } from 'react-router-dom'

export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const location = useLocation()
  const isAuth = localStorage.getItem('teacherSession') === 'true'

  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}