import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LayoutDashboard, ArrowLeftRight, BarChart3, Users, LogOut, Menu, X, Zap } from 'lucide-react'

export default function Layout() {
  const { user, logout, isAdmin, isAnalyst } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }

  const navItems = [
    { to:'/',             icon:LayoutDashboard, label:'Dashboard', exact:true },
    { to:'/transactions', icon:ArrowLeftRight,  label:'Transactions' },
    ...(isAnalyst() ? [{ to:'/analytics', icon:BarChart3, label:'Analytics' }] : []),
    ...(isAdmin()   ? [{ to:'/users',     icon:Users,    label:'Users'     }] : []),
  ]

  const roleColors = { ADMIN:'var(--accent2)', ANALYST:'var(--amber)', VIEWER:'var(--green)' }
  const roleColor  = roleColors[user?.role] || 'var(--text3)'

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* Mobile overlay */}
      {open && (
        <div onClick={() => setOpen(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.65)', zIndex:40, backdropFilter:'blur(3px)' }}/>
      )}

      {/* Sidebar */}
      <aside style={{
        width:'var(--sidebar-w)', background:'var(--bg2)', borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column',
        position:'fixed', top:0, left:0, bottom:0, zIndex:50,
      }} className={`sidebar ${open ? 'open' : ''}`}>

        {/* Logo */}
        <div style={{ padding:'1.5rem 1.25rem 1rem', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.65rem' }}>
            <div style={{ width:32, height:32, borderRadius:8, background:'linear-gradient(135deg, var(--accent), #c084fc)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 16px rgba(124,108,250,0.4)', flexShrink:0 }}>
              <Zap size={16} color="#fff" strokeWidth={2.5}/>
            </div>
            <div>
              <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', letterSpacing:'-0.01em' }}>Zorvyn</span>
              <p style={{ fontSize:'0.65rem', color:'var(--text3)', letterSpacing:'0.05em', textTransform:'uppercase' }}>Finance</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'1rem 0.75rem', display:'flex', flexDirection:'column', gap:'2px' }}>
          <p style={{ fontSize:'0.68rem', fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.08em', padding:'0 0.5rem', marginBottom:'0.5rem' }}>Navigation</p>
          {navItems.map(({ to, icon:Icon, label, exact }) => (
            <NavLink key={to} to={to} end={exact} onClick={() => setOpen(false)}
              style={({ isActive }) => ({
                display:'flex', alignItems:'center', gap:'0.75rem',
                padding:'0.6rem 0.75rem', borderRadius:8,
                textDecoration:'none', fontSize:'0.875rem', fontWeight:500,
                color: isActive ? 'var(--text)' : 'var(--text2)',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                transition:'all 0.15s', position:'relative',
              })}>
              {({ isActive }) => (
                <>
                  {isActive && <span style={{ position:'absolute', left:0, top:'20%', bottom:'20%', width:3, borderRadius:'0 3px 3px 0', background:'var(--accent)' }}/>}
                  <Icon size={17} color={isActive ? 'var(--accent2)' : 'currentColor'}/>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User block */}
        <div style={{ padding:'1rem 0.75rem', borderTop:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.7rem', padding:'0.65rem 0.75rem', background:'var(--bg3)', borderRadius:10, marginBottom:'0.6rem' }}>
            <div style={{ width:34, height:34, borderRadius:'50%', background:'var(--accent-dim)', border:`1.5px solid ${roleColor}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.85rem', fontWeight:700, color:roleColor, flexShrink:0 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontSize:'0.83rem', fontWeight:600, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</p>
              <span style={{ fontSize:'0.68rem', fontWeight:600, color:roleColor, textTransform:'uppercase', letterSpacing:'0.04em' }}>{user?.role}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-ghost w-full" style={{ justifyContent:'center', gap:'0.5rem', fontSize:'0.83rem' }}>
            <LogOut size={14}/> Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div style={{ flex:1, marginLeft:'var(--sidebar-w)', minWidth:0 }}>
        {/* Mobile topbar */}
        <header className="mobile-header" style={{ display:'none', padding:'0.75rem 1rem', background:'var(--bg2)', borderBottom:'1px solid var(--border)', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:30 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
            <Zap size={18} color="var(--accent2)"/>
            <span style={{ fontFamily:'var(--font-display)', fontWeight:700 }}>Zorvyn</span>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={() => setOpen(v => !v)}>
            {open ? <X size={18}/> : <Menu size={18}/>}
          </button>
        </header>
        <main style={{ padding:'2rem', maxWidth:1200, margin:'0 auto' }}>
          <Outlet/>
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); transition: transform 0.25s ease; }
          .sidebar.open { transform: translateX(0); }
          .mobile-header { display: flex !important; }
          div[style*="margin-left: var(--sidebar-w)"] { margin-left: 0 !important; }
          main { padding: 1.25rem !important; }
        }
      `}</style>
    </div>
  )
}
