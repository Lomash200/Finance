import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { Spinner } from '../components/ui'

const DEMO = [
  { label: 'Admin',   email: 'admin@zorvyn.com',   password: 'admin123',   color: 'var(--accent2)' },
  { label: 'Analyst', email: 'analyst@zorvyn.com', password: 'analyst123', color: 'var(--amber)'   },
  { label: 'Viewer',  email: 'viewer@zorvyn.com',  password: 'viewer123',  color: 'var(--green)'   },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const res = await authApi.login(form)
      login(res.data.data)
      toast.success(`Welcome back, ${res.data.data.name}!`)
      navigate('/')
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      toast.error(msg)
      if (err.response?.status === 400) {
        const data = err.response.data?.data
        if (data) setErrors(data)
      }
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:'1rem', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:'20%', left:'50%', transform:'translateX(-50%)', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle, rgba(124,108,250,0.07) 0%, transparent 70%)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:420, animation:'fadeUp 0.4s ease both' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <div style={{ width:52, height:52, borderRadius:14, background:'linear-gradient(135deg, var(--accent), #c084fc)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', boxShadow:'0 0 32px rgba(124,108,250,0.4)' }}>
            <Zap size={24} color="#fff" strokeWidth={2.5} />
          </div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.75rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Zorvyn Finance</h1>
          <p style={{ color:'var(--text2)', fontSize:'0.9rem' }}>Sign in to your dashboard</p>
        </div>

        <div className="card" style={{ padding:'2rem' }}>
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} style={errors.email ? {borderColor:'var(--red)'} : {}} autoFocus />
              {errors.email && <p style={{ fontSize:'0.78rem', color:'var(--red)', marginTop:3 }}>{errors.email}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} style={{ paddingRight:'2.75rem', ...(errors.password ? {borderColor:'var(--red)'} : {}) }} />
                <button type="button" onClick={() => setShowPw(v => !v)} style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text3)', display:'flex', alignItems:'center' }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p style={{ fontSize:'0.78rem', color:'var(--red)', marginTop:3 }}>{errors.password}</p>}
            </div>
            <button type="submit" className="btn btn-primary w-full" style={{ justifyContent:'center', padding:'0.75rem', marginTop:'0.25rem' }} disabled={loading}>
              {loading ? <Spinner size={15} color="#fff" /> : <><ArrowRight size={15} /> Sign In</>}
            </button>
          </form>
        </div>

        {/* Demo quick-fill */}
        <div style={{ marginTop:'1.25rem' }}>
          <p style={{ textAlign:'center', fontSize:'0.72rem', color:'var(--text3)', marginBottom:'0.6rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Quick demo login</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.5rem' }}>
            {DEMO.map(u => (
              <button key={u.label} onClick={() => setForm({ email: u.email, password: u.password })} className="btn btn-ghost btn-sm" style={{ justifyContent:'center', flexDirection:'column', gap:'0.25rem', padding:'0.65rem 0.5rem' }}>
                <span style={{ width:7, height:7, borderRadius:'50%', background:u.color, display:'block', margin:'0 auto' }} />
                <span style={{ fontSize:'0.75rem' }}>{u.label}</span>
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign:'center', marginTop:'1.25rem', fontSize:'0.83rem', color:'var(--text3)' }}>
          New user?{' '}
          <Link to="/register" style={{ color:'var(--accent2)', textDecoration:'none', fontWeight:500 }}>Create account</Link>
        </p>
      </div>
    </div>
  )
}
