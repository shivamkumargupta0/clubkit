import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, User, Building2, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'

const CLUB_CATEGORIES = [
  { value: 'cultural', label: 'Cultural & Performing Arts' },
  { value: 'technical', label: 'Technical & Robotics' },
  { value: 'sports', label: 'Sports & Athletics' },
  { value: 'literary', label: 'Literary & Debate' },
  { value: 'social', label: 'Social Impact & Volunteering' },
  { value: 'other', label: 'Other Society' },
]

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const { showToast } = useToast()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: 'ClubKit University',
    role: 'student',
    clubName: '',
    clubCategory: 'cultural',
    clubDescription: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const updateField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!form.email.trim()) errs.email = 'Email address is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address'
    if (!form.password) errs.password = 'Password is required'
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match'
    if (!form.college.trim()) errs.college = 'College or university name is required'
    if (form.role === 'club_manager' && !form.clubName.trim()) errs.clubName = 'Club name is required'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setApiError('')
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setLoading(true)
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        college: form.college.trim(),
        role: form.role
      }
      if (form.role === 'club_manager') {
        payload.clubName = form.clubName.trim()
        payload.clubCategory = form.clubCategory
        payload.clubDescription = form.clubDescription.trim()
      }
      const data = await register(payload)
      showToast('Account created! Welcome to ClubKit.', 'success')
      if (data.user?.role === 'club_manager') {
        navigate('/club-dashboard', { replace: true })
      } else {
        navigate('/student-dashboard', { replace: true })
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please check your details.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg py-10 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid lg:grid-cols-12 bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {/* Left info rail */}
        <div className="lg:col-span-5 bg-dark text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <span className="inline-block font-mono text-[11px] uppercase tracking-widest text-lime bg-white/10 px-2.5 py-1 rounded">
              New Member Registration
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-5 leading-tight tracking-tight">
              Register as a student organizer or club inventory lead.
            </h1>
            <p className="text-white/70 text-sm mt-3 leading-relaxed">
              Students can immediately browse campus equipment and request dates. Club managers receive an inventory workspace linked to their society.
            </p>

            <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-lime flex-shrink-0 mt-0.5" />
                <span>Reserve speakers, cameras, lighting, and tech kits across societies</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-lime flex-shrink-0 mt-0.5" />
                <span>Receive instant approval notifications and pickup instructions</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-lime flex-shrink-0 mt-0.5" />
                <span>Club managers can publish gear and track returns &amp; maintenance</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 text-xs text-white/55">
            Already registered?{' '}
            <Link to="/login" className="text-lime font-semibold hover:underline">
              Sign in here
            </Link>
          </div>
        </div>

        {/* Right form */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-dark tracking-tight">Create your account</h2>
            <p className="text-sm text-muted mt-1">Select your campus role and complete your profile.</p>
          </div>

          {apiError && (
            <div role="alert" className="mb-5 bg-red-50 border border-red-200 text-danger text-sm rounded-xl px-4 py-3">
              {apiError}
            </div>
          )}

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => updateField('role', 'student')}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                form.role === 'student'
                  ? 'border-primary bg-softGreen text-dark'
                  : 'border-border bg-bg/40 text-muted hover:text-dark'
              }`}
            >
              <User size={18} className={form.role === 'student' ? 'text-primary' : 'text-muted'} />
              <div>
                <p className="text-sm font-bold leading-tight">Student</p>
                <p className="text-[11px] text-muted">Borrow gear for events</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateField('role', 'club_manager')}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                form.role === 'club_manager'
                  ? 'border-primary bg-softGreen text-dark'
                  : 'border-border bg-bg/40 text-muted hover:text-dark'
              }`}
            >
              <Building2 size={18} className={form.role === 'club_manager' ? 'text-primary' : 'text-muted'} />
              <div>
                <p className="text-sm font-bold leading-tight">Club Manager</p>
                <p className="text-[11px] text-muted">List &amp; lend club assets</p>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={form.name}
                  onChange={e => updateField('name', e.target.value)}
                  placeholder="e.g. Ananya Deshmukh"
                  className={`w-full bg-bg/50 border rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                    errors.name ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.name && <p className="text-danger text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="reg-college" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                  College / University *
                </label>
                <input
                  id="reg-college"
                  type="text"
                  value={form.college}
                  onChange={e => updateField('college', e.target.value)}
                  placeholder="e.g. ClubKit University"
                  className={`w-full bg-bg/50 border rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                    errors.college ? 'border-danger' : 'border-border focus:border-primary'
                  }`}
                />
                {errors.college && <p className="text-danger text-xs mt-1">{errors.college}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                Campus Email *
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={e => updateField('email', e.target.value)}
                placeholder="you@clubkit.edu"
                className={`w-full bg-bg/50 border rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                  errors.email ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              />
              {errors.email && <p className="text-danger text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => updateField('password', e.target.value)}
                    placeholder="Min. 6 characters"
                    className={`w-full bg-bg/50 border rounded-xl pl-3.5 pr-10 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                      errors.password ? 'border-danger' : 'border-border focus:border-primary'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-danger text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-dark uppercase tracking-wide mb-1.5">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={e => updateField('confirmPassword', e.target.value)}
                    placeholder="Repeat password"
                    className={`w-full bg-bg/50 border rounded-xl pl-3.5 pr-10 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                      errors.confirmPassword ? 'border-danger' : 'border-border focus:border-primary'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-dark"
                  >
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-danger text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            {form.role === 'club_manager' && (
              <div className="p-4 rounded-xl bg-bg border border-border space-y-3">
                <p className="text-xs font-mono font-semibold text-primary uppercase tracking-wider">Club Profile Setup</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-club-name" className="block text-xs font-semibold text-dark mb-1">
                      Society / Club Name *
                    </label>
                    <input
                      id="reg-club-name"
                      type="text"
                      value={form.clubName}
                      onChange={e => updateField('clubName', e.target.value)}
                      placeholder="e.g. Campus Film Society"
                      className={`w-full bg-white border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                        errors.clubName ? 'border-danger' : 'border-border'
                      }`}
                    />
                    {errors.clubName && <p className="text-danger text-xs mt-1">{errors.clubName}</p>}
                  </div>

                  <div>
                    <label htmlFor="reg-club-cat" className="block text-xs font-semibold text-dark mb-1">
                      Category
                    </label>
                    <select
                      id="reg-club-cat"
                      value={form.clubCategory}
                      onChange={e => updateField('clubCategory', e.target.value)}
                      className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
                    >
                      {CLUB_CATEGORIES.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-club-desc" className="block text-xs font-semibold text-dark mb-1">
                    Brief Description (optional)
                  </label>
                  <input
                    id="reg-club-desc"
                    type="text"
                    value={form.clubDescription}
                    onChange={e => updateField('clubDescription', e.target.value)}
                    placeholder="What events or gear does your society manage?"
                    className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-semibold py-3 rounded-xl hover:bg-forest transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-sm text-muted mt-5 lg:hidden">
            Already registered?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
