import React, { useEffect, useState, useCallback } from 'react'
import { userApi } from '../services/api'
import toast from 'react-hot-toast'
import {
  Users, UserCog, ShieldCheck, ShieldOff, Trash2,
  Eye, Search, RefreshCw, X, Plus
} from 'lucide-react'
import {
  Modal, ConfirmDialog, Spinner, EmptyState,
  PageHeader, TableSkeleton, RoleBadge, StatusBadge
} from '../components/ui'

const ROLES = ['VIEWER', 'ANALYST', 'ADMIN']

// ─── View User Modal ──────────────────────────────────────────────────────────
function ViewUserModal({ id, open, onClose }) {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open || !id) return
    setLoading(true); setData(null)
    userApi.getById(id)
      .then(r => setData(r.data.data))
      .catch(err => {
        if (err.response?.status === 404) toast.error('User not found')
        else toast.error('Failed to load user')
        onClose()
      })
      .finally(() => setLoading(false))
  }, [id, open])

  return (
    <Modal open={open} onClose={onClose} title="User Details" maxWidth={420}>
      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'2rem' }}>
          <Spinner size={24} color="var(--accent2)"/>
        </div>
      ) : data ? (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.65rem' }}>
          {/* Avatar */}
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'1rem', background:'var(--bg3)', borderRadius:12, marginBottom:'0.5rem' }}>
            <div style={{ width:52, height:52, borderRadius:'50%', background:'linear-gradient(135deg, var(--accent-dim), rgba(196,132,252,0.2))', border:'2px solid var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.25rem', fontWeight:800, color:'var(--accent2)', flexShrink:0 }}>
              {data.name[0].toUpperCase()}
            </div>
            <div>
              <p style={{ fontWeight:700, color:'var(--text)', fontSize:'1rem' }}>{data.name}</p>
              <p style={{ fontSize:'0.82rem', color:'var(--text3)' }}>{data.email}</p>
            </div>
          </div>
          {[
            { label:'ID',        value:`#${data.id}` },
            { label:'Role',      value:<RoleBadge role={data.role}/> },
            { label:'Status',    value:<StatusBadge active={data.active}/> },
            { label:'Joined',    value: data.createdAt ? new Date(data.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' }) : '—' },
          ].map(row => (
            <div key={row.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.55rem 0.8rem', background:'var(--bg3)', borderRadius:8 }}>
              <span style={{ fontSize:'0.73rem', color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' }}>{row.label}</span>
              <span style={{ fontSize:'0.875rem', color:'var(--text)' }}>{row.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </Modal>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function UsersPage() {
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [viewId,  setViewId]  = useState(null)

  const [roleUpdating,   setRoleUpdating]   = useState(null)   // userId
  const [statusUpdating, setStatusUpdating] = useState(null)   // userId
  const [deleteTarget,   setDeleteTarget]   = useState(null)   // { id, name }
  const [deleting,       setDeleting]       = useState(false)

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const res = await userApi.getAll()
      setUsers(res.data.data)
    } catch (err) {
      if (err.response?.status === 403) toast.error('Access denied — admin only')
      else toast.error('Failed to load users')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  // Update Role
  const handleRoleChange = async (userId, newRole) => {
    setRoleUpdating(userId)
    try {
      const res = await userApi.updateRole(userId, newRole)
      toast.success(`Role updated to ${res.data.data.role}`)
      load(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role')
    } finally { setRoleUpdating(null) }
  }

  // Toggle Status
  const handleStatusToggle = async (user) => {
    const newStatus = !user.active
    setStatusUpdating(user.id)
    try {
      const res = await userApi.updateStatus(user.id, newStatus)
      toast.success(newStatus ? `${user.name} activated` : `${user.name} deactivated`)
      load(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status')
    } finally { setStatusUpdating(null) }
  }

  // Delete
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await userApi.delete(deleteTarget.id)
      toast.success(`User "${deleteTarget.name}" deleted`)
      setDeleteTarget(null)
      load(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user')
    } finally { setDeleting(false) }
  }

  const filtered = search
    ? users.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.role.toLowerCase().includes(search.toLowerCase()))
    : users

  // Stats
  const stats = {
    total:    users.length,
    active:   users.filter(u => u.active).length,
    admins:   users.filter(u => u.role === 'ADMIN').length,
    analysts: users.filter(u => u.role === 'ANALYST').length,
  }

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Manage roles and access levels"
        action={
          <button className="btn btn-ghost btn-sm" onClick={() => load(true)}>
            <RefreshCw size={13}/> Refresh
          </button>
        }
      />

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }} className="animate-fadeUp">
        {[
          { label:'Total Users',  value:stats.total,    icon:Users,     color:'var(--accent2)' },
          { label:'Active',       value:stats.active,   icon:ShieldCheck, color:'var(--green)' },
          { label:'Admins',       value:stats.admins,   icon:UserCog,   color:'var(--amber)'   },
          { label:'Analysts',     value:stats.analysts, icon:ShieldCheck, color:'var(--accent)' },
        ].map((s,i) => (
          <div key={s.label} className="card animate-fadeUp" style={{ animationDelay:`${i*60}ms`, display:'flex', alignItems:'center', gap:'0.9rem', padding:'1.1rem 1.25rem' }}>
            <div style={{ width:38, height:38, borderRadius:10, background:`${s.color}18`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <s.icon size={17} color={s.color}/>
            </div>
            <div>
              <p style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:700 }}>{loading ? '—' : s.value}</p>
              <p style={{ fontSize:'0.75rem', color:'var(--text3)' }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="card animate-fadeUp" style={{ animationDelay:'80ms', marginBottom:'1.25rem', padding:'0.9rem 1.25rem' }}>
        <div style={{ position:'relative', maxWidth:360 }}>
          <Search size={13} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--text3)', pointerEvents:'none' }}/>
          <input className="form-input" placeholder="Search by name, email or role..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:'2.25rem' }}/>
        </div>
      </div>

      {/* Table */}
      <div className="card animate-fadeUp" style={{ animationDelay:'140ms', padding:0, overflow:'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th style={{ textAlign:'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton rows={5} cols={6}/> :
               filtered.length === 0 ? (
                <tr><td colSpan={6}>
                  <EmptyState icon={Users} title="No users found" description={search ? 'Try a different search' : 'No users in the system'}/>
                </td></tr>
              ) : filtered.map(u => (
                <tr key={u.id}>
                  {/* Avatar + Name */}
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.7rem' }}>
                      <div style={{ width:36, height:36, borderRadius:'50%', flexShrink:0, background:'var(--accent-dim)', border:'1px solid rgba(124,108,250,0.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.85rem', fontWeight:700, color:'var(--accent2)' }}>
                        {u.name[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight:500, color:'var(--text)', whiteSpace:'nowrap' }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color:'var(--text2)', fontSize:'0.84rem' }}>{u.email}</td>

                  {/* Role Dropdown */}
                  <td>
                    <div style={{ position:'relative', display:'inline-flex', alignItems:'center' }}>
                      <select
                        className="form-select"
                        style={{ width:115, padding:'0.35rem 0.6rem', fontSize:'0.8rem', paddingRight: roleUpdating===u.id ? '2rem' : '' }}
                        value={u.role}
                        onChange={e => handleRoleChange(u.id, e.target.value)}
                        disabled={roleUpdating === u.id}
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                      {roleUpdating === u.id && (
                        <div style={{ position:'absolute', right:'0.5rem', top:'50%', transform:'translateY(-50%)' }}>
                          <Spinner size={12} color="var(--accent2)"/>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td><StatusBadge active={u.active}/></td>

                  {/* Joined date */}
                  <td style={{ color:'var(--text3)', fontSize:'0.8rem', whiteSpace:'nowrap' }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : '—'}
                  </td>

                  {/* Actions */}
                  <td>
                    <div style={{ display:'flex', gap:'0.35rem', justifyContent:'flex-end', alignItems:'center' }}>
                      {/* View */}
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setViewId(u.id)} title="View Details">
                        <Eye size={13}/>
                      </button>

                      {/* Toggle Status */}
                      <button
                        className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-ghost'}`}
                        style={{ gap:'0.35rem' }}
                        onClick={() => handleStatusToggle(u)}
                        disabled={statusUpdating === u.id}
                        title={u.active ? 'Deactivate user' : 'Activate user'}
                      >
                        {statusUpdating === u.id
                          ? <Spinner size={12} color={u.active ? 'var(--red)' : 'var(--text2)'}/>
                          : u.active ? <ShieldOff size={12}/> : <ShieldCheck size={12}/>
                        }
                        <span style={{ fontSize:'0.75rem' }}>{u.active ? 'Deactivate' : 'Activate'}</span>
                      </button>

                      {/* Delete */}
                      <button
                        className="btn btn-danger btn-icon btn-sm"
                        onClick={() => setDeleteTarget({ id:u.id, name:u.name })}
                        title="Delete user"
                      >
                        <Trash2 size={13}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role legend */}
      <div className="animate-fadeUp" style={{ animationDelay:'200ms', marginTop:'1rem', padding:'0.9rem 1.25rem', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, fontSize:'0.8rem', color:'var(--text3)' }}>
        <strong style={{ color:'var(--text2)' }}>Role permissions: </strong>
        <span style={{ color:'var(--accent2)', fontWeight:600 }}>ADMIN</span> — full access &nbsp;·&nbsp;
        <span style={{ color:'var(--amber)', fontWeight:600 }}>ANALYST</span> — view + insights/trends &nbsp;·&nbsp;
        <span style={{ color:'var(--text2)', fontWeight:600 }}>VIEWER</span> — read-only dashboard & transactions
      </div>

      {/* Modals */}
      <ViewUserModal id={viewId} open={!!viewId} onClose={() => setViewId(null)}/>

      <ConfirmDialog
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete User?"
        message={`Permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        danger loading={deleting}
      />
    </div>
  )
}
