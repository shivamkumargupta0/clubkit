import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Package, MapPin, Info, Calendar, ArrowLeft, AlertCircle, CheckCircle2, Mail, Clock } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'

const getLocalToday = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function EquipmentDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [equipment, setEquipment] = useState(null)
  const [upcomingBookings, setUpcomingBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    startDate: '',
    returnDate: '',
    quantity: 1,
    eventName: '',
    purpose: '',
    notes: ''
  })
  const [formErrors, setFormErrors] = useState({})

  const loadDetail = () => {
    setLoading(true)
    api.get(`/equipment/${id}`)
      .then(res => {
        setEquipment(res.data.equipment || res.data)
        setUpcomingBookings(res.data.upcomingBookings || [])
      })
      .catch(() => navigate('/equipment'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadDetail()
  }, [id])

  const todayStr = getLocalToday()

  const validate = () => {
    const errs = {}
    if (!form.startDate) errs.startDate = 'Start date is required'
    else if (form.startDate < todayStr) errs.startDate = 'Start date must be today or later'
    if (!form.returnDate) errs.returnDate = 'Return date is required'
    else if (form.startDate && form.returnDate <= form.startDate) errs.returnDate = 'Return date must be after start date'
    if (!form.eventName.trim()) errs.eventName = 'Event name is required'
    if (!form.purpose.trim()) errs.purpose = 'Purpose is required'
    if (form.quantity < 1) errs.quantity = 'Quantity must be at least 1'
    if (equipment && form.quantity > equipment.quantity) {
      errs.quantity = `Max total units: ${equipment.quantity}`
    }
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs)
      return
    }
    setFormErrors({})
    setSubmitting(true)
    try {
      await api.post('/bookings', {
        equipmentId: id,
        quantity: Number(form.quantity),
        startDate: form.startDate,
        returnDate: form.returnDate,
        eventName: form.eventName.trim(),
        purpose: form.purpose.trim(),
        notes: form.notes.trim()
      })
      setSuccess(true)
      showToast('Booking request submitted to the club manager!', 'success')
      setForm({ startDate: '', returnDate: '', quantity: 1, eventName: '', purpose: '', notes: '' })
      loadDetail()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit booking request')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading equipment specifications..." />

  if (!equipment) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-dark">Equipment not found</h2>
        <Link to="/equipment" className="text-primary underline mt-2 inline-block">Browse all equipment</Link>
      </div>
    )
  }

  const getDashboardLink = () => {
    if (user?.role === 'super_admin') return '/admin'
    if (user?.role === 'club_manager') return '/club-dashboard'
    return '/student-dashboard'
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/equipment" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-dark mb-6">
        <ArrowLeft size={15} /> Back to Equipment Catalog
      </Link>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left: Spec Sheet */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl overflow-hidden bg-surface border border-border h-80 sm:h-96 flex items-center justify-center">
            {equipment.images?.length > 0 ? (
              <img src={equipment.images[0]} alt={equipment.name} className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2.5 text-muted">
                <Package size={48} strokeWidth={1.5} />
                <span className="text-xs font-mono uppercase tracking-wider">No image uploaded</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="text-xs font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-white border border-border text-dark">
                {equipment.category?.replace(/_/g, ' ')}
              </span>
              <StatusBadge status={equipment.availabilityStatus} />
            </div>

            <h1 className="text-3xl font-extrabold text-dark tracking-tight mb-2">{equipment.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
              <span>
                Custodian: <strong className="text-dark">{equipment.ownerClub?.name || 'Campus Club'}</strong>
              </span>
              {equipment.ownerClub?.contactEmail && (
                <span className="inline-flex items-center gap-1 text-xs font-mono">
                  <Mail size={13} className="text-primary" /> {equipment.ownerClub.contactEmail}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border border-border rounded-xl p-4">
              <p className="text-[11px] font-mono uppercase text-muted mb-1">Condition</p>
              <p className="font-bold text-dark capitalize">{equipment.condition?.replace(/_/g, ' ')}</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4">
              <p className="text-[11px] font-mono uppercase text-muted mb-1">Available Now</p>
              <p className="font-bold text-dark tabular-nums">{equipment.availableQuantity} / {equipment.quantity}</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4">
              <p className="text-[11px] font-mono uppercase text-muted mb-1">Pickup Room</p>
              <p className="font-bold text-dark text-sm truncate" title={equipment.location}>{equipment.location}</p>
            </div>
          </div>

          {equipment.description && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-sm font-bold text-dark mb-2">Technical Details</h3>
              <p className="text-sm text-muted leading-relaxed">{equipment.description}</p>
            </div>
          )}

          {equipment.borrowingInstructions && (
            <div className="bg-softGreen border border-primary/25 rounded-xl p-4 flex items-start gap-3">
              <Info size={17} className="text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-dark text-sm mb-1">Pickup &amp; Handling Instructions</p>
                <p className="text-sm text-dark/80 leading-relaxed">{equipment.borrowingInstructions}</p>
              </div>
            </div>
          )}

          {upcomingBookings.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock size={16} className="text-primary" />
                <h3 className="text-sm font-bold text-dark">Reserved Windows</h3>
              </div>
              <div className="space-y-2">
                {upcomingBookings.map(b => (
                  <div key={b._id} className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-bg border border-border/60">
                    <span className="font-medium text-dark">
                      {new Date(b.startDate).toLocaleDateString()} – {new Date(b.returnDate).toLocaleDateString()}
                    </span>
                    <span className="font-mono text-muted">
                      {b.quantity} unit(s) · <span className="capitalize">{b.status.replace(/_/g, ' ')}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Booking Form */}
        <div className="lg:col-span-5">
          <div className="bg-card border border-border rounded-2xl p-6 sticky top-24">
            <h2 className="text-xl font-extrabold text-dark mb-1">Request Reservation</h2>
            <p className="text-sm text-muted mb-5">Submit your event dates for club approval.</p>

            {success ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={24} className="text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-bold text-dark text-lg">Request Submitted</h3>
                  <p className="text-sm text-muted mt-1">
                    {equipment.ownerClub?.name || 'The owning club'} has been notified and will review your dates.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <Link
                    to={getDashboardLink()}
                    className="flex-1 bg-primary text-white text-sm font-semibold py-2.5 rounded-xl hover:bg-forest transition-colors"
                  >
                    View My Requests
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    className="flex-1 border border-border text-dark text-sm font-semibold py-2.5 rounded-xl hover:bg-surface transition-colors"
                  >
                    Book Another Date
                  </button>
                </div>
              </div>
            ) : !user ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center mx-auto">
                  <AlertCircle size={24} className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-dark text-sm">Sign in required to reserve gear</p>
                  <p className="text-xs text-muted mt-1">Use your campus account to submit a booking request.</p>
                </div>
                <Link
                  to="/login"
                  className="inline-block w-full bg-primary text-white font-semibold py-2.5 rounded-xl hover:bg-forest transition-colors"
                >
                  Sign In to Continue
                </Link>
              </div>
            ) : equipment.availabilityStatus !== 'available' ? (
              <div className="text-center py-8">
                <AlertCircle size={30} className="text-warn mx-auto mb-3" />
                <p className="font-bold text-dark mb-1">Currently Unavailable</p>
                <p className="text-sm text-muted">
                  This item is currently marked as <span className="font-medium">{equipment.availabilityStatus?.replace(/_/g, ' ')}</span>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {error && (
                  <div role="alert" className="bg-red-50 border border-red-200 text-danger text-sm rounded-xl px-4 py-3">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-dark mb-1">Pickup Date *</label>
                    <input
                      type="date"
                      min={todayStr}
                      value={form.startDate}
                      onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                      className={`w-full bg-bg/50 border rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                        formErrors.startDate ? 'border-danger' : 'border-border'
                      }`}
                    />
                    {formErrors.startDate && <p className="text-danger text-xs mt-1">{formErrors.startDate}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-dark mb-1">Return Date *</label>
                    <input
                      type="date"
                      min={form.startDate || todayStr}
                      value={form.returnDate}
                      onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))}
                      className={`w-full bg-bg/50 border rounded-xl px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                        formErrors.returnDate ? 'border-danger' : 'border-border'
                      }`}
                    />
                    {formErrors.returnDate && <p className="text-danger text-xs mt-1">{formErrors.returnDate}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-dark mb-1">
                    Quantity * <span className="text-muted font-normal">(Total in pool: {equipment.quantity})</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={equipment.quantity}
                    value={form.quantity}
                    onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value, 10) || 1 }))}
                    className={`w-full bg-bg/50 border rounded-xl px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                      formErrors.quantity ? 'border-danger' : 'border-border'
                    }`}
                  />
                  {formErrors.quantity && <p className="text-danger text-xs mt-1">{formErrors.quantity}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-dark mb-1">Event Name *</label>
                  <input
                    type="text"
                    value={form.eventName}
                    onChange={e => setForm(f => ({ ...f, eventName: e.target.value }))}
                    placeholder="e.g., Freshers Orientation Night"
                    className={`w-full bg-bg/50 border rounded-xl px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 ${
                      formErrors.eventName ? 'border-danger' : 'border-border'
                    }`}
                  />
                  {formErrors.eventName && <p className="text-danger text-xs mt-1">{formErrors.eventName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-dark mb-1">Usage Purpose *</label>
                  <textarea
                    rows={3}
                    value={form.purpose}
                    onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))}
                    placeholder="Describe where and how the gear will be used..."
                    className={`w-full bg-bg/50 border rounded-xl px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none ${
                      formErrors.purpose ? 'border-danger' : 'border-border'
                    }`}
                  />
                  {formErrors.purpose && <p className="text-danger text-xs mt-1">{formErrors.purpose}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-dark mb-1">Notes for Club Manager</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Pickup time preference or setup notes..."
                    className="w-full bg-bg/50 border border-border rounded-xl px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary text-white font-semibold py-3 rounded-xl hover:bg-forest transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <Calendar size={16} /> Submit Booking Request
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
