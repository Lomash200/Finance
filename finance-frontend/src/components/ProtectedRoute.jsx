import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()

  if (loading) return null

  // Agar login hi nahi hai
  if (!user) return <Navigate to="/login" />

  // ADMIN only page
  if (role === 'ADMIN' && user.role !== 'ADMIN') {
    return <Navigate to="/" />
  }

  // ANALYST + ADMIN page
  if (role === 'ANALYST' && !['ANALYST', 'ADMIN'].includes(user.role)) {
    return <Navigate to="/" />
  }

  return children
}