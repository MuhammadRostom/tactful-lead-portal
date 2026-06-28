import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import TactfulLogo from '../components/TactfulLogo.jsx'

const T = {
  dark: '#0c646e',
  teal: '#1cb1bf',
  light: '#e8f8f9',
}

export default function Signup() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [verifyPending, setVerifyPending] = useState(false)
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/dashboard', { replace: true })
    })
  }, [navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({ email, password })
    setLoading(false)

    if (error) {
      setError(error.message)
    } else if (data.session) {
      navigate('/dashboard')
    } else {
      setVerifyPending(true)
    }
  }

  const inputProps = (onF, onB) => ({
    className: 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none transition-all',
    onFocus: e => { e.target.style.borderColor = T.teal },
    onBlur:  e => { e.target.style.borderColor = '#d1d5db' },
  })

  if (verifyPending) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0fafb' }}>
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
          <div className="text-4xl mb-4">📧</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h1>
          <p className="text-gray-500 text-sm mb-6">
            We sent a verification link to <strong>{email}</strong>. Click the link to confirm your account, then come back and log in.
          </p>
          <Link to="/login" style={{ color: T.dark }} className="font-medium hover:underline text-sm">
            Go to login →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0fafb' }}>
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md overflow-hidden">

        {/* Teal header with logo */}
        <div className="flex flex-col items-center px-8 py-8" style={{ backgroundColor: T.dark }}>
          <TactfulLogo className="h-9 w-auto" style={{ filter: 'brightness(0) invert(1)' }} />
          <p className="text-sm mt-3 font-medium" style={{ color: T.light, opacity: 0.85 }}>
            Lead Qualification Portal
          </p>
        </div>

        {/* Form */}
        <div className="px-8 py-8">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Create your account</h1>
          <p className="text-sm text-gray-500 mb-6">Join the team and start managing leads</p>

          {error && (
            <div className="mb-4 p-3 rounded-md text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required {...inputProps()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} {...inputProps()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required {...inputProps()} />
            </div>
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              style={{ backgroundColor: hovering ? T.teal : T.dark, transition: 'background-color 0.2s' }}
              className="w-full text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50 mt-2"
            >
              {loading ? 'Creating account…' : 'Sign Up'}
            </button>
          </form>

          <p className="mt-5 text-sm text-gray-500 text-center">
            Already have an account?{' '}
            <Link to="/login" style={{ color: T.dark }} className="font-medium hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
