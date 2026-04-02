import axios from 'axios'

const api = axios.create({
 baseURL: 'http://localhost:8081/api',
  headers: { 'Content-Type': 'application/json' }
})

// ✅ REQUEST INTERCEPTOR
api.interceptors.request.use(config => {

  // 🔥 Public APIs (login/register) → token skip
  if (config.url?.startsWith('/auth')) {
    return config
  }

  const saved = localStorage.getItem('finance_auth')

  if (saved) {
    try {
      const { token } = JSON.parse(saved)

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      console.error('Token parse error:', e)
      localStorage.removeItem('finance_auth')
    }
  }

  return config
})

// ✅ RESPONSE INTERCEPTOR
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('finance_auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ✅ AUTH APIs
export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// ✅ TRANSACTION APIs
export const transactionApi = {
  getAll:   (params)   => api.get('/transactions', { params }),
  getById:  (id)       => api.get(`/transactions/${id}`),
  create:   (data)     => api.post('/transactions', data),
  update:   (id, data) => api.put(`/transactions/${id}`, data),
  delete:   (id)       => api.delete(`/transactions/${id}`),
}

// ✅ DASHBOARD APIs
export const dashboardApi = {
  getSummary:        () => api.get('/dashboard/summary'),
  getCategoryTotals: () => api.get('/dashboard/category-totals'),
  getTrends:         () => api.get('/dashboard/trends'),
  getInsights:       () => api.get('/dashboard/insights'),
}

// ✅ USER APIs
export const userApi = {
  getAll:       ()            => api.get('/users'),
  getById:      (id)          => api.get(`/users/${id}`),
  updateRole:   (id, role)    => api.put(`/users/${id}/role`, { role }),
  updateStatus: (id, active)  => api.put(`/users/${id}/status`, { active }),
  delete:       (id)          => api.delete(`/users/${id}`),
}

export default api