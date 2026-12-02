import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Compass, FileText, Calendar, Bell,
  User, LogOut, Menu, X, ArrowUpRight, CheckCheck
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import BrandLogo from '../components/BrandLogo'

function Sidebar({ active, setActive, unread, collapsed, setCollapsed }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const items = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'explore', label: 'Browse Catalog', icon: Compass, external: '/equipment' },
    { key: 'requests', label: 'My Requests', icon: FileText },
    { key: 'bookings', label: 'Booking History', icon: Calendar },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unread },
    { key: 'profile', label: 'Profile', icon: User },
  ]

  return (
    <aside className={`bg-dark text-white flex flex-col transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 min-h-screen border-r border-white/10`}>
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/10">
        {!collapsed && (
          <Link to="/" className="focus:outline-none">
            <BrandLogo dark size="sm" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed(c => !c)}
          className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white ml-auto"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2.5">
        {items.map(({ key, label, icon: Icon, badge, external }) => (
          <button
            key={key}
            type="button"
            onClick={() => external ? navigate(external) : setActive(key)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors relative ${
              active === key ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
            {!collapsed && external && <ArrowUpRight size={14} className="ml-auto text-white/40" />}
            {badge > 0 && (
              <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-lime text-dark text-[11px] font-mono font-bold flex items-center justify-center">
                {badge > 9 ? '9+' : badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-white/50 truncate font-mono">Student</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-white/70 hover:bg-red-500/15 hover:text-red-300 transition-colors"
        >
          <LogOut size={15} className="flex-shrink-0" />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </aside>
  )
}

function OverviewPanel({ setActive }) {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/student').catch(() => ({ data: { stats: {} } })),
      api.get('/bookings/my?limit=5').catch(() => ({ data: { bookings: [] } }))
    ]).then(([sRes, bRes]) => {
      setStats(sRes.data.stats || sRes.data || {})
      setRecent(bRes.data.bookings || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading your dashboard..." />

  const statCards = [
    { label: 'Total Requests', value: stats?.total ?? 0, accent: 'border-l-dark' },
    { label: 'Approved Loans', value: stats?.approved ?? 0, accent: 'border-l-emerald-600' },
    { label: 'Pending Review', value: stats?.pending ?? 0, accent: 'border-l-amber-500' },
    { label: 'Checked Out Now', value: stats?.active ?? 0, accent: 'border-l-sky-600' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-primary">Student Workspace</p>
          <h1 className="text-2xl font-extrabold text-dark tracking-tight">Borrowing Overview</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/equipment')}
          className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-forest transition-colors self-start"
        >
          Request Equipment <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(c => (
          <div key={c.label} className={`bg-card border border-border border-l-4 ${c.accent} rounded-xl p-4`}>
            <p className="text-xs font-medium text-muted mb-1">{c.label}</p>
            <p className="text-3xl font-extrabold text-dark tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-dark">Recent Equipment Requests</h2>
          <button type="button" onClick={() => setActive('requests')} className="text-xs font-semibold text-primary hover:underline">
            Manage all →
          </button>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No equipment requests yet"
            description="Browse the campus inventory to reserve speakers, cameras, projectors, or stage gear."
            actionLabel="Browse Equipment"
            onAction={() => navigate('/equipment')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted text-[11px] font-mono uppercase">
                  <th className="text-left pb-2.5 pr-4">Equipment</th>
                  <th className="text-left pb-2.5 pr-4">Owning Club</th>
                  <th className="text-left pb-2.5 pr-4">Event</th>
                  <th className="text-left pb-2.5 pr-4">Dates</th>
                  <th className="text-left pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map(b => (
                  <tr key={b._id}>
                    <td className="py-3 pr-4 font-semibold text-dark">{b.equipment?.name || 'N/A'}</td>
                    <td className="py-3 pr-4 text-muted">{b.ownerClub?.name || '—'}</td>
                    <td className="py-3 pr-4 text-muted">{b.eventName || '—'}</td>
                    <td className="py-3 pr-4 text-xs font-mono text-muted">
                      {b.startDate ? new Date(b.startDate).toLocaleDateString() : '—'} → {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function RequestsPanel() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelId, setCancelId] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const { showToast } = useToast()

  const fetchBookings = useCallback(() => {
    setLoading(true)
    api.get('/bookings/my')
      .then(res => setBookings(res.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await api.patch(`/bookings/${cancelId}/cancel`)
      showToast('Booking request cancelled', 'success')
      setCancelId(null)
      fetchBookings()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel request', 'error')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading your requests..." />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">My Requests</h2>
          <p className="text-muted text-sm mt-0.5">Track approvals, pickup dates, and club feedback</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/equipment')}
          className="text-sm font-semibold bg-primary text-white px-4 py-2 rounded-xl hover:bg-forest transition-colors"
        >
          + New Booking
        </button>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No booking requests"
          description="Find gear in the catalog to submit a reservation."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/equipment')}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-bg border-b border-border">
                <tr>
                  {['Equipment', 'Event', 'Qty', 'Dates', 'Club', 'Status', 'Notes / Action'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-mono font-semibold text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map(b => (
                  <tr key={b._id} className="hover:bg-bg/60 transition-colors">
                    <td className="px-4 py-3 font-semibold text-dark">{b.equipment?.name || '—'}</td>
                    <td className="px-4 py-3 text-muted">{b.eventName || '—'}</td>
                    <td className="px-4 py-3 font-mono text-dark">{b.quantity}</td>
                    <td className="px-4 py-3 text-xs font-mono text-muted">
                      {b.startDate ? new Date(b.startDate).toLocaleDateString() : '—'} → {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-muted">{b.ownerClub?.name || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1 items-start">
                        {b.rejectionReason && (
                          <span className="text-xs text-danger">Reason: {b.rejectionReason}</span>
                        )}
                        {b.damageNotes && (
                          <span className="text-xs text-amber-700">Return note: {b.damageNotes}</span>
                        )}
                        {['pending', 'approved'].includes(b.status) && (
                          <button
                            type="button"
                            onClick={() => setCancelId(b._id)}
                            className="text-xs font-semibold text-danger border border-danger/30 px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Reservation" size="sm">
        <p className="text-sm text-muted mb-5">Cancel this equipment reservation? You will need to submit a new request if plans change.</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => setCancelId(null)} className="flex-1 border border-border py-2 rounded-xl text-sm font-semibold hover:bg-surface">Keep</button>
          <button type="button" onClick={handleCancel} disabled={cancelling} className="flex-1 bg-danger text-white py-2 rounded-xl text-sm font-semibold hover:bg-red-700 disabled:opacity-60">
            {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

function BookingsPanel() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  const TABS = ['all', 'pending', 'approved', 'checked_out', 'returned', 'rejected', 'cancelled']

  useEffect(() => {
    setLoading(true)
    const params = activeTab !== 'all' ? `?status=${activeTab}` : ''
    api.get(`/bookings/my${params}`)
      .then(res => setBookings(res.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [activeTab])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Booking History</h2>
        <p className="text-muted text-sm mt-0.5">Filter your active, upcoming, and returned campus equipment loans</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors capitalize ${
              activeTab === tab ? 'bg-primary text-white' : 'bg-card border border-border text-muted hover:text-dark'
            }`}
          >
            {tab.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : bookings.length === 0 ? (
        <EmptyState icon={Calendar} title="No bookings found" description={`No ${activeTab !== 'all' ? activeTab.replace(/_/g, ' ') : ''} reservations in your history.`} />
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-bg border-b border-border">
                <tr>
                  {['Equipment', 'Club', 'Event', 'Qty', 'Dates', 'Return Condition', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-mono font-semibold text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map(b => (
                  <tr key={b._id} className="hover:bg-bg/60">
                    <td className="px-4 py-3 font-semibold text-dark">{b.equipment?.name || '—'}</td>
                    <td className="px-4 py-3 text-muted">{b.ownerClub?.name || '—'}</td>
                    <td className="px-4 py-3 text-muted">{b.eventName || '—'}</td>
                    <td className="px-4 py-3 font-mono">{b.quantity}</td>
                    <td className="px-4 py-3 text-xs font-mono text-muted">
                      {b.startDate ? new Date(b.startDate).toLocaleDateString() : '—'} → {b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-muted">{b.returnCondition || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function NotificationsPanel({ setUnread }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  const fetchNotifs = useCallback(() => {
    setLoading(true)
    api.get('/notifications')
      .then(res => {
        const list = res.data.notifications || []
        setNotifications(list)
        setUnread(res.data.unread ?? list.filter(n => !n.isRead).length)
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false))
  }, [setUnread])

  useEffect(() => { fetchNotifs() }, [fetchNotifs])

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      fetchNotifs()
    } catch {}
  }

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      fetchNotifs()
      showToast('All notifications marked as read', 'success')
    } catch {}
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">Notifications</h2>
          <p className="text-muted text-sm mt-0.5">{unreadCount} unread message{unreadCount !== 1 ? 's' : ''}</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-softGreen px-3 py-1.5 rounded-lg hover:bg-primary hover:text-white transition-colors"
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {loading ? <LoadingSpinner /> : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="Approvals, reminders, and return notes will appear here." />
      ) : (
        <div className="space-y-2.5">
          {notifications.map(n => (
            <div
              key={n._id}
              className={`bg-card border rounded-xl px-5 py-4 flex items-start gap-3 ${
                !n.isRead ? 'border-primary/40 bg-softGreen/35' : 'border-border'
              }`}
            >
              <span className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!n.isRead ? 'bg-primary' : 'bg-border'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-dark font-bold">{n.title}</p>
                <p className="text-sm text-muted mt-0.5">{n.message}</p>
                <p className="text-[11px] font-mono text-muted mt-1.5">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {!n.isRead && (
                <button type="button" onClick={() => markRead(n._id)} className="text-xs font-semibold text-primary hover:underline flex-shrink-0">
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProfilePanel() {
  const { user, setUser } = useAuth()
  const { showToast } = useToast()
  const [form, setForm] = useState({ name: user?.name || '', college: user?.college || '', clubName: user?.clubName || '' })
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    setForm({ name: user?.name || '', college: user?.college || '', clubName: user?.clubName || '' })
  }, [user])

  const handleSave = async () => {
    if (!form.name.trim() || !form.college.trim()) {
      showToast('Name and college are required', 'warning')
      return
    }
    setLoading(true)
    try {
      const res = await api.patch('/users/profile', {
        name: form.name.trim(),
        college: form.college.trim(),
        clubName: form.clubName.trim()
      })
      setUser(res.data.user)
      showToast('Profile saved', 'success')
      setEditing(false)
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Profile Settings</h2>
        <p className="text-muted text-sm mt-0.5">Manage your campus borrower identity</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-4 mb-6 pb-5 border-b border-border">
          <div className="w-14 h-14 rounded-xl bg-primary text-white text-xl font-extrabold flex items-center justify-center">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-dark text-lg">{user?.name}</p>
            <p className="text-xs font-mono text-muted">{user?.email}</p>
            <span className="inline-block mt-1 text-[11px] font-mono bg-softGreen text-primary px-2 py-0.5 rounded capitalize">
              {user?.role?.replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { label: 'Full Name', key: 'name' },
            { label: 'College / University', key: 'college' },
            { label: 'Affiliated Club (Optional)', key: 'clubName' },
          ].map(({ label, key }) => (
            <div key={key}>
              <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">{label}</label>
              {editing ? (
                <input
                  value={form[key] || ''}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              ) : (
                <p className="text-sm text-dark py-2.5 px-3.5 bg-bg rounded-xl border border-border/60">{user?.[key] || '—'}</p>
              )}
            </div>
          ))}

          <div className="pt-2 flex gap-3">
            {editing ? (
              <>
                <button type="button" onClick={() => setEditing(false)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold hover:bg-surface">
                  Cancel
                </button>
                <button type="button" onClick={handleSave} disabled={loading} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-forest disabled:opacity-60">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setEditing(true)} className="w-full border border-primary text-primary py-2.5 rounded-xl text-sm font-semibold hover:bg-softGreen transition-colors">
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function StudentDashboard() {
  const [active, setActive] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [unread, setUnread] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    api.get('/notifications')
      .then(res => setUnread(res.data.unread ?? 0))
      .catch(() => {})
  }, [])

  const panels = {
    overview: <OverviewPanel setActive={setActive} />,
    requests: <RequestsPanel />,
    bookings: <BookingsPanel />,
    notifications: <NotificationsPanel setUnread={setUnread} />,
    profile: <ProfilePanel />,
  }

  return (
    <div className="flex min-h-screen bg-bg">
      {mobileOpen && <div className="fixed inset-0 bg-dark/50 z-30 md:hidden" onClick={() => setMobileOpen(false)} />}

      <div className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static z-40 md:z-auto transition-transform duration-200`}>
        <Sidebar active={active} setActive={(k) => { setActive(k); setMobileOpen(false) }} unread={unread} collapsed={collapsed} setCollapsed={setCollapsed} />
      </div>

      <main className="flex-1 min-w-0 overflow-auto">
        <div className="md:hidden flex items-center justify-between px-4 h-14 bg-dark text-white border-b border-white/10">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <BrandLogo dark size="sm" />
          <span className="text-[11px] font-mono text-lime">Student</span>
        </div>

        <div className="p-5 sm:p-8 max-w-6xl mx-auto">
          {panels[active] || panels.overview}
        </div>
      </main>
    </div>
  )
}
