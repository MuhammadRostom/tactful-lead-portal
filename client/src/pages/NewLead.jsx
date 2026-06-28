import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase } from '../lib/supabaseClient.js'
import Navbar from '../components/Navbar.jsx'

const SALES_AGENTS = [
  'Ahmed Hassan',
  'Sara Mostafa',
  'Omar Fawzy',
  'Nour El-Din',
  'Layla Hassan',
  'Mohamed Ali',
  'Rania Khalil',
]

const FIELDS = [
  { name: 'company_name', label: 'Company Name', type: 'text', col: 1 },
  { name: 'contact_name', label: 'Contact Name', type: 'text', col: 1 },
  { name: 'email', label: 'Email', type: 'email', col: 1 },
  { name: 'phone', label: 'Phone Number', type: 'tel', col: 1 },
  {
    name: 'owner', label: 'Owner (Sales Agent)', type: 'select', col: 1,
    options: SALES_AGENTS,
  },
  {
    name: 'company_size', label: 'Company Size', type: 'select', col: 1,
    options: ['1-10', '11-50', '51-200', '201-500', '500+'],
  },
  {
    name: 'industry', label: 'Industry', type: 'select', col: 1,
    options: ['Retail', 'E-commerce', 'Finance', 'Hospitality', 'Telecom', 'Other'],
  },
  { name: 'country', label: 'Country', type: 'text', col: 1 },
  {
    name: 'interested_module', label: 'Interested Module', type: 'select', col: 1,
    options: ['Unified Inbox', 'AI Chatbot', 'Automation Studio', 'Analytics', 'Full Platform'],
  },
  {
    name: 'expected_budget', label: 'Expected Budget', type: 'select', col: 1,
    options: ['<$500/mo', '$500-2000/mo', '$2000-5000/mo', '$5000+/mo'],
  },
  {
    name: 'urgency_level', label: 'Urgency Level', type: 'select', col: 1,
    options: ['Immediate', 'Within 1 Month', 'Within 3 Months', 'Just Exploring'],
  },
  { name: 'pain_point', label: 'Current Pain Point', type: 'textarea', col: 2 },
]

const inputClass = 'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1cb1bf]'

export default function NewLead() {
  const navigate = useNavigate()
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const painPoint = form.pain_point ?? ''

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')

    if (painPoint.length < 20) {
      setApiError('Pain point must be at least 20 characters.')
      return
    }

    setLoading(true)
    const { data: { session } } = await supabase.auth.getSession()

    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(form),
    })

    setLoading(false)

    if (!res.ok) {
      const err = await res.json()
      setApiError(err.error || 'Failed to submit lead.')
      return
    }

    toast.success('Lead submitted and scored successfully!')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Submit New Lead</h1>

        {apiError && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FIELDS.filter(f => f.col === 1).map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                {field.type === 'select' ? (
                  <select
                    name={field.name}
                    value={form[field.name] ?? ''}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select…</option>
                    {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name] ?? ''}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                )}
              </div>
            ))}

            {/* Pain point spans full width */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Pain Point
                <span className={`ml-2 text-xs font-normal ${painPoint.length < 20 ? 'text-red-500' : 'text-green-600'}`}>
                  {painPoint.length}/20 min
                </span>
              </label>
              <textarea
                name="pain_point"
                value={painPoint}
                onChange={handleChange}
                required
                rows={4}
                className={inputClass}
                placeholder="Describe the prospect's main pain point (min 20 characters)…"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#0c646e] text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-[#1cb1bf] disabled:opacity-50"
            >
              {loading ? 'Scoring lead…' : 'Submit Lead'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 px-4 py-2 rounded-md text-sm hover:bg-gray-100"
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
