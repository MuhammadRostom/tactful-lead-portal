import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import TactfulLogo from './TactfulLogo.jsx'

const T = { dark: '#0c646e', teal: '#1cb1bf' }

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setEmail(session?.user?.email ?? '')
    })
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  function NavLink({ to, children }) {
    const active = location.pathname === to
    return (
      <Link
        to={to}
        onClick={() => setMenuOpen(false)}
        className="text-sm font-medium pb-0.5 transition-colors"
        style={{
          color: active ? T.dark : '#6b7280',
          borderBottom: active ? `2px solid ${T.teal}` : '2px solid transparent',
        }}
      >
        {children}
      </Link>
    )
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center">
          <TactfulLogo className="h-7 w-auto" />
        </Link>

        {/* Center nav (desktop) */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/leads/new">New Lead</NavLink>
        </div>

        {/* Right: email + logout (desktop) */}
        <div className="hidden md:flex items-center gap-4">
          <span className="text-sm text-gray-400 truncate max-w-xs">{email}</span>
          <button
            onClick={handleSignOut}
            className="text-sm font-medium transition-colors"
            style={{ color: '#6b7280' }}
            onMouseEnter={e => e.target.style.color = T.dark}
            onMouseLeave={e => e.target.style.color = '#6b7280'}
          >
            Log out
          </button>
        </div>

        {/* Hamburger (mobile) */}
        <button
          className="md:hidden text-gray-500"
          onClick={() => setMenuOpen(prev => !prev)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden mt-2 pb-3 border-t border-gray-100 pt-3 space-y-2 px-4">
          <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block text-sm text-gray-700 py-2">Dashboard</Link>
          <Link to="/leads/new" onClick={() => setMenuOpen(false)} className="block text-sm text-gray-700 py-2">New Lead</Link>
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-2">{email}</p>
            <button onClick={handleSignOut} className="text-sm text-red-500 font-medium">Log out</button>
          </div>
        </div>
      )}
    </nav>
  )
}
