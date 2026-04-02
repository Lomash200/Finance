import React, { useEffect, useState } from 'react'
import { dashboardApi } from '../services/api'
import toast from 'react-hot-toast'
import { BarChart2, TrendingUp, PieChart as PieIcon, Activity, RefreshCw } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line
} from 'recharts'
import { PageHeader, StatCard } from '../components/ui'

const COLORS = ['#7c6cfa','#34d399','#f87171','#fbbf24','#a78bfa','#6ee7b7','#fb923c','#38bdf8']
const INR    = (v) => `₹${Number(v).toLocaleString('en-IN')}`
const MONTH  = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg3)', border:'1px solid var(--border-hover)', borderRadius:10, padding:'0.75rem 1rem', fontSize:'0.8rem' }}>
      <p style={{ fontWeight:600, color:'var(--text)', marginBottom:'0.4rem' }}>{label}</p>
      {payload.map(p => (
        <div key={p.name} style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.2rem' }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:p.color, flexShrink:0 }}/>
          <span style={{ color:'var(--text2)' }}>{p.name}:</span>
          <span style={{ color:'var(--text)', fontWeight:600 }}>{INR(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const [insights,  setInsights]  = useState(null)
  const [trends,    setTrends]    = useState(null)
  const [catTotals, setCatTotals] = useState(null)
  const [loading,   setLoading]   = useState(true)

  const load = async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const [ins, tr, cat] = await Promise.all([
        dashboardApi.getInsights(),
        dashboardApi.getTrends(),
        dashboardApi.getCategoryTotals(),
      ])
      setInsights(ins.data.data)
      setTrends(tr.data.data)
      setCatTotals(cat.data.data)
    } catch (err) {
      if (err.response?.status === 403) toast.error('Access denied — Analyst or Admin required')
      else toast.error('Failed to load analytics')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  // Monthly bar/area data
  const monthlyData = (() => {
    if (!trends?.length) return []
    const map = {}
    trends.forEach(r => {
      const k = `${MONTH[r.month]} ${r.year}`
      if (!map[k]) map[k] = { name:k, Income:0, Expense:0, year:r.year, month:r.month }
      if (r.type === 'INCOME')  map[k].Income  = Number(r.total)
      if (r.type === 'EXPENSE') map[k].Expense = Number(r.total)
    })
    return Object.values(map)
      .sort((a,b) => a.year!==b.year ? a.year-b.year : a.month-b.month)
      .slice(-8)
  })()

  // Net savings per month
  const savingsData = monthlyData.map(d => ({
    name:    d.name,
    Savings: d.Income - d.Expense,
    Rate:    d.Income > 0 ? +((d.Income-d.Expense)/d.Income*100).toFixed(1) : 0,
  }))

  // Pie data
  const pieData = catTotals
    ? Object.entries(catTotals).map(([name,value]) => ({ name, value:Number(value) })).sort((a,b)=>b.value-a.value)
    : []

  if (loading) return (
    <div>
      <div style={{ marginBottom:'2rem' }}>
        <div className="skeleton" style={{ height:28, width:180, marginBottom:8 }}/>
        <div className="skeleton" style={{ height:16, width:220 }}/>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
        {[...Array(4)].map((_,i)=><div key={i} className="skeleton" style={{ height:100, borderRadius:18 }}/>)}
      </div>
      {[...Array(3)].map((_,i)=><div key={i} className="skeleton" style={{ height:280, borderRadius:18, marginBottom:'1.5rem' }}/>)}
    </div>
  )

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Advanced financial insights — Analyst & Admin only"
        action={
          <button className="btn btn-ghost btn-sm" onClick={() => load(true)}>
            <RefreshCw size={13}/> Refresh
          </button>
        }
      />

      {/* KPI row from /insights */}
      {insights && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(170px,1fr))', gap:'1rem', marginBottom:'1.75rem' }} className="animate-fadeUp">
          <StatCard title="Total Income"   value={INR(insights.totalIncome)}   icon={TrendingUp}   color="var(--green)"   delay={0}/>
          <StatCard title="Total Expenses" value={INR(insights.totalExpenses)} icon={BarChart2}    color="var(--red)"     delay={60}/>
          <StatCard title="Net Balance"    value={INR(insights.netBalance)}    icon={Activity}     color="var(--accent2)" delay={120}/>
          <StatCard title="Savings Rate"   value={`${insights.savingsRate}%`}  icon={PieIcon}      color="var(--amber)"   delay={180}/>
        </div>
      )}

      {/* Monthly Income vs Expense Bar Chart */}
      <div className="card animate-fadeUp" style={{ animationDelay:'100ms', marginBottom:'1.5rem' }}>
        <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <BarChart2 size={16} color="var(--accent2)"/> Monthly Income vs Expenses
        </h2>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={monthlyData} barGap={4} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="name" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
              <Tooltip content={<ChartTip/>}/>
              <Legend wrapperStyle={{ fontSize:'0.8rem', color:'var(--text2)', paddingTop:'0.5rem' }}/>
              <Bar dataKey="Income"  fill="#34d399" radius={[4,4,0,0]}/>
              <Bar dataKey="Expense" fill="#f87171" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        ) : <p style={{ color:'var(--text3)', textAlign:'center', padding:'3rem' }}>No monthly data yet. Add transactions first.</p>}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem', marginBottom:'1.5rem' }}>
        {/* Pie Chart */}
        <div className="card animate-fadeUp" style={{ animationDelay:'160ms' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <PieIcon size={16} color="var(--accent2)"/> Spending by Category
          </h2>
          {pieData.length > 0 ? (
            <div style={{ display:'flex', alignItems:'flex-start', gap:'1.5rem' }}>
              <PieChart width={160} height={160} style={{ flexShrink:0 }}>
                <Pie data={pieData} cx={75} cy={75} innerRadius={42} outerRadius={70} paddingAngle={3} dataKey="value">
                  {pieData.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip formatter={v => [INR(v)]} contentStyle={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, fontSize:'0.78rem' }}/>
              </PieChart>
              <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'0.45rem', overflow:'hidden' }}>
                {pieData.slice(0, 7).map((d,i) => (
                  <div key={d.name} style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                    <div style={{ width:10, height:10, borderRadius:3, background:COLORS[i%COLORS.length], flexShrink:0 }}/>
                    <span style={{ fontSize:'0.78rem', color:'var(--text2)', flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.name}</span>
                    <span style={{ fontSize:'0.78rem', fontWeight:600, color:'var(--text)', flexShrink:0 }}>{INR(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <p style={{ color:'var(--text3)', textAlign:'center', padding:'2rem' }}>No data yet.</p>}
        </div>

        {/* Net Savings Area Chart */}
        <div className="card animate-fadeUp" style={{ animationDelay:'200ms' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <TrendingUp size={16} color="var(--accent2)"/> Monthly Net Savings
          </h2>
          {savingsData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={savingsData}>
                <defs>
                  <linearGradient id="savG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#7c6cfa" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#7c6cfa" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
                <XAxis dataKey="name" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
                <Tooltip content={<ChartTip/>}/>
                <Area type="monotone" dataKey="Savings" stroke="#7c6cfa" strokeWidth={2.5} fill="url(#savG)" name="Savings"/>
              </AreaChart>
            </ResponsiveContainer>
          ) : <p style={{ color:'var(--text3)', textAlign:'center', padding:'2rem' }}>No data yet.</p>}
        </div>
      </div>

      {/* Savings Rate Line Chart */}
      {savingsData.length > 1 && (
        <div className="card animate-fadeUp" style={{ animationDelay:'240ms' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Activity size={16} color="var(--accent2)"/> Savings Rate Over Time (%)
          </h2>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={savingsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="name" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`} domain={['auto','auto']}/>
              <Tooltip formatter={v=>[`${v}%`, 'Savings Rate']} contentStyle={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:8, fontSize:'0.78rem' }}/>
              <Line type="monotone" dataKey="Rate" stroke="#fbbf24" strokeWidth={2.5} dot={{ fill:'#fbbf24', r:4 }} activeDot={{ r:6 }} name="Savings Rate"/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Raw insights data table */}
      {insights?.categoryBreakdown && (
        <div className="card animate-fadeUp" style={{ animationDelay:'280ms', marginTop:'1.5rem' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1rem', marginBottom:'1.25rem' }}>Full Category Breakdown</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th style={{ textAlign:'right' }}>Total Amount</th>
                  <th style={{ textAlign:'right' }}>% of Total</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(insights.categoryBreakdown)
                  .sort((a,b) => Number(b[1]) - Number(a[1]))
                  .map(([cat, amt], i) => {
                    const grandTotal = Object.values(insights.categoryBreakdown).reduce((s,v) => s+Number(v), 0)
                    const pct = grandTotal > 0 ? ((Number(amt)/grandTotal)*100).toFixed(1) : 0
                    return (
                      <tr key={cat}>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
                            <div style={{ width:10, height:10, borderRadius:3, background:COLORS[i%COLORS.length], flexShrink:0 }}/>
                            <span style={{ fontWeight:500, color:'var(--text)' }}>{cat}</span>
                          </div>
                        </td>
                        <td style={{ textAlign:'right', fontWeight:700, color:'var(--text)' }}>{INR(amt)}</td>
                        <td style={{ textAlign:'right' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', justifyContent:'flex-end' }}>
                            <div style={{ width:60, height:4, background:'var(--bg4)', borderRadius:99, overflow:'hidden' }}>
                              <div style={{ width:`${pct}%`, height:'100%', background:COLORS[i%COLORS.length], borderRadius:99 }}/>
                            </div>
                            <span style={{ fontSize:'0.8rem', color:'var(--text2)', width:38, textAlign:'right' }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                }
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
