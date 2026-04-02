import React, { useEffect, useState, useCallback } from 'react'
import { transactionApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight, X, TrendingUp, TrendingDown, Eye, Filter, RefreshCw } from 'lucide-react'
import { Modal, ConfirmDialog, Spinner, EmptyState, PageHeader, TableSkeleton, TypeBadge } from '../components/ui'

const INR = (v) => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(parseFloat(v))
const TODAY = new Date().toISOString().split('T')[0]
const EMPTY_FORM = { amount:'', type:'INCOME', category:'', date: TODAY, description:'' }

// ─── Form ─────────────────────────────────────────────────────────────────────
function TransactionForm({ initial, onSave, onClose }) {
  const [form, setForm]     = useState(initial || EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => { setForm(initial || EMPTY_FORM); setErrors({}) }, [initial])

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.amount || parseFloat(form.amount) <= 0) e.amount = 'Must be greater than 0'
    if (!form.type) e.type = 'Required'
    if (!form.category?.trim()) e.category = 'Category is required'
    if (!form.date) e.date = 'Date is required'
    if (form.description?.length > 500) e.description = 'Max 500 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try { await onSave({ ...form, amount: parseFloat(form.amount) }) }
    finally { setLoading(false) }
  }

  const err = (k) => errors[k] ? { borderColor:'var(--red)' } : {}

  return (
    <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
        <div className="form-group">
          <label className="form-label">Amount (₹) *</label>
          <input className="form-input" type="number" step="0.01" min="0.01" placeholder="0.00" value={form.amount} onChange={set('amount')} style={err('amount')} autoFocus />
          {errors.amount && <p style={{ fontSize:'0.75rem', color:'var(--red)', marginTop:2 }}>{errors.amount}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Type *</label>
          <select className="form-select" value={form.type} onChange={set('type')}>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
        <div className="form-group">
          <label className="form-label">Category *</label>
          <input className="form-input" placeholder="Salary, Rent, Food..." value={form.category} onChange={set('category')} style={err('category')} list="cats" />
          <datalist id="cats">
            {['Salary','Freelance','Rent','Groceries','Transport','Utilities','Entertainment','Healthcare','Education','Investment'].map(c => <option key={c} value={c}/>)}
          </datalist>
          {errors.category && <p style={{ fontSize:'0.75rem', color:'var(--red)', marginTop:2 }}>{errors.category}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Date *</label>
          <input className="form-input" type="date" value={form.date} onChange={set('date')} style={err('date')} />
          {errors.date && <p style={{ fontSize:'0.75rem', color:'var(--red)', marginTop:2 }}>{errors.date}</p>}
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Description <span style={{ color:'var(--text3)' }}>(optional)</span></label>
        <input className="form-input" placeholder="Add a note..." value={form.description || ''} onChange={set('description')} style={err('description')} />
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:2 }}>
          {errors.description ? <p style={{ fontSize:'0.72rem', color:'var(--red)' }}>{errors.description}</p> : <span/>}
          <span style={{ fontSize:'0.72rem', color:'var(--text3)' }}>{(form.description||'').length}/500</span>
        </div>
      </div>
      {form.amount && parseFloat(form.amount) > 0 && (
        <div style={{ background:'var(--bg3)', borderRadius:10, padding:'0.7rem 1rem', display:'flex', justifyContent:'space-between', alignItems:'center', border:'1px solid var(--border)' }}>
          <span style={{ fontSize:'0.78rem', color:'var(--text3)' }}>Preview amount</span>
          <span style={{ fontWeight:700, color: form.type==='INCOME' ? 'var(--green)' : 'var(--red)', fontSize:'1.05rem' }}>
            {form.type==='INCOME' ? '+' : '-'}{INR(form.amount)}
          </span>
        </div>
      )}
      <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end', paddingTop:'0.25rem' }}>
        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <Spinner size={14} color="#fff"/> : (initial?.id ? 'Update' : 'Create')}
        </button>
      </div>
    </form>
  )
}

// ─── View Detail ─────────────────────────────────────────────────────────────
function ViewModal({ id, open, onClose }) {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open || !id) return
    setLoading(true); setData(null)
    transactionApi.getById(id)
      .then(r => setData(r.data.data))
      .catch(() => { toast.error('Transaction not found'); onClose() })
      .finally(() => setLoading(false))
  }, [id, open])

  return (
    <Modal open={open} onClose={onClose} title="Transaction Details" maxWidth={420}>
      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'2rem' }}>
          <Spinner size={24} color="var(--accent2)" />
        </div>
      ) : data ? (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.65rem' }}>
          {[
            { label:'ID',          value:`#${data.id}` },
            { label:'Amount',      value:<span style={{ color: data.type==='INCOME'?'var(--green)':'var(--red)', fontWeight:700 }}>{data.type==='INCOME'?'+':'-'}{INR(data.amount)}</span> },
            { label:'Type',        value:<TypeBadge type={data.type}/> },
            { label:'Category',    value:data.category },
            { label:'Date',        value:data.date },
            { label:'Description', value:data.description || <span style={{color:'var(--text3)'}}>—</span> },
            { label:'Created By',  value:data.createdBy },
            { label:'Created At',  value:data.createdAt ? new Date(data.createdAt).toLocaleString('en-IN') : '—' },
          ].map(row => (
            <div key={row.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.55rem 0.8rem', background:'var(--bg3)', borderRadius:8 }}>
              <span style={{ fontSize:'0.73rem', color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em', flexShrink:0 }}>{row.label}</span>
              <span style={{ fontSize:'0.875rem', color:'var(--text)', textAlign:'right' }}>{row.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </Modal>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TransactionsPage() {
  const { isAdmin } = useAuth()
  const [data, setData]     = useState({ content:[], totalElements:0, totalPages:0 })
  const [loading, setLoading] = useState(true)
  const [page, setPage]     = useState(0)
  const [filters, setFilters] = useState({ type:'', category:'', from:'', to:'' })
  const [search, setSearch] = useState('')

  const [createOpen, setCreateOpen]   = useState(false)
  const [editItem,   setEditItem]     = useState(null)
  const [viewId,     setViewId]       = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting,   setDeleting]     = useState(false)

  const hasFilters = filters.type || filters.category || filters.from || filters.to || search

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const params = { page, size:10 }
      if (filters.type)     params.type     = filters.type
      if (filters.category) params.category = filters.category
      if (filters.from)     params.from     = filters.from
      if (filters.to)       params.to       = filters.to
      const res = await transactionApi.getAll(params)
      setData(res.data.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }, [page, filters])

  useEffect(() => { load() }, [load])

  const handleCreate = async (form) => {
    try {
      await transactionApi.create(form)
      toast.success('Transaction created!')
      setCreateOpen(false); load(true)
    } catch (err) {
      const d = err.response?.data
      if (d?.data) Object.values(d.data).forEach(m => toast.error(m))
      else toast.error(d?.message || 'Create failed')
      throw err
    }
  }

  const handleUpdate = async (form) => {
    try {
      await transactionApi.update(editItem.id, form)
      toast.success('Transaction updated!')
      setEditItem(null); load(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
      throw err
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await transactionApi.delete(deleteTarget.id)
      toast.success('Deleted (soft-deleted)')
      setDeleteTarget(null); load(true)
    } catch { toast.error('Delete failed') }
    finally { setDeleting(false) }
  }

  const displayed = search
    ? data.content.filter(t =>
        t.category.toLowerCase().includes(search.toLowerCase()) ||
        (t.description||'').toLowerCase().includes(search.toLowerCase()))
    : data.content

  const clearFilters = () => { setFilters({ type:'', category:'', from:'', to:'' }); setSearch(''); setPage(0) }

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle={`${data.totalElements} records`}
        action={isAdmin() && (
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15}/> New Transaction
          </button>
        )}
      />

      {/* Filters Bar */}
      <div className="card animate-fadeUp" style={{ animationDelay:'60ms', marginBottom:'1.25rem', padding:'1rem 1.25rem' }}>
        <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'center' }}>
          <div style={{ position:'relative', flex:'1 1 200px' }}>
            <Search size={13} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--text3)', pointerEvents:'none' }}/>
            <input className="form-input" placeholder="Search category or description..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:'2.25rem' }}/>
          </div>
          <select className="form-select" style={{ flex:'0 0 130px' }} value={filters.type}
            onChange={e => { setFilters(p=>({...p,type:e.target.value})); setPage(0) }}>
            <option value="">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <input className="form-input" type="date" style={{ flex:'0 0 148px' }} value={filters.from}
            onChange={e => { setFilters(p=>({...p,from:e.target.value})); setPage(0) }} title="From date"/>
          <input className="form-input" type="date" style={{ flex:'0 0 148px' }} value={filters.to}
            onChange={e => { setFilters(p=>({...p,to:e.target.value})); setPage(0) }} title="To date"/>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => load(true)} title="Refresh"><RefreshCw size={13}/></button>
          {hasFilters && <button className="btn btn-ghost btn-sm" onClick={clearFilters}><X size={13}/> Clear</button>}
        </div>
        {(filters.type||filters.from||filters.to) && (
          <div style={{ marginTop:'0.6rem', display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
            {filters.type && <span className={`badge ${filters.type==='INCOME'?'badge-income':'badge-expense'}`} style={{ fontSize:'0.72rem' }}>Type: {filters.type}</span>}
            {filters.from && <span className="badge" style={{ background:'var(--bg4)', color:'var(--text2)', fontSize:'0.72rem' }}>From: {filters.from}</span>}
            {filters.to   && <span className="badge" style={{ background:'var(--bg4)', color:'var(--text2)', fontSize:'0.72rem' }}>To: {filters.to}</span>}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card animate-fadeUp" style={{ animationDelay:'120ms', padding:0, overflow:'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th><th>Category</th><th>Amount</th><th>Date</th>
                <th>Description</th><th>By</th><th style={{ textAlign:'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <TableSkeleton rows={8} cols={7}/> :
               displayed.length === 0 ? (
                <tr><td colSpan={7}>
                  <EmptyState icon={Filter} title="No transactions found"
                    description={hasFilters ? 'Try clearing your filters' : 'Create your first transaction'}
                    action={isAdmin() && !hasFilters && (
                      <button className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
                        <Plus size={13}/> New
                      </button>
                    )}
                  />
                </td></tr>
              ) : displayed.map(t => (
                <tr key={t.id}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                      <div style={{ width:28, height:28, borderRadius:7, flexShrink:0, background: t.type==='INCOME'?'var(--green-dim)':'var(--red-dim)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        {t.type==='INCOME' ? <TrendingUp size={12} color="var(--green)"/> : <TrendingDown size={12} color="var(--red)"/>}
                      </div>
                      <TypeBadge type={t.type}/>
                    </div>
                  </td>
                  <td style={{ fontWeight:500, color:'var(--text)', maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.category}</td>
                  <td style={{ fontWeight:700, color: t.type==='INCOME'?'var(--green)':'var(--red)', whiteSpace:'nowrap' }}>
                    {t.type==='INCOME'?'+':'-'}{INR(t.amount)}
                  </td>
                  <td style={{ color:'var(--text3)', fontSize:'0.82rem', whiteSpace:'nowrap' }}>{t.date}</td>
                  <td style={{ maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:'0.82rem' }}>
                    {t.description || <span style={{ color:'var(--text3)' }}>—</span>}
                  </td>
                  <td style={{ color:'var(--text3)', fontSize:'0.78rem', whiteSpace:'nowrap' }}>{t.createdBy}</td>
                  <td>
                    <div style={{ display:'flex', gap:'0.3rem', justifyContent:'flex-end' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setViewId(t.id)} title="View"><Eye size={13}/></button>
                      {isAdmin() && <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setEditItem(t)} title="Edit"><Pencil size={13}/></button>}
                      {isAdmin() && <button className="btn btn-danger btn-icon btn-sm" onClick={() => setDeleteTarget({ id:t.id, category:t.category })} title="Delete"><Trash2 size={13}/></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.totalPages > 1 && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.75rem 1.25rem', borderTop:'1px solid var(--border)' }}>
            <span style={{ fontSize:'0.8rem', color:'var(--text3)' }}>
              Page {page+1} of {data.totalPages} · {data.totalElements} results
            </span>
            <div style={{ display:'flex', gap:'0.35rem' }}>
              <button className="btn btn-ghost btn-sm" onClick={()=>setPage(0)} disabled={page===0}>«</button>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>setPage(p=>p-1)} disabled={page===0}><ChevronLeft size={14}/></button>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>setPage(p=>p+1)} disabled={page>=data.totalPages-1}><ChevronRight size={14}/></button>
              <button className="btn btn-ghost btn-sm" onClick={()=>setPage(data.totalPages-1)} disabled={page>=data.totalPages-1}>»</button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Transaction">
        <TransactionForm onSave={handleCreate} onClose={() => setCreateOpen(false)}/>
      </Modal>

      <Modal open={!!editItem} onClose={() => setEditItem(null)} title="Edit Transaction">
        <TransactionForm initial={editItem} onSave={handleUpdate} onClose={() => setEditItem(null)}/>
      </Modal>

      <ViewModal id={viewId} open={!!viewId} onClose={() => setViewId(null)}/>

      <ConfirmDialog
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Transaction?"
        message={`Delete "${deleteTarget?.category}"? It will be soft-deleted and hidden from all records.`}
        danger loading={deleting}
      />
    </div>
  )
}
