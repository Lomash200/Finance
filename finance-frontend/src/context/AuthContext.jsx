import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('finance_auth')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setUser(parsed.user)
        setToken(parsed.token)
      } catch {}
    }
    setLoading(false)
  }, [])

  const login = (data) => {
    setUser({ id: data.userId, name: data.name, email: data.email, role: data.role })
    setToken(data.token)
    localStorage.setItem('finance_auth', JSON.stringify({
      user: { id: data.userId, name: data.name, email: data.email, role: data.role },
      token: data.token
    }))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('finance_auth')
  }

  const isAdmin = () => user?.role === 'ADMIN'
  const isAnalyst = () => user?.role === 'ANALYST' || user?.role === 'ADMIN'

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, isAdmin, isAnalyst }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
