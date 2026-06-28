import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase } from '../lib/supabaseClient.js'
import Navbar from '../components/Navbar.jsx'

// ── Constants ─────────────────────────────────────────────────────────────────

const SALES_AGENTS = [
  'Ahmed Hassan', 'Sara Mostafa', 'Omar Fawzy',
  'Nour El-Din', 'Layla Hassan', 'Mohamed Ali', 'Rania Khalil',
]

const STATUS_OPTIONS = ['New', 'Contacted', 'Demo Scheduled', 'Not Qualified', 'Won', 'Lost']

const ACTIVITY_TYPES = ['Phone Call', 'WhatsApp', 'Email']

const STATUS_BADGE = {
  'New': 'bg-gray-200 text-gray-700',
  'Contacted': 'bg-blue-100 text-blue-700',
  'Demo Scheduled': 'bg-purple-100 text-purple-700',
  'Not Qualified': 'bg-red-100 text-red-700',
  'Won': 'bg-emerald-100 text-emerald-700',
  'Lost': 'bg-slate-200 text-slate-600',
}

const CATEGORY_BADGE = {
  'Hot Lead': 'bg-red-600 text-white',
  'Warm Lead': 'bg-amber-400 text-gray-900',
  'Cold Lead': 'bg-blue-600 text-white',
}

const ACTIVITY_ICON = {
  'Phone Call': '📞',
  'WhatsApp': '💬',
  'Email': '✉️',
}

function scoreColor(score) {
  if (score >= 70) return 'bg-red-500'
  if (score >= 40) return 'bg-amber-400'
  return 'bg-blue-500'
}

function scoreTextColor(score) {
  if (score >= 70) return 'text-red-600'
  if (score >= 40) return 'text-amber-500'
  return 'text-blue-600'
}

const inputClass = 'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1cb1bf] bg-white'
const labelClass = 'block text-xs font-medium text-gray-500 mb-1'

// ── Main Component ────────────────────────────────────────────────────────────

export default function LeadDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [lead, setLead] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  // Activities
  const [activities, setActivities] = useState([])
  const [actLoading, setActLoading] = useState(true)
  const [actForm, setActForm] = useState({
    type: 'Phone Call',
    notes: '',
    scheduleNext: false,
    next_activity_type: 'Phone Call',
    next_activity_date: '',
    next_activity_notes: '',
  })
  const [actSubmitting, setActSubmitting] = useState(false)
  const notesRef = useRef(null)

  useEffect(() => { fetchLead(); fetchActivities() }, [id])

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession()
    return session.access_token
  }

  async function fetchLead() {
    const token = await getToken()
    const res = await fetch(`/api/leads/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) { toast.error('Lead not found.'); navigate('/dashboard'); return }
    const data = await res.json()
    setLead(data)
    setForm(data)
    setLoading(false)
  }

  async function fetchActivities() {
    const token = await getToken()
    const res = await fetch(`/api/leads/${id}/activities`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) setActivities(await res.json())
    setActLoading(false)
  }

  // ── Save lead edits ──────────────────────────────────────────────────────────

  async function handleSave() {
    setSaving(true)
    const token = await getToken()
    const res = await fetch(`/api/leads/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (!res.ok) { toast.error('Failed to save changes.'); return }
    const updated = await res.json()
    setLead(updated)
    setForm(updated)
    toast.success('Lead updated successfully')
  }

  // ── Save status ──────────────────────────────────────────────────────────────

  async function handleStatusUpdate(status) {
    const token = await getToken()
    const res = await fetch(`/api/leads/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) { toast.error('Failed to update status.'); return }
    const updated = await res.json()
    setLead(updated)
    setForm(prev => ({ ...prev, status: updated.status }))
    toast.success('Status updated')
  }

  // ── Add activity ─────────────────────────────────────────────────────────────

  async function handleAddActivity(e) {
    e.preventDefault()
    if (!actForm.notes.trim()) { toast.error('Please enter activity notes.'); return }
    setActSubmitting(true)
    const token = await getToken()

    const body = {
      type: actForm.type,
      notes: actForm.notes,
      ...(actForm.scheduleNext && {
        next_activity_type: actForm.next_activity_type,
        next_activity_date: actForm.next_activity_date || null,
        next_activity_notes: actForm.next_activity_notes,
      }),
    }

    const res = await fetch(`/api/leads/${id}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })

    setActSubmitting(false)
    if (!res.ok) { toast.error('Failed to log activity.'); return }
    const newAct = await res.json()
    setActivities(prev => [newAct, ...prev])
    setActForm({ type: 'Phone Call', notes: '', scheduleNext: false, next_activity_type: 'Phone Call', next_activity_date: '', next_activity_notes: '' })
    toast.success('Activity logged')
    notesRef.current?.focus()
  }

  function handleFormChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // ── Loading ──────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-[#0c646e] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  const hasChanges = JSON.stringify(form) !== JSON.stringify(lead)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">

        {/* Back link + title */}
        <div className="flex items-center gap-3 mb-4">
          <Link to="/dashboard" className="text-sm text-[#0c646e] hover:underline">← Dashboard</Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm text-gray-600 font-medium">{lead.company_name}</span>
        </div>

        {/* ── TOP: Status Section ── */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5 flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Lead Status</p>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_BADGE[lead.status] ?? 'bg-gray-100 text-gray-700'}`}>
              {lead.status}
            </span>
          </div>
          <div className="flex items-center gap-2 ml-2">
            {STATUS_OPTIONS.map(s => (
              <button
                key={s}
                onClick={() => handleStatusUpdate(s)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  lead.status === s
                    ? 'bg-[#0c646e] text-white border-[#0c646e]'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-[#a8dde1] hover:text-[#0c646e]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* AI Score summary */}
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-gray-500">AI Score</p>
              <p className={`text-2xl font-bold ${scoreTextColor(lead.lead_score)}`}>
                {lead.lead_score}<span className="text-sm text-gray-400 font-normal">/100</span>
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${CATEGORY_BADGE[lead.lead_category] ?? 'bg-gray-100 text-gray-700'}`}>
              {lead.lead_category}
            </span>
          </div>
        </div>

        {/* ── BODY: Two columns ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* ── LEFT: Editable Lead Details ── */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Lead Details</h2>
              {hasChanges && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-[#0c646e] text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-[#1cb1bf] disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Company Name" name="company_name" value={form.company_name} onChange={handleFormChange} />
              <Field label="Contact Name" name="contact_name" value={form.contact_name} onChange={handleFormChange} />
              <Field label="Email" name="email" type="email" value={form.email} onChange={handleFormChange} />
              <Field label="Phone Number" name="phone" type="tel" value={form.phone ?? ''} onChange={handleFormChange} />
              <SelectField
                label="Owner (Sales Agent)"
                name="owner"
                value={form.owner ?? ''}
                onChange={handleFormChange}
                options={SALES_AGENTS}
              />
              <Field label="Country" name="country" value={form.country} onChange={handleFormChange} />
              <SelectField
                label="Company Size"
                name="company_size"
                value={form.company_size}
                onChange={handleFormChange}
                options={['1-10', '11-50', '51-200', '201-500', '500+']}
              />
              <SelectField
                label="Industry"
                name="industry"
                value={form.industry}
                onChange={handleFormChange}
                options={['Retail', 'E-commerce', 'Finance', 'Hospitality', 'Telecom', 'Other']}
              />
              <SelectField
                label="Interested Module"
                name="interested_module"
                value={form.interested_module}
                onChange={handleFormChange}
                options={['Unified Inbox', 'AI Chatbot', 'Automation Studio', 'Analytics', 'Full Platform']}
              />
              <SelectField
                label="Expected Budget"
                name="expected_budget"
                value={form.expected_budget}
                onChange={handleFormChange}
                options={['<$500/mo', '$500-2000/mo', '$2000-5000/mo', '$5000+/mo']}
              />
              <SelectField
                label="Urgency Level"
                name="urgency_level"
                value={form.urgency_level}
                onChange={handleFormChange}
                options={['Immediate', 'Within 1 Month', 'Within 3 Months', 'Just Exploring']}
              />
              <div className="sm:col-span-2">
                <label className={labelClass}>Pain Point</label>
                <textarea
                  name="pain_point"
                  value={form.pain_point}
                  onChange={handleFormChange}
                  rows={3}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Recommended action */}
            <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-r-md">
              <p className="text-xs font-medium text-gray-600 mb-0.5">Recommended Action</p>
              <p className="text-sm text-gray-900">{lead.recommended_action}</p>
            </div>

            {/* Score bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Lead Score</span>
                <span>{lead.lead_score}/100</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full">
                <div
                  className={`h-2 rounded-full ${scoreColor(lead.lead_score)}`}
                  style={{ width: `${lead.lead_score}%` }}
                />
              </div>
            </div>
          </div>

          {/* ── CENTER/RIGHT: Activities ── */}
          <div className="flex flex-col gap-5">

            {/* Add Activity Form */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Log Activity</h2>
              <form onSubmit={handleAddActivity} className="space-y-3">
                {/* Activity type tabs */}
                <div>
                  <label className={labelClass}>Activity Type</label>
                  <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                    {ACTIVITY_TYPES.map(t => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setActForm(prev => ({ ...prev, type: t }))}
                        className={`flex-1 py-2 text-xs font-medium transition-colors ${
                          actForm.type === t
                            ? 'bg-[#0c646e] text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {ACTIVITY_ICON[t]} {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className={labelClass}>Notes</label>
                  <textarea
                    ref={notesRef}
                    value={actForm.notes}
                    onChange={e => setActForm(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    placeholder={`What happened in the ${actForm.type.toLowerCase()}?`}
                    className={inputClass}
                    required
                  />
                </div>

                {/* Schedule next activity toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={actForm.scheduleNext}
                    onChange={e => setActForm(prev => ({ ...prev, scheduleNext: e.target.checked }))}
                    className="rounded border-gray-300 text-[#0c646e] focus:ring-[#1cb1bf]"
                  />
                  <span className="text-sm text-gray-700">Schedule next activity</span>
                </label>

                {actForm.scheduleNext && (
                  <div className="pl-4 border-l-2 border-[#e8f8f9] space-y-3">
                    <div>
                      <label className={labelClass}>Next Activity Type</label>
                      <select
                        value={actForm.next_activity_type}
                        onChange={e => setActForm(prev => ({ ...prev, next_activity_type: e.target.value }))}
                        className={inputClass}
                      >
                        {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Scheduled Date & Time</label>
                      <input
                        type="datetime-local"
                        value={actForm.next_activity_date}
                        onChange={e => setActForm(prev => ({ ...prev, next_activity_date: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Notes for Next Activity</label>
                      <input
                        type="text"
                        value={actForm.next_activity_notes}
                        onChange={e => setActForm(prev => ({ ...prev, next_activity_notes: e.target.value }))}
                        placeholder="E.g. Follow up on pricing proposal"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={actSubmitting}
                  className="w-full bg-[#0c646e] text-white py-2 rounded-md text-sm font-medium hover:bg-[#1cb1bf] disabled:opacity-50"
                >
                  {actSubmitting ? 'Logging…' : 'Log Activity'}
                </button>
              </form>
            </div>

            {/* Activity Timeline */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Activity History
                {activities.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-gray-400">({activities.length})</span>
                )}
              </h2>

              {actLoading ? (
                <div className="space-y-3">
                  {Array(3).fill(0).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-50 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : activities.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">No activities logged yet.</p>
              ) : (
                <div className="space-y-3">
                  {activities.map(act => (
                    <div key={act.id} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-800">
                          {ACTIVITY_ICON[act.type]} {act.type}
                        </span>
                        <span className="text-xs text-gray-400 shrink-0">
                          {new Date(act.created_at).toLocaleString('en-GB', {
                            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                            timeZone: 'Africa/Cairo',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{act.notes}</p>
                      {act.next_activity_type && (
                        <div className="mt-2 pt-2 border-t border-dashed border-gray-200">
                          <p className="text-xs text-[#0c646e] font-medium">
                            📅 Next: {act.next_activity_type}
                            {act.next_activity_date && (
                              <span className="text-gray-500 font-normal ml-1">
                                — {new Date(act.next_activity_date).toLocaleString('en-GB', {
                                  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                                  timeZone: 'Africa/Cairo',
                                })}
                              </span>
                            )}
                          </p>
                          {act.next_activity_notes && (
                            <p className="text-xs text-gray-500 mt-0.5">{act.next_activity_notes}</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

// ── Small field components ────────────────────────────────────────────────────

function Field({ label, name, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input type={type} name={name} value={value ?? ''} onChange={onChange} className={inputClass} />
    </div>
  )
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <select name={name} value={value ?? ''} onChange={onChange} className={inputClass}>
        <option value="">Select…</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}
