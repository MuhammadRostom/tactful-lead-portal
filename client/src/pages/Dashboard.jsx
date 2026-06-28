import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { supabase } from '../lib/supabaseClient.js'
import Navbar from '../components/Navbar.jsx'

// ── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = ['All', 'Hot Lead', 'Warm Lead', 'Cold Lead']
const STATUSES = ['All', 'New', 'Contacted', 'Demo Scheduled', 'Not Qualified', 'Won', 'Lost']

const CATEGORY_BADGE = {
  'Hot Lead': 'bg-red-600 text-white',
  'Warm Lead': 'bg-amber-400 text-gray-900',
  'Cold Lead': 'bg-blue-600 text-white',
}

const STATUS_BADGE = {
  'New': 'bg-gray-200 text-gray-700',
  'Contacted': 'bg-blue-100 text-blue-700',
  'Demo Scheduled': 'bg-purple-100 text-purple-700',
  'Not Qualified': 'bg-red-100 text-red-700',
  'Won': 'bg-emerald-100 text-emerald-700',
  'Lost': 'bg-slate-200 text-slate-600',
}

const DATE_RANGES = [
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'This Week', value: 'this_week' },
  { label: 'Last Week', value: 'last_week' },
  { label: 'This Month', value: 'this_month' },
  { label: 'Last Month', value: 'last_month' },
  { label: 'This Quarter', value: 'this_quarter' },
  { label: 'Last Quarter', value: 'last_quarter' },
  { label: 'This Year', value: 'this_year' },
  { label: 'Last Year', value: 'last_year' },
  { label: 'Custom', value: 'custom' },
]

// ── Cairo timezone helpers ────────────────────────────────────────────────────

const CAIRO_TZ = 'Africa/Cairo'

// Returns a Date whose local fields (getFullYear, getMonth, etc.)
// reflect the current moment in Cairo time.
function getCairoNow() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: CAIRO_TZ }))
}

// Returns the YYYY-MM-DD string for a given UTC date, expressed in Cairo time.
function toCairoDateStr(utcDate) {
  return new Date(utcDate).toLocaleDateString('en-CA', { timeZone: CAIRO_TZ })
}

// ── Date helpers (all operate on Cairo-local dates) ───────────────────────────

function startOf(unit, d = getCairoNow()) {
  const date = new Date(d)
  if (unit === 'day') { date.setHours(0, 0, 0, 0); return date }
  if (unit === 'week') {
    const day = date.getDay()
    date.setDate(date.getDate() - (day === 0 ? 6 : day - 1))
    date.setHours(0, 0, 0, 0); return date
  }
  if (unit === 'month') { date.setDate(1); date.setHours(0, 0, 0, 0); return date }
  if (unit === 'year') { date.setMonth(0, 1); date.setHours(0, 0, 0, 0); return date }
  if (unit === 'quarter') {
    const q = Math.floor(date.getMonth() / 3)
    date.setMonth(q * 3, 1); date.setHours(0, 0, 0, 0); return date
  }
}

function endOf(unit, d = getCairoNow()) {
  const date = new Date(d)
  if (unit === 'day') { date.setHours(23, 59, 59, 999); return date }
  if (unit === 'week') {
    const s = startOf('week', date)
    return new Date(s.getTime() + 6 * 86400000 + 86399999)
  }
  if (unit === 'month') {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  }
  if (unit === 'year') {
    return new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999)
  }
  if (unit === 'quarter') {
    const q = Math.floor(date.getMonth() / 3)
    return new Date(date.getFullYear(), q * 3 + 3, 0, 23, 59, 59, 999)
  }
}

function getRangeDates(value) {
  const now = getCairoNow()
  switch (value) {
    case 'today':
      return [startOf('day', now), endOf('day', now)]
    case 'yesterday': {
      const y = new Date(now); y.setDate(y.getDate() - 1)
      return [startOf('day', y), endOf('day', y)]
    }
    case 'this_week':
      return [startOf('week', now), endOf('week', now)]
    case 'last_week': {
      const lw = new Date(now); lw.setDate(lw.getDate() - 7)
      return [startOf('week', lw), endOf('week', lw)]
    }
    case 'this_month':
      return [startOf('month', now), endOf('month', now)]
    case 'last_month': {
      const lm = new Date(now); lm.setMonth(lm.getMonth() - 1)
      return [startOf('month', lm), endOf('month', lm)]
    }
    case 'this_quarter':
      return [startOf('quarter', now), endOf('quarter', now)]
    case 'last_quarter': {
      const lq = new Date(now); lq.setMonth(lq.getMonth() - 3)
      return [startOf('quarter', lq), endOf('quarter', lq)]
    }
    case 'this_year':
      return [startOf('year', now), endOf('year', now)]
    case 'last_year': {
      const ly = new Date(now); ly.setFullYear(ly.getFullYear() - 1)
      return [startOf('year', ly), endOf('year', ly)]
    }
    default:
      return [startOf('month', now), endOf('month', now)]
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

function eachDay(start, end) {
  const days = []
  const cur = new Date(start)
  cur.setHours(0, 0, 0, 0)
  const last = new Date(end)
  last.setHours(0, 0, 0, 0)
  while (cur <= last) {
    days.push(cur.toISOString().slice(0, 10))
    cur.setDate(cur.getDate() + 1)
  }
  return days
}

// ── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return <div className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse h-24" />
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  // Graph range
  const [rangeValue, setRangeValue] = useState('this_month')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  useEffect(() => { fetchLeads() }, [])

  async function fetchLeads() {
    setLoading(true)
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to load leads. Please refresh.')
    } else {
      setLeads(data)
    }
    setLoading(false)
  }

  // Summary counts (unfiltered)
  const total = leads.length
  const hot = leads.filter(l => l.lead_category === 'Hot Lead').length
  const warm = leads.filter(l => l.lead_category === 'Warm Lead').length
  const cold = leads.filter(l => l.lead_category === 'Cold Lead').length

  const cards = [
    { label: 'Total Leads', value: total, color: 'text-[#0c646e]' },
    { label: '🔥 Hot Leads', value: hot, color: 'text-red-600' },
    { label: '🌤 Warm Leads', value: warm, color: 'text-amber-500' },
    { label: '🧊 Cold Leads', value: cold, color: 'text-blue-600' },
  ]

  // Filtered leads for table
  const filteredLeads = useMemo(() => {
    return leads.filter(l => {
      const catMatch = categoryFilter === 'All' || l.lead_category === categoryFilter
      const statMatch = statusFilter === 'All' || l.status === statusFilter
      return catMatch && statMatch
    })
  }, [leads, categoryFilter, statusFilter])

  // Graph data
  const graphData = useMemo(() => {
    let start, end
    if (rangeValue === 'custom') {
      if (!customStart || !customEnd) return []
      // Parse as Cairo midnight by treating the date string as local Cairo time
      start = new Date(new Date(`${customStart}T00:00:00`).toLocaleString('en-US', { timeZone: CAIRO_TZ }))
      end = new Date(new Date(`${customEnd}T23:59:59`).toLocaleString('en-US', { timeZone: CAIRO_TZ }))
    } else {
      ;[start, end] = getRangeDates(rangeValue)
    }

    const days = eachDay(start, end)
    const countByDay = {}
    days.forEach(d => { countByDay[d] = 0 })

    leads.forEach(lead => {
      const day = toCairoDateStr(lead.created_at)
      if (countByDay[day] !== undefined) countByDay[day]++
    })

    return days.map(d => ({ date: formatDate(d), count: countByDay[d] }))
  }, [leads, rangeValue, customStart, customEnd])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <Link
            to="/leads/new"
            className="bg-[#0c646e] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#1cb1bf]"
          >
            + Submit New Lead
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {loading
            ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
            : cards.map(card => (
              <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className={`text-3xl font-bold mt-1 ${card.color}`}>{card.value}</p>
              </div>
            ))}
        </div>

        {/* ── Line Graph ── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-gray-900">Leads Over Time</h2>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={rangeValue}
                onChange={e => setRangeValue(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1cb1bf]"
              >
                {DATE_RANGES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              {rangeValue === 'custom' && (
                <>
                  <input
                    type="date"
                    value={customStart}
                    onChange={e => setCustomStart(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1cb1bf]"
                  />
                  <span className="text-gray-400 text-sm">to</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={e => setCustomEnd(e.target.value)}
                    min={customStart}
                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1cb1bf]"
                  />
                </>
              )}
            </div>
          </div>

          {graphData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">Select a valid date range</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={graphData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 13 }}
                  formatter={(value) => [value, 'Leads']}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#1cb1bf"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#1cb1bf' }}
                  activeDot={{ r: 5, fill: '#0c646e' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          {/* Category filter tabs */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#0c646e] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat === 'Hot Lead' ? '🔥 Hot' : cat === 'Warm Lead' ? '🌤 Warm' : cat === 'Cold Lead' ? '🧊 Cold' : cat}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1cb1bf] bg-white"
          >
            {STATUSES.map(s => (
              <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
            ))}
          </select>

          {(categoryFilter !== 'All' || statusFilter !== 'All') && (
            <button
              onClick={() => { setCategoryFilter('All'); setStatusFilter('All') }}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Clear filters
            </button>
          )}

          <span className="text-sm text-gray-400 ml-auto">
            {filteredLeads.length} of {leads.length} leads
          </span>
        </div>

        {/* ── Table ── */}
        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 animate-pulse">
            <div className="space-y-3">
              {Array(5).fill(0).map((_, i) => <div key={i} className="h-8 bg-gray-100 rounded" />)}
            </div>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg mb-3">
              {leads.length === 0 ? 'No leads yet. Submit your first lead.' : 'No leads match the current filters.'}
            </p>
            {leads.length === 0 && (
              <Link to="/leads/new" className="bg-[#0c646e] text-white px-5 py-2 rounded-md text-sm hover:bg-[#1cb1bf]">
                Submit New Lead
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Company</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Contact</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Industry</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Score</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Category</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Recommended Action</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Submitted</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{lead.company_name}</td>
                    <td className="px-4 py-3 text-gray-700">{lead.contact_name}</td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{lead.industry}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{lead.lead_score}</div>
                      <div className="w-16 h-1 bg-gray-200 rounded mt-1">
                        <div
                          className={`h-1 rounded ${lead.lead_score >= 70 ? 'bg-red-500' : lead.lead_score >= 40 ? 'bg-amber-400' : 'bg-blue-500'}`}
                          style={{ width: `${lead.lead_score}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${CATEGORY_BADGE[lead.lead_category] ?? 'bg-gray-100 text-gray-700'}`}>
                        {lead.lead_category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell max-w-xs">
                      <span title={lead.recommended_action}>
                        {lead.recommended_action?.length > 60
                          ? lead.recommended_action.slice(0, 60) + '…'
                          : lead.recommended_action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[lead.status] ?? 'bg-gray-100 text-gray-700'}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                      {new Date(lead.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/leads/${lead.id}`}
                        className="text-[#0c646e] hover:underline text-sm font-medium"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
