import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard, Package, Plus, Inbox, ArrowRightLeft,
  Wrench, BarChart2, Building2, LogOut, Menu, X, Check, AlertTriangle, ExternalLink
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import BrandLogo from '../components/BrandLogo'

function Sidebar({ active, setActive, collapsed, setCollapsed, club, pendingCount }) {
  const { logout, user } = useAuth()
  const items = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'equipment', label: 'My Equipment', icon: Package },
    { key: 'add', label: 'Add Equipment', icon: Plus },
    { key: 'requests', label: 'Booking Requests', icon: Inbox, badge: pendingCount },
    { key: 'handover', label: 'Checkouts & Returns', icon: ArrowRightLeft },
    { key: 'maintenance', label: 'Maintenance', icon: Wrench },
    { key: 'analytics', label: 'Analytics', icon: BarChart2 },
    { key: 'profile', label: 'Club Profile', icon: Building2 },
  ]

  return (
    <aside className={`bg-forest text-white flex flex-col transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 min-h-screen border-r border-white/10`}>
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/10">
        {!collapsed && (
          <Link to="/" className="focus:outline-none">
            <BrandLogo dark size="sm" />
          </Link>
        )}
        <button type="button" onClick={() => setCollapsed(c => !c)} className="p-1.5 rounded-lg hover:bg-white/10 ml-auto">
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      {!collapsed && club && (
        <div className="px-4 py-3 bg-black/15 border-b border-white/10">
          <p className="text-[10px] font-mono uppercase tracking-wider text-lime/80">Managing Society</p>
          <p className="text-xs font-bold text-white truncate mt-0.5">{club.name}</p>
        </div>
      )}

      <nav className="flex-1 py-4 space-y-1 px-2.5">
        {items.map(({ key, label, icon: Icon, badge }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              active === key ? 'bg-white/20 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
            {badge > 0 && (
              <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-lime text-dark text-[11px] font-mono font-bold flex items-center justify-center">
                {badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-lime text-dark flex items-center justify-center text-xs font-extrabold flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-semibold truncate">{user?.name}</p>
              <p className="text-[11px] text-white/60 truncate font-mono">Club Manager</p>
            </div>
          )}
        </div>
        <Link
          to="/equipment"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-white/75 hover:bg-white/10 hover:text-white transition-colors"
        >
          <ExternalLink size={14} className="flex-shrink-0" />
          {!collapsed && 'Public Catalog'}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-white/75 hover:bg-red-500/20 hover:text-red-200 transition-colors"
        >
          <LogOut size={15} className="flex-shrink-0" />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </aside>
  )
}

function OverviewPanel({ setActive, club }) {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/club').catch(() => ({ data: { stats: {} } })),
      api.get('/bookings/received?status=pending&limit=5').catch(() => ({ data: { bookings: [] } }))
    ]).then(([sRes, bRes]) => {
      setStats(sRes.data.stats || {})
      setRecent(bRes.data.bookings || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading club summary..." />

  const cards = [
    { label: 'Total Listings', value: stats?.totalEquipment ?? 0, accent: 'border-l-dark' },
    { label: 'Available Items', value: stats?.available ?? 0, accent: 'border-l-emerald-600' },
    { label: 'Checked Out', value: stats?.borrowed ?? 0, accent: 'border-l-sky-600' },
    { label: 'Pending Requests', value: stats?.pendingReq ?? 0, accent: 'border-l-amber-500' },
    { label: 'Overdue Returns', value: stats?.overdue ?? 0, accent: 'border-l-red-600' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-primary">Club Inventory Desk</p>
          <h1 className="text-2xl font-extrabold text-dark tracking-tight">
            {club?.name || 'Club Overview'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setActive('add')}
          className="bg-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-forest transition-colors self-start"
        >
          + Add Equipment
        </button>
      </div>

      {club && !club.isApproved && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-900">Club Pending Administrator Verification</p>
            <p className="text-xs text-amber-800 mt-0.5">
              You can already add your club equipment and configure your profile. Your club will appear in the public directory once approved by campus administration.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(c => (
          <div key={c.label} className={`bg-card border border-border border-l-4 ${c.accent} rounded-xl p-4`}>
            <p className="text-xs text-muted mb-1">{c.label}</p>
            <p className="text-3xl font-extrabold text-dark tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-dark">Pending Approval Queue</h2>
          <button type="button" onClick={() => setActive('requests')} className="text-xs font-semibold text-primary hover:underline">
            Review all →
          </button>
        </div>
        {recent.length === 0 ? (
          <EmptyState icon={Inbox} title="Queue is clear" description="New student borrowing requests will appear here." />
        ) : (
          <div className="space-y-2.5">
            {recent.map(b => (
              <div key={b._id} className="flex items-center justify-between gap-4 p-3.5 bg-bg rounded-xl border border-border/70">
                <div className="min-w-0">
                  <p className="font-bold text-dark text-sm truncate">{b.equipment?.name}</p>
                  <p className="text-xs text-muted">
                    {b.requester?.name} · {b.eventName} · <span className="font-mono">{b.quantity} unit(s)</span>
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <StatusBadge status={b.status} />
                  <button
                    type="button"
                    onClick={() => setActive('requests')}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function EquipmentPanel({ setActive }) {
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [archiveItem, setArchiveItem] = useState(null)
  const [saving, setSaving] = useState(false)
  const { showToast } = useToast()

  const fetchEq = useCallback(() => {
    setLoading(true)
    api.get('/equipment/my')
      .then(res => setEquipment(res.data.equipment || []))
      .catch(() => setEquipment([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchEq() }, [fetchEq])

  const openEdit = (item) => {
    setEditItem(item)
    setEditForm({
      name: item.name,
      description: item.description || '',
      quantity: item.quantity,
      condition: item.condition,
      location: item.location,
      availabilityStatus: item.availabilityStatus
    })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.patch(`/equipment/${editItem._id}`, {
        ...editForm,
        quantity: Number(editForm.quantity)
      })
      showToast('Equipment updated!', 'success')
      setEditItem(null)
      fetchEq()
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleArchive = async () => {
    if (!archiveItem) return
    setSaving(true)
    try {
      await api.delete(`/equipment/${archiveItem._id}`)
      showToast('Equipment archived', 'info')
      setArchiveItem(null)
      fetchEq()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to archive', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading club equipment..." />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">My Equipment</h2>
          <p className="text-sm text-muted">Manage stock counts, pickup rooms, and condition status</p>
        </div>
        <button
          type="button"
          onClick={() => setActive('add')}
          className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-forest transition-colors"
        >
          + Add New Item
        </button>
      </div>

      {equipment.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No equipment listed yet"
          description="Publish your club's audio, camera, lighting, or event gear so other societies can request it."
          actionLabel="Add First Equipment"
          onAction={() => setActive('add')}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-bg border-b border-border">
                <tr>
                  {['Item', 'Category', 'Location', 'Stock', 'Condition', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-mono font-semibold text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {equipment.map(eq => (
                  <tr key={eq._id} className="hover:bg-bg/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-surface overflow-hidden flex-shrink-0 border border-border flex items-center justify-center">
                          {eq.images?.[0] ? (
                            <img src={eq.images[0]} alt={eq.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package size={16} className="text-muted" />
                          )}
                        </div>
                        <span className="font-semibold text-dark">{eq.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-muted capitalize">{eq.category?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-xs text-muted">{eq.location}</td>
                    <td className="px-4 py-3 font-mono text-dark tabular-nums">{eq.availableQuantity}/{eq.quantity}</td>
                    <td className="px-4 py-3 text-xs capitalize text-muted">{eq.condition?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3"><StatusBadge status={eq.availabilityStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => openEdit(eq)} className="text-xs font-semibold text-primary border border-primary/30 px-2.5 py-1 rounded-lg hover:bg-softGreen">
                          Edit
                        </button>
                        <button type="button" onClick={() => setArchiveItem(eq)} className="text-xs font-semibold text-danger border border-danger/30 px-2.5 py-1 rounded-lg hover:bg-red-50">
                          Archive
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Equipment" size="md">
        <div className="space-y-4">
          {[
            { key: 'name', label: 'Equipment Name', type: 'text' },
            { key: 'quantity', label: 'Total Quantity', type: 'number' },
            { key: 'location', label: 'Pickup Room / Location', type: 'text' },
          ].map(({ key, label, type }) => (
            <div key={key}>
              <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">{label}</label>
              <input
                type={type}
                min={type === 'number' ? 1 : undefined}
                value={editForm[key] ?? ''}
                onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">Condition</label>
              <select
                value={editForm.condition || 'good'}
                onChange={e => setEditForm(f => ({ ...f, condition: e.target.value }))}
                className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
              >
                {['excellent', 'good', 'fair', 'needs_repair'].map(c => (
                  <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">Availability</label>
              <select
                value={editForm.availabilityStatus || 'available'}
                onChange={e => setEditForm(f => ({ ...f, availabilityStatus: e.target.value }))}
                className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none"
              >
                {['available', 'unavailable', 'maintenance'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEditItem(null)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold hover:bg-surface">
              Cancel
            </button>
            <button type="button" onClick={handleSave} disabled={saving} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-forest disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!archiveItem} onClose={() => setArchiveItem(null)} title="Archive Equipment" size="sm">
        <p className="text-sm text-muted mb-5">
          Remove <strong className="text-dark">{archiveItem?.name}</strong> from the active campus catalog?
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={() => setArchiveItem(null)} className="flex-1 border border-border py-2 rounded-xl text-sm font-semibold">Cancel</button>
          <button type="button" onClick={handleArchive} disabled={saving} className="flex-1 bg-danger text-white py-2 rounded-xl text-sm font-semibold disabled:opacity-60">
            {saving ? 'Archiving...' : 'Archive Item'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

function AddEquipmentPanel({ setActive }) {
  const { showToast } = useToast()
  const [form, setForm] = useState({
    name: '', description: '', category: 'audio', quantity: 1,
    condition: 'good', location: '', borrowingInstructions: '', availabilityStatus: 'available'
  })
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      images.forEach(img => fd.append('images', img))
      await api.post('/equipment', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      showToast('Equipment published to catalog!', 'success')
      setForm({ name: '', description: '', category: 'audio', quantity: 1, condition: 'good', location: '', borrowingInstructions: '', availabilityStatus: 'available' })
      setImages([])
      setActive('equipment')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add equipment', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Add Equipment Listing</h2>
        <p className="text-sm text-muted">Register an item into your club's shared campus pool</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Equipment Name *</label>
            <input
              required
              type="text"
              placeholder="e.g. Sennheiser Wireless Mic Kit"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Pickup Room / Location *</label>
            <input
              required
              type="text"
              placeholder="e.g. Media Lab, Room 118"
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-dark uppercase mb-1">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Specs, included cables/batteries, compatibility..."
            className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Category *</label>
            <select
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm capitalize"
            >
              {['audio', 'photography', 'lighting', 'stage_decoration', 'projectors', 'sports', 'furniture', 'miscellaneous'].map(c => (
                <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Quantity *</label>
            <input
              required
              type="number"
              min={1}
              value={form.quantity}
              onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value, 10) || 1 }))}
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Condition</label>
            <select
              value={form.condition}
              onChange={e => setForm(f => ({ ...f, condition: e.target.value }))}
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm capitalize"
            >
              {['excellent', 'good', 'fair', 'needs_repair'].map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Status</label>
            <select
              value={form.availabilityStatus}
              onChange={e => setForm(f => ({ ...f, availabilityStatus: e.target.value }))}
              className="w-full border border-border rounded-xl px-3 py-2.5 text-sm capitalize"
            >
              {['available', 'unavailable', 'maintenance'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-dark uppercase mb-1">Borrowing Instructions</label>
          <textarea
            rows={2}
            value={form.borrowingInstructions}
            onChange={e => setForm(f => ({ ...f, borrowingInstructions: e.target.value }))}
            placeholder="Deposit rules, battery return requirements, ID sign-off..."
            className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-dark uppercase mb-1">Product Photos (up to 5)</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={e => setImages(Array.from(e.target.files || []))}
            className="w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-softGreen file:text-primary file:font-semibold"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white font-semibold py-3 rounded-xl hover:bg-forest transition-colors disabled:opacity-60"
        >
          {loading ? 'Publishing Listing...' : 'Publish Equipment'}
        </button>
      </form>
    </div>
  )
}

function BookingRequestsPanel({ onRefreshCount }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [rejectId, setRejectId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [approveId, setApproveId] = useState(null)
  const [acting, setActing] = useState(false)
  const { showToast } = useToast()

  const fetchBookings = useCallback(() => {
    setLoading(true)
    api.get('/bookings/received?status=pending')
      .then(res => {
        const list = res.data.bookings || []
        setBookings(list)
        if (onRefreshCount) onRefreshCount(list.length)
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [onRefreshCount])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  const approve = async () => {
    setActing(true)
    try {
      await api.patch(`/bookings/${approveId}/approve`)
      showToast('Booking approved & borrower notified', 'success')
      setApproveId(null)
      fetchBookings()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to approve booking', 'error')
    } finally {
      setActing(false)
    }
  }

  const reject = async () => {
    if (!rejectReason.trim()) {
      showToast('Please provide a reason for rejecting', 'warning')
      return
    }
    setActing(true)
    try {
      await api.patch(`/bookings/${rejectId}/reject`, { rejectionReason: rejectReason.trim() })
      showToast('Request rejected', 'info')
      setRejectId(null)
      setRejectReason('')
      fetchBookings()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reject booking', 'error')
    } finally {
      setActing(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading pending requests..." />

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Booking Requests</h2>
        <p className="text-sm text-muted font-mono">{bookings.length} pending review</p>
      </div>

      {bookings.length === 0 ? (
        <EmptyState icon={Inbox} title="No pending booking requests" description="All incoming requests have been processed." />
      ) : (
        <div className="space-y-3">
          {bookings.map(b => (
            <div key={b._id} className="bg-card border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-dark text-base">{b.equipment?.name}</p>
                  <span className="text-xs font-mono bg-bg border border-border px-2 py-0.5 rounded">
                    {b.quantity} unit(s)
                  </span>
                </div>
                <p className="text-sm text-muted">
                  Requester: <strong className="text-dark">{b.requester?.name}</strong> ({b.requester?.email})
                </p>
                <p className="text-xs font-mono text-primary">
                  {b.startDate ? new Date(b.startDate).toLocaleDateString() : '—'} → {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}
                </p>
                <p className="text-sm text-dark pt-1">
                  <strong>Event:</strong> {b.eventName} — <span className="text-muted">{b.purpose}</span>
                </p>
                {b.notes && <p className="text-xs text-muted italic">Note: "{b.notes}"</p>}
              </div>

              <div className="flex gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setApproveId(b._id)}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => setRejectId(b._id)}
                  className="inline-flex items-center gap-1.5 bg-white text-danger border border-danger/30 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors"
                >
                  <X size={15} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!approveId} onClose={() => setApproveId(null)} title="Confirm Approval" size="sm">
        <p className="text-sm text-muted mb-5">Approve this borrowing request and notify the student?</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => setApproveId(null)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">Cancel</button>
          <button type="button" onClick={approve} disabled={acting} className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
            {acting ? 'Approving...' : 'Approve'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={!!rejectId} onClose={() => { setRejectId(null); setRejectReason('') }} title="Reject Request" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-muted">Enter the reason shown to the student:</p>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="e.g. Dates conflict with annual fest rehearsals..."
            className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none resize-none"
          />
          <div className="flex gap-3">
            <button type="button" onClick={() => { setRejectId(null); setRejectReason('') }} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">
              Cancel
            </button>
            <button type="button" onClick={reject} disabled={acting} className="flex-1 bg-danger text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
              {acting ? 'Rejecting...' : 'Confirm Reject'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function HandoverPanel() {
  const [approved, setApproved] = useState([])
  const [checkedOut, setCheckedOut] = useState([])
  const [loading, setLoading] = useState(true)
  const [returnTarget, setReturnTarget] = useState(null)
  const [returnForm, setReturnForm] = useState({ returnCondition: 'good', damageNotes: '' })
  const [acting, setActing] = useState(false)
  const { showToast } = useToast()

  const fetchAll = useCallback(() => {
    setLoading(true)
    Promise.all([
      api.get('/bookings/received?status=approved').catch(() => ({ data: { bookings: [] } })),
      api.get('/bookings/received?status=checked_out').catch(() => ({ data: { bookings: [] } }))
    ]).then(([aRes, cRes]) => {
      setApproved(aRes.data.bookings || [])
      setCheckedOut(cRes.data.bookings || [])
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleCheckout = async (bookingId) => {
    setActing(true)
    try {
      await api.patch(`/bookings/${bookingId}/checkout`)
      showToast('Equipment checked out!', 'success')
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Checkout failed', 'error')
    } finally {
      setActing(false)
    }
  }

  const handleReturnSubmit = async (e) => {
    e.preventDefault()
    if (!returnTarget) return
    setActing(true)
    try {
      await api.patch(`/bookings/${returnTarget._id}/return`, {
        returnCondition: returnForm.returnCondition,
        damageNotes: returnForm.damageNotes.trim()
      })
      showToast('Return condition logged & inventory restored!', 'success')
      setReturnTarget(null)
      setReturnForm({ returnCondition: 'good', damageNotes: '' })
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record return', 'error')
    } finally {
      setActing(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading handover queue..." />

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Checkouts &amp; Return Audits</h2>
        <p className="text-sm text-muted">Hand over approved reservations and verify return condition</p>
      </div>

      {/* Section 1: Ready for Pickup */}
      <div className="space-y-3">
        <h3 className="text-sm font-mono font-semibold uppercase tracking-wider text-primary">
          Ready for Pickup ({approved.length})
        </h3>
        {approved.length === 0 ? (
          <EmptyState icon={ArrowRightLeft} title="No approved pickups waiting" description="Approved bookings ready for physical collection appear here." />
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-bg border-b border-border">
                  <tr>
                    {['Borrower', 'Equipment', 'Qty', 'Event', 'Window', 'Action'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-mono font-semibold text-muted uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {approved.map(b => (
                    <tr key={b._id}>
                      <td className="px-4 py-3 font-semibold text-dark">{b.requester?.name || '—'}</td>
                      <td className="px-4 py-3 text-dark">{b.equipment?.name || '—'}</td>
                      <td className="px-4 py-3 font-mono">{b.quantity}</td>
                      <td className="px-4 py-3 text-muted">{b.eventName}</td>
                      <td className="px-4 py-3 text-xs font-mono text-muted">
                        {new Date(b.startDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={acting}
                          onClick={() => handleCheckout(b._id)}
                          className="text-xs font-semibold bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-forest transition-colors disabled:opacity-60"
                        >
                          Mark Checked Out
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Section 2: Checked Out / Awaiting Return */}
      <div className="space-y-3">
        <h3 className="text-sm font-mono font-semibold uppercase tracking-wider text-sky-700">
          Currently Checked Out ({checkedOut.length})
        </h3>
        {checkedOut.length === 0 ? (
          <EmptyState icon={Package} title="No active loans out" description="Items currently borrowed by students appear here until returned." />
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-bg border-b border-border">
                  <tr>
                    {['Borrower', 'Equipment', 'Qty', 'Checked Out', 'Due Date', 'Action'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-mono font-semibold text-muted uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {checkedOut.map(b => (
                    <tr key={b._id}>
                      <td className="px-4 py-3 font-semibold text-dark">{b.requester?.name || '—'}</td>
                      <td className="px-4 py-3 text-dark">{b.equipment?.name || '—'}</td>
                      <td className="px-4 py-3 font-mono">{b.quantity}</td>
                      <td className="px-4 py-3 text-xs font-mono text-muted">
                        {b.checkoutDate ? new Date(b.checkoutDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-muted">
                        {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => { setReturnTarget(b); setReturnForm({ returnCondition: 'good', damageNotes: '' }) }}
                          className="text-xs font-semibold bg-forest text-white px-3 py-1.5 rounded-lg hover:bg-dark transition-colors"
                        >
                          Confirm Return
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={!!returnTarget} onClose={() => setReturnTarget(null)} title="Record Equipment Return" size="sm">
        <form onSubmit={handleReturnSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-bg border border-border text-xs">
            <p className="font-bold text-dark">{returnTarget?.equipment?.name}</p>
            <p className="text-muted mt-0.5">Returned by {returnTarget?.requester?.name} ({returnTarget?.quantity} unit)</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Return Condition *</label>
            <select
              value={returnForm.returnCondition}
              onChange={e => setReturnForm(f => ({ ...f, returnCondition: e.target.value }))}
              className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm capitalize"
            >
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="damaged">Damaged</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Inspection / Damage Notes</label>
            <textarea
              rows={3}
              value={returnForm.damageNotes}
              onChange={e => setReturnForm(f => ({ ...f, damageNotes: e.target.value }))}
              placeholder="Missing cables, scratches, battery state..."
              className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setReturnTarget(null)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={acting} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
              {acting ? 'Saving...' : 'Confirm Return'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function MaintenancePanel() {
  const [records, setRecords] = useState([])
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ equipmentId: '', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  const fetchAll = useCallback(() => {
    setLoading(true)
    Promise.all([
      api.get('/maintenance').catch(() => ({ data: { records: [] } })),
      api.get('/equipment/my').catch(() => ({ data: { equipment: [] } }))
    ]).then(([mRes, eRes]) => {
      setRecords(mRes.data.records || [])
      setEquipment(eRes.data.equipment || [])
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const addRecord = async (e) => {
    e.preventDefault()
    if (!form.equipmentId || !form.description.trim()) {
      showToast('Select equipment and describe the issue', 'warning')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/maintenance', { equipmentId: form.equipmentId, description: form.description.trim() })
      showToast('Maintenance log created & item paused from bookings', 'success')
      setForm({ equipmentId: '', description: '' })
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to log maintenance', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/maintenance/${id}`, { status })
      showToast(`Maintenance marked ${status.replace('_', ' ')}`, 'success')
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error')
    }
  }

  if (loading) return <LoadingSpinner text="Loading maintenance log..." />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Maintenance Log</h2>
        <p className="text-sm text-muted">Pause damaged gear for repair and restore availability when resolved</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-card border border-border rounded-xl p-5 h-fit">
          <h3 className="font-bold text-dark mb-4">Report Equipment Issue</h3>
          <form onSubmit={addRecord} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Club Equipment *</label>
              <select
                required
                value={form.equipmentId}
                onChange={e => setForm(f => ({ ...f, equipmentId: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="">Select an item...</option>
                {equipment.map(eq => <option key={eq._id} value={eq._id}>{eq.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Issue Description *</label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Describe fault, missing parts, or service needed..."
                className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-forest disabled:opacity-60"
            >
              {submitting ? 'Logging...' : 'Log Maintenance Ticket'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-bold text-dark">Repair Tickets ({records.length})</h3>
          {records.length === 0 ? (
            <EmptyState icon={Wrench} title="No maintenance issues" description="All club assets are in service." />
          ) : (
            records.map(r => (
              <div key={r._id} className="bg-card border border-border rounded-xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-dark text-sm">{r.equipment?.name || 'Equipment'}</p>
                    <p className="text-xs text-muted mt-0.5">{r.description}</p>
                  </div>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded border capitalize ${
                    r.status === 'resolved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : r.status === 'in_progress'
                        ? 'bg-sky-50 text-sky-700 border-sky-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {r.status.replace('_', ' ')}
                  </span>
                </div>
                {r.status !== 'resolved' && (
                  <div className="flex gap-2 pt-1">
                    {r.status === 'reported' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(r._id, 'in_progress')}
                        className="text-xs font-semibold border border-border px-2.5 py-1 rounded-lg hover:bg-surface"
                      >
                        Start Repair
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => updateStatus(r._id, 'resolved')}
                      className="text-xs font-semibold text-primary border border-primary/30 px-2.5 py-1 rounded-lg hover:bg-softGreen"
                    >
                      Mark Resolved &amp; Restore
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function AnalyticsPanel() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/club')
      .then(res => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Computing utilization analytics..." />

  const stats = data?.stats || {}
  const topEquipment = data?.mostRequested || []
  const monthlyBookings = data?.monthlyBookings || []
  const maxCount = Math.max(...topEquipment.map(e => e.count || 0), 1)
  const maxMonthly = Math.max(...monthlyBookings.map(m => m.count || 0), 1)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Club Asset Analytics</h2>
        <p className="text-sm text-muted">Demand trends and lending volume for your club inventory</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Equipment', value: stats.totalEquipment ?? 0 },
          { label: 'Total Requests', value: stats.totalBookings ?? 0 },
          { label: 'Active Loans', value: stats.borrowed ?? 0 },
          { label: 'Utilization Score', value: `${stats.utilisationRate ?? 0}%` },
        ].map(c => (
          <div key={c.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted mb-1">{c.label}</p>
            <p className="text-2xl font-extrabold text-primary tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-bold text-dark mb-5">Most Requested Items</h3>
          {topEquipment.length === 0 ? (
            <p className="text-sm text-muted">No borrowing history yet.</p>
          ) : (
            <div className="space-y-3">
              {topEquipment.map((eq, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-dark truncate pr-2">{eq.name}</span>
                    <span className="font-mono text-muted tabular-nums">{eq.count} req</span>
                  </div>
                  <div className="bg-surface rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all"
                      style={{ width: `${Math.max((eq.count / maxCount) * 100, 8)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-bold text-dark mb-5">Monthly Reservation Volume</h3>
          {monthlyBookings.length === 0 ? (
            <p className="text-sm text-muted">No bookings logged in the last 6 months.</p>
          ) : (
            <div className="flex items-end gap-4 h-40 pt-4">
              {monthlyBookings.map((m, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-xs font-mono font-semibold text-dark tabular-nums">{m.count}</span>
                  <div
                    className="w-full max-w-[44px] bg-primary rounded-t-lg transition-all"
                    style={{ height: `${Math.max((m.count / maxMonthly) * 100, 12)}px` }}
                  />
                  <span className="text-xs font-mono text-muted">{m.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ClubProfilePanel({ onClubUpdated }) {
  const { showToast } = useToast()
  const [club, setClub] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/clubs/my')
      .then(res => {
        const c = res.data.club
        setClub(c)
        setForm({ name: c.name || '', description: c.description || '', contactEmail: c.contactEmail || '', category: c.category || 'other' })
      })
      .catch(() => setClub(null))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    if (!club) return
    setSaving(true)
    try {
      const res = await api.patch(`/clubs/${club._id}`, form)
      setClub(res.data.club)
      if (onClubUpdated) onClubUpdated(res.data.club)
      showToast('Club profile updated!', 'success')
      setEditing(false)
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Club Profile</h2>
        <p className="text-sm text-muted">Public society details shown on your equipment listings</p>
      </div>

      {!club ? (
        <EmptyState icon={Building2} title="No club linked" description="Contact campus administration to link a society to your account." />
      ) : (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-border">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-forest text-lime text-xl font-extrabold flex items-center justify-center">
                {club.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-dark text-lg">{club.name}</p>
                <p className="text-xs font-mono text-muted capitalize">{club.category} · {club.college}</p>
              </div>
            </div>
            <span className={`text-xs font-mono px-2.5 py-1 rounded border ${
              club.isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {club.isApproved ? 'Verified' : 'Pending Approval'}
            </span>
          </div>

          {[
            { label: 'Club Name', key: 'name' },
            { label: 'Contact Email', key: 'contactEmail' },
            { label: 'Description', key: 'description', multiline: true },
          ].map(({ label, key, multiline }) => (
            <div key={key}>
              <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">{label}</label>
              {editing ? (
                multiline ? (
                  <textarea
                    rows={3}
                    value={form[key] || ''}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm resize-none"
                  />
                ) : (
                  <input
                    value={form[key] || ''}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm"
                  />
                )
              ) : (
                <p className="text-sm text-dark py-2.5 px-3.5 bg-bg rounded-xl border border-border/60">{club[key] || '—'}</p>
              )}
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            {editing ? (
              <>
                <button type="button" onClick={() => setEditing(false)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">
                  Cancel
                </button>
                <button type="button" onClick={handleSave} disabled={saving} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setEditing(true)} className="w-full border border-primary text-primary py-2.5 rounded-xl text-sm font-semibold hover:bg-softGreen">
                Edit Club Profile
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ClubDashboard() {
  const [active, setActive] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [club, setClub] = useState(null)
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    api.get('/clubs/my').then(res => setClub(res.data.club)).catch(() => {})
    api.get('/bookings/received?status=pending')
      .then(res => setPendingCount((res.data.bookings || []).length))
      .catch(() => {})
  }, [])

  const panels = {
    overview: <OverviewPanel setActive={setActive} club={club} />,
    equipment: <EquipmentPanel setActive={setActive} />,
    add: <AddEquipmentPanel setActive={setActive} />,
    requests: <BookingRequestsPanel onRefreshCount={setPendingCount} />,
    handover: <HandoverPanel />,
    maintenance: <MaintenancePanel />,
    analytics: <AnalyticsPanel />,
    profile: <ClubProfilePanel onClubUpdated={setClub} />,
  }

  return (
    <div className="flex min-h-screen bg-bg">
      {mobileOpen && <div className="fixed inset-0 bg-dark/50 z-30 md:hidden" onClick={() => setMobileOpen(false)} />}
      <div className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static z-40 md:z-auto transition-transform duration-200`}>
        <Sidebar
          active={active}
          setActive={(k) => { setActive(k); setMobileOpen(false) }}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          club={club}
          pendingCount={pendingCount}
        />
      </div>
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="md:hidden flex items-center justify-between px-4 h-14 bg-forest text-white border-b border-white/10">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <BrandLogo dark size="sm" />
          <span className="text-[11px] font-mono text-lime">Manager</span>
        </div>
        <div className="p-5 sm:p-8 max-w-6xl mx-auto">
          {panels[active] || panels.overview}
        </div>
      </main>
    </div>
  )
}
