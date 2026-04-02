import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff, UserPlus } from 'lucide-react'
import { Spinner } from '../components/ui'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]     = useState({ name:'', email:'', password:'', confirm:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState({})

  const validate = () => {
    const e = {}
    if (!form.name || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format'
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const res = await authApi.register({ name: form.name, email: form.email, password: form.password })
      login(res.data.data)
      toast.success('Account created! Welcome aboard 🎉')
      navigate('/')
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      toast.error(msg)
      if (err.response?.status === 400) {
        const data = err.response.data?.data
        if (data) setErrors(data)
      }
      if (err.response?.status === 409) setErrors({ email: 'This email is already registered' })
    } finally { setLoading(false) }
  }

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))
  const err = (k) => errors[k] ? { borderColor: 'var(--red)' } : {}

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:'1rem', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', bottom:'10%', right:'10%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(196,132,252,0.06) 0%, transparent 70%)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:440, animation:'fadeUp 0.4s ease both' }}>
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <div style={{ width:52, height:52, borderRadius:14, background:'linear-gradient(135deg, var(--accent), #c084fc)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', boxShadow:'0 0 32px rgba(124,108,250,0.4)' }}>
            <Zap size={24} color="#fff" strokeWidth={2.5} />
          </div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.75rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Create Account</h1>
          <p style={{ color:'var(--text2)', fontSize:'0.9rem' }}>You'll be assigned the Viewer role by default</p>
        </div>

        <div className="card" style={{ padding:'2rem' }}>
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="John Doe" value={form.name} onChange={set('name')} style={err('name')} autoFocus />
              {errors.name && <p style={{ fontSize:'0.78rem', color:'var(--red)', marginTop:3 }}>{errors.name}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} style={err('email')} />
              {errors.email && <p style={{ fontSize:'0.78rem', color:'var(--red)', marginTop:3 }}>{errors.email}</p>}
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position:'relative' }}>
                  <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="Min 6 chars" value={form.password} onChange={set('password')} style={{ paddingRight:'2.5rem', ...err('password') }} />
                  <button type="button" onClick={() => setShowPw(v => !v)} style={{ position:'absolute', right:'0.65rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text3)', display:'flex' }}>
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && <p style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:3 }}>{errors.password}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm</label>
                <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} style={err('confirm')} />
                {errors.confirm && <p style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:3 }}>{errors.confirm}</p>}
              </div>
            </div>

            {/* Info box */}
            <div style={{ background:'var(--accent-dim)', border:'1px solid rgba(124,108,250,0.2)', borderRadius:8, padding:'0.75rem 1rem', fontSize:'0.8rem', color:'var(--text2)' }}>
              <strong style={{ color:'var(--accent2)' }}>Note:</strong> New accounts get <strong>VIEWER</strong> role. Ask an Admin to upgrade your role.
            </div>

            <button type="submit" className="btn btn-primary w-full" style={{ justifyContent:'center', padding:'0.75rem', marginTop:'0.25rem' }} disabled={loading}>
              {loading ? <Spinner size={15} color="#fff" /> : <><UserPlus size={15} /> Create Account</>}
            </button>
          </form>
        </div>

        <p style={{ textAlign:'center', marginTop:'1.25rem', fontSize:'0.83rem', color:'var(--text3)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--accent2)', textDecoration:'none', fontWeight:500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
