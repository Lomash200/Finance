import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

import Layout from './components/layout/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TransactionsPage from './pages/TransactionsPage'
import UsersPage from './pages/UsersPage'
import AnalyticsPage from './pages/AnalyticsPage'

// ✅ Single Guard for all protection
function Guard({ children, adminOnly = false, analystOnly = false }) {
  const { user, loading, isAdmin, isAnalyst } = useAuth()

  if (loading) return null

  // ❌ Not logged in
  if (!user) return <Navigate to="/login" replace />

  // ❌ Admin only
  if (adminOnly && !isAdmin()) {
    return <Navigate to="/" replace />
  }

  // ❌ Analyst + Admin
  if (analystOnly && !isAnalyst()) {
    return <Navigate to="/" replace />
  }

  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) return null

  return (
    <Routes>
      {/* Auth routes */}
      <Route
        path="/login"
        element={!user ? <LoginPage /> : <Navigate to="/" replace />}
      />
      <Route
        path="/register"
        element={!user ? <RegisterPage /> : <Navigate to="/" replace />}
      />

      {/* Protected Layout */}
      <Route
        path="/"
        element={
          <Guard>
            <Layout />
          </Guard>
        }
      >
        {/* Dashboard */}
        <Route index element={<DashboardPage />} />

        {/* Transactions (all logged in users) */}
        <Route path="transactions" element={<TransactionsPage />} />

        {/* Analytics (ANALYST + ADMIN) */}
        <Route
          path="analytics"
          element={
            <Guard analystOnly>
              <AnalyticsPage />
            </Guard>
          }
        />

        {/* Users (ADMIN only) */}
        <Route
          path="users"
          element={
            <Guard adminOnly>
              <UsersPage />
            </Guard>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1c1c28',
            color: '#f1f0ff',
            border: '1px solid rgba(255,255,255,0.1)',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.875rem',
          },
          success: {
            iconTheme: { primary: '#34d399', secondary: '#0a0a0f' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#0a0a0f' },
          },
        }}
      />
      <AppRoutes />
    </AuthProvider>
  )
}