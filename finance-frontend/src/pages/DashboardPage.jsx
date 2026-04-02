import React, { useEffect, useState } from 'react'
import { dashboardApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { TrendingUp, TrendingDown, Wallet, Activity, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { StatCard, TableSkeleton, TypeBadge } from '../components/ui'
import toast from 'react-hot-toast'

const INR = (v) => v == null ? '—' : new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(parseFloat(v))

export default function DashboardPage() {
  const { user, isAnalyst } = useAuth()
  const [summary,  setSummary]  = useState(null)
  const [catData,  setCatData]  = useState(null)
  const [trends,   setTrends]   = useState(null)
  const [insights, setInsights] = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const MONTH = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const loadAll = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const calls = [dashboardApi.getSummary(), dashboardApi.getCategoryTotals()]
      if (isAnalyst()) calls.push(dashboardApi.getTrends(), dashboardApi.getInsights())
      const results = await Promise.all(calls)
      setSummary(results[0].data.data)
      setCatData(results[1].data.data)
      if (isAnalyst()) {
        setTrends(results[2].data.data)
        setInsights(results[3].data.data)
      }
    } catch { toast.error('Failed to load dashboard') }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { loadAll() }, [])

  // Build area chart data from trends
  const trendChart = trends ? (() => {
    const map = {}
    trends.forEach(r => {
      const k = `${MONTH[r.month]} ${r.year}`
      if (!map[k]) map[k] = { name: k, INCOME: 0, EXPENSE: 0 }
      map[k][r.type] = Number(r.total)
    })
    return Object.values(map).slice(0, 6).reverse()
  })() : []

  const greeting = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'

  if (loading) return (
    <div>
      <div style={{ marginBottom:'2rem' }}>
        <div className="skeleton" style={{ height:28, width:260, marginBottom:8 }} />
        <div className="skeleton" style={{ height:16, width:160 }} />
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        {[...Array(3)].map((_,i) => <div key={i} className="skeleton" style={{ height:120, borderRadius:18 }} />)}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem' }}>
        {[...Array(2)].map((_,i) => <div key={i} className="skeleton" style={{ height:280, borderRadius:18 }} />)}
      </div>
    </div>
  )

  const savingsPct = parseFloat(summary?.totalIncome || 0) > 0
    ? ((parseFloat(summary?.netBalance || 0) / parseFloat(summary?.totalIncome || 1)) * 100).toFixed(1)
    : 0

  return (
    <div>
      {/* Header */}
      <div className="animate-fadeUp" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem' }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.6rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.25rem' }}>
            Good {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color:'var(--text2)', fontSize:'0.875rem' }}>Here's your financial overview</p>
          <p>Logged in as: {user.role}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => loadAll(true)} disabled={refreshing} style={{ gap:'0.4rem' }}>
          <RefreshCw size={13} style={refreshing ? { animation:'spin 1s linear infinite' } : {}} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
        <StatCard title="Total Income"   value={INR(summary?.totalIncome)}   icon={TrendingUp}   color="var(--green)"   sub={`${summary?.totalTransactions || 0} total transactions`} delay={0} />
        <StatCard title="Total Expenses" value={INR(summary?.totalExpenses)} icon={TrendingDown} color="var(--red)"     sub="All time expenses" delay={80} />
        <StatCard title="Net Balance"    value={INR(summary?.netBalance)}    icon={Wallet}       color="var(--accent2)" sub={`${savingsPct}% savings rate`} delay={160} />
        {insights && (
          <StatCard title="Savings Rate" value={`${insights.savingsRate}%`}  icon={Activity}     color="var(--amber)"   sub="Income to savings ratio" delay={240} />
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem', marginBottom:'1.25rem' }}>
        {/* Category Breakdown */}
        <div className="card animate-fadeUp" style={{ animationDelay:'200ms' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.95rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Activity size={15} color="var(--accent2)" /> Category Breakdown
          </h2>
          {catData && Object.keys(catData).length > 0 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.7rem' }}>
              {Object.entries(catData).slice(0, 7).map(([cat, amt]) => {
                const max = Math.max(...Object.values(catData).map(Number))
                const pct = (Number(amt) / max) * 100
                return (
                  <div key={cat}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.3rem' }}>
                      <span style={{ fontSize:'0.82rem', color:'var(--text2)' }}>{cat}</span>
                      <span style={{ fontSize:'0.82rem', fontWeight:600, color:'var(--text)' }}>{INR(amt)}</span>
                    </div>
                    <div style={{ height:4, background:'var(--bg4)', borderRadius:99, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:'linear-gradient(90deg, var(--accent), var(--accent2))', borderRadius:99, transition:'width 0.7s ease' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : <p style={{ color:'var(--text3)', fontSize:'0.85rem', padding:'1rem 0' }}>No data yet. Add some transactions.</p>}
        </div>

        {/* Recent Transactions */}
        <div className="card animate-fadeUp" style={{ animationDelay:'260ms' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.95rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Activity size={15} color="var(--accent2)" /> Recent Activity
          </h2>
          {summary?.recentTransactions?.length > 0 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.55rem' }}>
              {summary.recentTransactions.slice(0, 7).map(t => (
                <div key={t.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.55rem 0.75rem', background:'var(--bg3)', borderRadius:10, gap:'0.75rem' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', minWidth:0 }}>
                    <div style={{ width:30, height:30, borderRadius:8, flexShrink:0, background: t.type==='INCOME' ? 'var(--green-dim)' : 'var(--red-dim)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {t.type==='INCOME' ? <TrendingUp size={13} color="var(--green)" /> : <TrendingDown size={13} color="var(--red)" />}
                    </div>
                    <div style={{ minWidth:0 }}>
                      <p style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.category}</p>
                      <p style={{ fontSize:'0.72rem', color:'var(--text3)' }}>{t.date}</p>
                    </div>
                  </div>
                  <span style={{ fontSize:'0.85rem', fontWeight:700, color: t.type==='INCOME' ? 'var(--green)' : 'var(--red)', flexShrink:0 }}>
                    {t.type==='INCOME' ? '+' : '-'}{INR(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : <p style={{ color:'var(--text3)', fontSize:'0.85rem', padding:'1rem 0' }}>No transactions yet.</p>}
        </div>
      </div>

      {/* Trend chart — only analyst/admin */}
      {isAnalyst() && trendChart.length > 0 && (
        <div className="card animate-fadeUp" style={{ animationDelay:'300ms' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.95rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <TrendingUp size={15} color="var(--accent2)" /> Income vs Expenses Trend
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendChart}>
              <defs>
                <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#34d399" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f87171" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background:'var(--bg3)', border:'1px solid var(--border-hover)', borderRadius:10, fontSize:'0.78rem', color:'var(--text)' }} formatter={v => [INR(v)]} />
              <Area type="monotone" dataKey="INCOME"  stroke="#34d399" strokeWidth={2} fill="url(#gInc)" name="Income" />
              <Area type="monotone" dataKey="EXPENSE" stroke="#f87171" strokeWidth={2} fill="url(#gExp)" name="Expense" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
