import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, CheckCircle2, Shield, PackageCheck, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'

const DEMO_ACCOUNTS = [
  { role: 'Student', name: 'Amit Kumar', email: 'student1@clubkit.edu', password: 'Student@123', badge: 'Borrower' },
  { role: 'Club Manager', name: 'Priya Sharma (Dance)', email: 'dance.manager@clubkit.edu', password: 'Manager@123', badge: 'Rhythm Dance' },
  { role: 'Club Manager', name: 'Arjun Mehta (Photo)', email: 'photo.manager@clubkit.edu', password: 'Manager@123', badge: 'Aperture Photo' },
  { role: 'Super Admin', name: 'Admin User', email: 'admin@clubkit.edu', password: 'Admin@123', badge: 'Campus Ops' },
]

export default function Login() {
  const { user, login, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const successBanner = location.state?.message || ''
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [quickLoadingEmail, setQuickLoadingEmail] = useState('')

  const getDashPath = (role) => {
    if (role === 'super_admin') return '/admin'
    if (role === 'club_manager') return '/club-dashboard'
    return '/student-dashboard'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const trimmedEmail = form.email.trim().toLowerCase()
    if (!trimmedEmail || !form.password) {
      setError('Please enter both your email address and password.')
      return
    }
    setLoading(true)
    try {
      const loggedUser = await login(trimmedEmail, form.password)
      showToast(`Signed in as ${loggedUser.name}`, 'success')
      navigate(getDashPath(loggedUser.role), { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = async (account) => {
    setError('')
    setForm({ email: account.email, password: account.password })
    setQuickLoadingEmail(account.email)
    try {
      const loggedUser = await login(account.email, account.password)
      showToast(`Signed in as ${loggedUser.name}`, 'success')
      navigate(getDashPath(loggedUser.role), { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in with this demo account.')
    } finally {
      setQuickLoadingEmail('')
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg py-10 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid lg:grid-cols-12 bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {/* Left operational context panel */}
        <div className="lg:col-span-5 bg-forest text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <span className="inline-block font-mono text-[11px] uppercase tracking-widest text-lime bg-white/10 px-2.5 py-1 rounded">
              Campus Access Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-5 leading-tight tracking-tight">
              Equipment checkout, approval, and condition logs in one workspace.
            </h1>
            <p className="text-white/75 text-sm mt-3 leading-relaxed">
              Sign in with your university email to reserve gear from other societies, approve outgoing loans, or audit institutional inventory.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/15 pt-6">
              {[
                { icon: PackageCheck, title: 'Real-time date conflict checks', desc: 'Prevents double-bookings across overlapping campus events.' },
                { icon: Clock, title: 'Tracked pickup & return audit', desc: 'Every handover logs quantity, timestamp, and return condition.' },
                { icon: Shield, title: 'Role-scoped permissions', desc: 'Dedicated desks for Students, Club Managers, and Campus Admin.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon size={15} className="text-lime" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="text-xs text-white/65 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 text-xs text-white/60 font-mono">
            Student Activity Center · Shared Inventory System
          </div>
        </div>

        {/* Right sign-in panel */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          {user && (
            <div className="mb-6 bg-softGreen border border-primary/25 rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <p className="text-sm font-semibold text-dark">Signed in as {user.name}</p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={getDashPath(user.role)}
                  className="text-xs font-semibold bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-forest transition-colors"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-semibold border border-border bg-white text-dark px-3 py-1.5 rounded-lg hover:bg-surface transition-colors"
                >
                  Switch Account
                </button>
              </div>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-dark tracking-tight">Sign in to ClubKit</h2>
            <p className="text-sm text-muted mt-1">Enter your registered campus email and password.</p>
          </div>

          {successBanner && (
            <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl px-4 py-3 flex items-center gap-2.5">
              <CheckCircle2 size={17} className="flex-shrink-0 text-emerald-600" />
              <span>{successBanner}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 bg-red-50 border border-red-200 text-danger text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                Campus Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="name@clubkit.edu"
                className="w-full bg-bg/50 border border-border rounded-xl px-4 py-2.5 text-sm text-dark placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Enter your password"
                  className="w-full bg-bg/50 border border-border rounded-xl pl-4 pr-11 py-2.5 text-sm text-dark placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark p-1"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-semibold py-3 rounded-xl hover:bg-forest transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-sm text-muted mt-5">
            New to ClubKit?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Create a student or club account
            </Link>
          </p>

          {/* Quick Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-mono font-semibold text-muted uppercase tracking-wider">
                Quick Sign-In (Seeded Accounts)
              </p>
              <span className="text-[11px] text-muted">Click any role to enter immediately</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map(acc => {
                const isBusy = quickLoadingEmail === acc.email
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading || !!quickLoadingEmail}
                    onClick={() => handleQuickLogin(acc)}
                    className="flex items-center justify-between text-left px-3 py-2.5 rounded-xl border border-border bg-bg/60 hover:bg-softGreen hover:border-primary/40 transition-colors disabled:opacity-60"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-bold text-dark truncate">{acc.name}</p>
                      <p className="text-[11px] font-mono text-muted truncate">{acc.email}</p>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-white border border-border text-primary flex-shrink-0">
                      {isBusy ? '...' : acc.badge}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
