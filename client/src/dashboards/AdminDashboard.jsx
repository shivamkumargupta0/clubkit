import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard, Users, Building2, Package, Calendar,
  Activity, Settings, LogOut, Menu, X, Shield, Search,
  RefreshCw, UserPlus, Plus, Pencil, ExternalLink
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import BrandLogo from '../components/BrandLogo'

function Sidebar({ active, setActive, collapsed, setCollapsed }) {
  const { logout, user } = useAuth()
  const items = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'clubs', label: 'Clubs', icon: Building2 },
    { key: 'equipment', label: 'Equipment', icon: Package },
    { key: 'bookings', label: 'All Bookings', icon: Calendar },
    { key: 'activity', label: 'Activity Logs', icon: Activity },
    { key: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <aside className={`bg-dark text-white flex flex-col transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 min-h-screen border-r border-white/10`}>
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Link to="/" className="focus:outline-none">
              <BrandLogo dark size="sm" />
            </Link>
            <span className="text-[10px] bg-lime/20 text-lime px-1.5 py-0.5 rounded font-mono font-semibold uppercase">Admin</span>
          </div>
        )}
        <button type="button" onClick={() => setCollapsed(c => !c)} className="p-1.5 rounded-lg hover:bg-white/10 ml-auto text-white/70 hover:text-white">
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2.5">
        {items.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              active === key ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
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
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-lime truncate font-mono">Super Admin</p>
            </div>
          )}
        </div>
        <Link
          to="/equipment"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-white/70 hover:bg-white/10 hover:text-white transition-colors"
        >
          <ExternalLink size={14} className="flex-shrink-0" />
          {!collapsed && 'Public Catalog'}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-white/70 hover:bg-red-500/15 hover:text-red-300 transition-colors"
        >
          <LogOut size={15} className="flex-shrink-0" />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </aside>
  )
}

function OverviewPanel({ setActive }) {
  const [stats, setStats] = useState(null)
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/admin').catch(() => ({ data: { stats: {} } })),
      api.get('/bookings/all?limit=6').catch(() => ({ data: { bookings: [] } }))
    ]).then(([sRes, bRes]) => {
      setStats(sRes.data.stats || {})
      setRecentBookings(bRes.data.bookings || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading control center..." />

  const cards = [
    { label: 'Total Users', value: stats.totalUsers ?? 0, icon: Users, color: 'border-l-dark', action: 'users' },
    { label: 'Approved Clubs', value: stats.totalClubs ?? 0, icon: Building2, color: 'border-l-primary', action: 'clubs' },
    { label: 'Equipment Items', value: stats.totalEquipment ?? 0, icon: Package, color: 'border-l-emerald-600', action: 'equipment' },
    { label: 'Total Bookings', value: stats.totalBookings ?? 0, icon: Calendar, color: 'border-l-sky-600', action: 'bookings' },
    { label: 'Pending Club Reviews', value: stats.pendingClubs ?? 0, icon: Shield, color: 'border-l-amber-500', action: 'clubs' },
    { label: 'Active Checkouts', value: stats.activeBookings ?? 0, icon: Activity, color: 'border-l-indigo-600', action: 'bookings' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-primary">University Administration</p>
          <h1 className="text-2xl font-extrabold text-dark tracking-tight">System Control Center</h1>
        </div>
        <button
          type="button"
          onClick={() => setActive('users')}
          className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-forest transition-colors self-start"
        >
          <UserPlus size={15} /> Manage &amp; Add Users
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, icon: Icon, color, action }) => (
          <button
            type="button"
            key={label}
            onClick={() => setActive(action)}
            className={`text-left bg-card rounded-xl p-5 border border-border border-l-4 ${color} hover:border-dark/30 transition-colors`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-semibold text-muted uppercase tracking-wider">{label}</span>
              <Icon size={16} className="text-muted" />
            </div>
            <p className="text-3xl font-extrabold text-dark tabular-nums">{value}</p>
          </button>
        ))}
      </div>

      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg text-dark">Recent System Bookings</h2>
          <button type="button" onClick={() => setActive('bookings')} className="text-xs text-primary font-semibold hover:underline">
            View All →
          </button>
        </div>
        {recentBookings.length === 0 ? (
          <EmptyState icon={Calendar} title="No bookings yet" description="System bookings will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-mono text-muted uppercase bg-bg border-b border-border">
                <tr>
                  <th className="px-3 py-3">Equipment</th>
                  <th className="px-3 py-3">Requester</th>
                  <th className="px-3 py-3">Owner Club</th>
                  <th className="px-3 py-3">Dates</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-bg/50">
                    <td className="px-3 py-3 font-semibold text-dark">{b.equipment?.name || 'N/A'}</td>
                    <td className="px-3 py-3 text-muted whitespace-nowrap">{b.requester?.name || b.requester?.email || 'N/A'}</td>
                    <td className="px-3 py-3 text-muted">{b.ownerClub?.name || 'N/A'}</td>
                    <td className="px-3 py-3 text-muted text-xs font-mono whitespace-nowrap">
                      {new Date(b.startDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap"><StatusBadge status={b.status} /></td>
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

function UsersPanel() {
  const { user: currentUser } = useAuth()
  const { showToast } = useToast()
  const [users, setUsers] = useState([])
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  const [addOpen, setAddOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    college: 'ClubKit University',
    role: 'student',
    clubMode: 'existing',
    clubId: '',
    clubName: '',
    clubCategory: 'cultural',
    isActive: true
  })

  const [editUser, setEditUser] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', college: '', role: 'student', password: '', clubId: '' })
  const [savingEdit, setSavingEdit] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250)
    return () => clearTimeout(t)
  }, [search])

  const loadUsers = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (roleFilter) params.append('role', roleFilter)
    if (debouncedSearch.trim()) params.append('search', debouncedSearch.trim())
    api.get(`/users?${params.toString()}`)
      .then(res => setUsers(res.data.users || []))
      .catch(() => showToast('Failed to load users', 'error'))
      .finally(() => setLoading(false))
  }, [roleFilter, debouncedSearch, showToast])

  const loadClubs = useCallback(() => {
    api.get('/clubs/admin').then(res => setClubs(res.data.clubs || [])).catch(() => {})
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])
  useEffect(() => { loadClubs() }, [loadClubs])

  const handleCreateUser = async (e) => {
    e.preventDefault()
    if (!createForm.name.trim() || !createForm.email.trim() || !createForm.password) {
      showToast('Name, email, and password are required', 'warning')
      return
    }
    if (createForm.password.length < 6) {
      showToast('Password must be at least 6 characters', 'warning')
      return
    }
    if (createForm.role === 'club_manager') {
      if (createForm.clubMode === 'existing' && !createForm.clubId) {
        showToast('Please select a club or switch to New Club', 'warning')
        return
      }
      if (createForm.clubMode === 'new' && !createForm.clubName.trim()) {
        showToast('Please enter the new club name', 'warning')
        return
      }
    }

    setCreating(true)
    try {
      const payload = {
        name: createForm.name.trim(),
        email: createForm.email.trim().toLowerCase(),
        password: createForm.password,
        college: createForm.college.trim() || 'ClubKit University',
        role: createForm.role,
        isActive: createForm.isActive
      }
      if (createForm.role === 'club_manager') {
        if (createForm.clubMode === 'existing') payload.clubId = createForm.clubId
        else {
          payload.clubName = createForm.clubName.trim()
          payload.clubCategory = createForm.clubCategory
        }
      }
      await api.post('/users', payload)
      showToast(`User ${payload.name} created!`, 'success')
      setAddOpen(false)
      setCreateForm({
        name: '', email: '', password: '', college: 'ClubKit University',
        role: 'student', clubMode: 'existing', clubId: '', clubName: '', clubCategory: 'cultural', isActive: true
      })
      loadUsers()
      loadClubs()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create user', 'error')
    } finally {
      setCreating(false)
    }
  }

  const openEditModal = (u) => {
    setEditUser(u)
    setEditForm({
      name: u.name,
      college: u.college || '',
      role: u.role,
      password: '',
      clubId: u.clubId?._id || u.clubId || ''
    })
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editUser) return
    setSavingEdit(true)
    try {
      const payload = {
        name: editForm.name.trim(),
        college: editForm.college.trim(),
        role: editForm.role,
        clubId: editForm.role === 'club_manager' ? (editForm.clubId || null) : null
      }
      if (editForm.password.trim()) {
        if (editForm.password.trim().length < 6) {
          showToast('New password must be at least 6 characters', 'warning')
          setSavingEdit(false)
          return
        }
        payload.password = editForm.password.trim()
      }
      await api.patch(`/users/${editUser._id}`, payload)
      showToast('User updated', 'success')
      setEditUser(null)
      loadUsers()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user', 'error')
    } finally {
      setSavingEdit(false)
    }
  }

  const toggleStatus = async (u) => {
    try {
      await api.patch(`/users/${u._id}/status`, { isActive: !u.isActive })
      showToast(`User ${!u.isActive ? 'activated' : 'deactivated'}`, 'success')
      loadUsers()
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error')
    }
  }

  const changeRole = async (userId, newRole) => {
    try {
      await api.patch(`/users/${userId}/role`, { role: newRole })
      showToast(`Role updated to ${newRole}`, 'success')
      loadUsers()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update role', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">User Management</h2>
          <p className="text-sm text-muted">Create, edit, assign clubs, or deactivate campus accounts</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search name, email, college..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-card border border-border rounded-xl focus:outline-none focus:border-primary"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-sm bg-card border border-border rounded-xl px-3 py-2 focus:outline-none focus:border-primary"
          >
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="club_manager">Club Manager</option>
            <option value="super_admin">Super Admin</option>
          </select>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-forest transition-colors"
          >
            <UserPlus size={15} /> Add User
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No matching users" description="Adjust search filters or create a new user." />
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-mono text-muted uppercase bg-bg border-b border-border">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">College / Club</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-bg/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-dark">{u.name}</p>
                      <p className="text-xs font-mono text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="text-dark">{u.college}</p>
                      {(u.clubId?.name || u.clubName) && (
                        <p className="text-primary font-medium">{u.clubId?.name || u.clubName}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {u.role === 'super_admin' ? (
                        <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-stone-900 text-lime">Super Admin</span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) => changeRole(u._id, e.target.value)}
                          className="text-xs border border-border rounded-lg px-2 py-1 bg-white focus:outline-none focus:border-primary"
                        >
                          <option value="student">Student</option>
                          <option value="club_manager">Club Manager</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                        u.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          className="inline-flex items-center gap-1 text-xs font-semibold border border-border px-2.5 py-1 rounded-lg hover:bg-surface"
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        {u._id !== currentUser?._id && u.role !== 'super_admin' && (
                          <button
                            type="button"
                            onClick={() => toggleStatus(u)}
                            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                              u.isActive ? 'bg-red-50 text-danger hover:bg-red-100' : 'bg-softGreen text-primary hover:bg-primary hover:text-white'
                            }`}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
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

      {/* Add User Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New User Account" size="md">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Full Name *</label>
              <input
                required
                value={createForm.name}
                onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Vikram Joshi"
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">College / University *</label>
              <input
                required
                value={createForm.college}
                onChange={e => setCreateForm(f => ({ ...f, college: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Email *</label>
              <input
                required
                type="email"
                value={createForm.email}
                onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                placeholder="user@clubkit.edu"
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Temporary Password *</label>
              <input
                required
                type="password"
                value={createForm.password}
                onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Min. 6 characters"
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Role *</label>
            <select
              value={createForm.role}
              onChange={e => setCreateForm(f => ({ ...f, role: e.target.value }))}
              className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="student">Student</option>
              <option value="club_manager">Club Manager</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>

          {createForm.role === 'club_manager' && (
            <div className="p-3.5 rounded-xl bg-bg border border-border space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCreateForm(f => ({ ...f, clubMode: 'existing' }))}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                    createForm.clubMode === 'existing' ? 'bg-primary text-white border-primary' : 'bg-white border-border text-muted'
                  }`}
                >
                  Assign Existing Club
                </button>
                <button
                  type="button"
                  onClick={() => setCreateForm(f => ({ ...f, clubMode: 'new' }))}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                    createForm.clubMode === 'new' ? 'bg-primary text-white border-primary' : 'bg-white border-border text-muted'
                  }`}
                >
                  Create New Club
                </button>
              </div>

              {createForm.clubMode === 'existing' ? (
                <select
                  value={createForm.clubId}
                  onChange={e => setCreateForm(f => ({ ...f, clubId: e.target.value }))}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">Select club...</option>
                  {clubs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    placeholder="New Club Name *"
                    value={createForm.clubName}
                    onChange={e => setCreateForm(f => ({ ...f, clubName: e.target.value }))}
                    className="bg-white border border-border rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={createForm.clubCategory}
                    onChange={e => setCreateForm(f => ({ ...f, clubCategory: e.target.value }))}
                    className="bg-white border border-border rounded-lg px-3 py-2 text-sm capitalize"
                  >
                    {['cultural', 'technical', 'sports', 'literary', 'social', 'other'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={creating} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-forest disabled:opacity-60">
              {creating ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title={`Edit User — ${editUser?.email || ''}`} size="md">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Full Name</label>
              <input
                required
                value={editForm.name}
                onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">College</label>
              <input
                required
                value={editForm.college}
                onChange={e => setEditForm(f => ({ ...f, college: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Role</label>
              <select
                value={editForm.role}
                onChange={e => setEditForm(f => ({ ...f, role: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              >
                <option value="student">Student</option>
                <option value="club_manager">Club Manager</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Reset Password (Optional)</label>
              <input
                type="password"
                value={editForm.password}
                onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Leave blank to keep current"
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {editForm.role === 'club_manager' && (
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Linked Club</label>
              <select
                value={editForm.clubId}
                onChange={e => setEditForm(f => ({ ...f, clubId: e.target.value }))}
                className="w-full border border-border rounded-xl px-3.5 py-2 text-sm"
              >
                <option value="">No club linked</option>
                {clubs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEditUser(null)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={savingEdit} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
              {savingEdit ? 'Saving...' : 'Save User'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function ClubsPanel() {
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', college: 'ClubKit University', category: 'cultural', description: '', contactEmail: '' })
  const [creating, setCreating] = useState(false)
  const { showToast } = useToast()

  const loadClubs = useCallback(() => {
    setLoading(true)
    api.get('/clubs/admin')
      .then(res => setClubs(res.data.clubs || []))
      .catch(() => showToast('Failed to load clubs', 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  useEffect(() => { loadClubs() }, [loadClubs])

  const approveClub = async (id) => {
    try {
      await api.patch(`/clubs/${id}/approve`)
      showToast('Club approved and verified', 'success')
      loadClubs()
    } catch {
      showToast('Approval failed', 'error')
    }
  }

  const toggleStatus = async (club) => {
    try {
      await api.patch(`/clubs/${club._id}/status`, { isActive: !club.isActive })
      showToast(`Club ${!club.isActive ? 'activated' : 'disabled'}`, 'success')
      loadClubs()
    } catch {
      showToast('Action failed', 'error')
    }
  }

  const handleCreateClub = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      await api.post('/clubs', form)
      showToast(`Club "${form.name}" created`, 'success')
      setAddOpen(false)
      setForm({ name: '', college: 'ClubKit University', category: 'cultural', description: '', contactEmail: '' })
      loadClubs()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create club', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">Registered Campus Clubs</h2>
          <p className="text-sm text-muted">Approve society applications and monitor active status</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={loadClubs} className="p-2 border border-border bg-card rounded-xl hover:bg-surface text-muted">
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-forest"
          >
            <Plus size={15} /> Create Club
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading clubs..." />
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-mono text-muted uppercase bg-bg border-b border-border">
                <tr>
                  <th className="px-4 py-3">Club Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Manager</th>
                  <th className="px-4 py-3">Approval</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {clubs.map((c) => (
                  <tr key={c._id} className="hover:bg-bg/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-dark">{c.name}</p>
                      <p className="text-xs text-muted truncate max-w-xs">{c.description || 'No description'}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono capitalize text-muted">{c.category || 'other'}</td>
                    <td className="px-4 py-3 text-xs text-muted">{c.manager?.name || c.contactEmail || 'N/A'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                        c.isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {c.isApproved ? 'Approved' : 'Pending Review'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                        c.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {c.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {!c.isApproved && (
                          <button
                            type="button"
                            onClick={() => approveClub(c._id)}
                            className="text-xs bg-primary text-white px-2.5 py-1 rounded-lg font-semibold hover:bg-forest transition-colors"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleStatus(c)}
                          className="text-xs bg-bg border border-border px-2.5 py-1 rounded-lg font-semibold text-dark hover:bg-surface transition-colors"
                        >
                          {c.isActive ? 'Disable' : 'Enable'}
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

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Register Campus Club" size="md">
        <form onSubmit={handleCreateClub} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Club Name *</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full border border-border rounded-xl px-3.5 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">College *</label>
              <input required value={form.college} onChange={e => setForm(f => ({ ...f, college: e.target.value }))} className="w-full border border-border rounded-xl px-3.5 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-dark uppercase mb-1">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full border border-border rounded-xl px-3.5 py-2 text-sm capitalize">
                {['cultural', 'technical', 'sports', 'literary', 'social', 'other'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Contact Email</label>
            <input type="email" value={form.contactEmail} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} className="w-full border border-border rounded-xl px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-dark uppercase mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="w-full border border-border rounded-xl px-3.5 py-2 text-sm resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setAddOpen(false)} className="flex-1 border border-border py-2.5 rounded-xl text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={creating} className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
              {creating ? 'Creating...' : 'Create Club'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function EquipmentPanel() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [archiveTarget, setArchiveTarget] = useState(null)
  const { showToast } = useToast()

  const loadEquipment = useCallback(() => {
    setLoading(true)
    api.get('/equipment?limit=100')
      .then(res => setItems(res.data.equipment || []))
      .catch(() => showToast('Failed to load equipment', 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  useEffect(() => { loadEquipment() }, [loadEquipment])

  const deleteItem = async () => {
    if (!archiveTarget) return
    try {
      await api.delete(`/equipment/${archiveTarget._id}`)
      showToast('Equipment archived', 'success')
      setArchiveTarget(null)
      loadEquipment()
    } catch {
      showToast('Failed to archive item', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">Campus Equipment Catalog</h2>
          <p className="text-sm text-muted">Audit all assets registered across student societies</p>
        </div>
        <button type="button" onClick={loadEquipment} className="p-2 border border-border bg-card rounded-xl hover:bg-surface text-muted">
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading equipment..." />
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-mono text-muted uppercase bg-bg border-b border-border">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Owner Club</th>
                  <th className="px-4 py-3">Units</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((eq) => (
                  <tr key={eq._id} className="hover:bg-bg/50">
                    <td className="px-4 py-3 font-semibold text-dark">{eq.name}</td>
                    <td className="px-4 py-3 text-xs font-mono capitalize text-muted">{eq.category?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-xs text-muted">{eq.ownerClub?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs font-mono">{eq.availableQuantity}/{eq.quantity}</td>
                    <td className="px-4 py-3 text-xs capitalize text-muted">{eq.condition}</td>
                    <td className="px-4 py-3"><StatusBadge status={eq.availabilityStatus} /></td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setArchiveTarget(eq)}
                        className="text-xs text-danger hover:underline font-semibold"
                      >
                        Archive
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={!!archiveTarget} onClose={() => setArchiveTarget(null)} title="Archive Equipment Listing" size="sm">
        <p className="text-sm text-muted mb-5">Archive <strong className="text-dark">{archiveTarget?.name}</strong> from the campus catalog?</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => setArchiveTarget(null)} className="flex-1 border border-border py-2 rounded-xl text-sm font-semibold">Cancel</button>
          <button type="button" onClick={deleteItem} className="flex-1 bg-danger text-white py-2 rounded-xl text-sm font-semibold">Archive</button>
        </div>
      </Modal>
    </div>
  )
}

function BookingsPanel() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const { showToast } = useToast()

  const loadBookings = useCallback(() => {
    setLoading(true)
    const url = filter ? `/bookings/all?status=${filter}` : '/bookings/all'
    api.get(url)
      .then(res => setBookings(res.data.bookings || []))
      .catch(() => showToast('Failed to load bookings', 'error'))
      .finally(() => setLoading(false))
  }, [filter, showToast])

  useEffect(() => { loadBookings() }, [loadBookings])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">System-Wide Bookings</h2>
          <p className="text-sm text-muted">Complete audit trail of reservations, checkouts, and returns</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-sm bg-card border border-border rounded-xl px-3.5 py-2 focus:outline-none focus:border-primary"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="checked_out">Checked Out</option>
          <option value="returned">Returned</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState icon={Calendar} title="No bookings match this filter" />
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-mono text-muted uppercase bg-bg border-b border-border">
                <tr>
                  <th className="px-4 py-3">Equipment</th>
                  <th className="px-4 py-3">Requester</th>
                  <th className="px-4 py-3">Owner Club</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-bg/50">
                    <td className="px-4 py-3 font-semibold text-dark">{b.equipment?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs text-muted">{b.requester?.name || b.requester?.email || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs text-muted">{b.ownerClub?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs text-muted">{b.eventName || 'N/A'}</td>
                    <td className="px-4 py-3 text-xs font-mono text-muted">
                      {new Date(b.startDate).toLocaleDateString()} → {new Date(b.returnDate).toLocaleDateString()}
                    </td>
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

function ActivityPanel() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const loadLogs = useCallback(() => {
    setLoading(true)
    api.get('/analytics/activity?limit=50')
      .then(res => setLogs(res.data.logs || []))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadLogs() }, [loadLogs])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-dark tracking-tight">Audit &amp; Activity Log</h2>
          <p className="text-sm text-muted">Live database events recorded across users, clubs, bookings, and maintenance</p>
        </div>
        <button type="button" onClick={loadLogs} className="p-2 border border-border bg-card rounded-xl hover:bg-surface text-muted">
          <RefreshCw size={16} />
        </button>
      </div>

      {loading ? <LoadingSpinner text="Loading audit logs..." /> : logs.length === 0 ? (
        <EmptyState icon={Activity} title="No activity logs yet" />
      ) : (
        <div className="bg-card rounded-xl border border-border divide-y divide-border">
          {logs.map((log) => (
            <div key={log._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 text-sm">
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-mono font-semibold bg-surface text-dark px-2 py-0.5 rounded">
                      {log.action}
                    </span>
                    <span className="font-medium text-dark">{log.description}</span>
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    By {log.user?.name || 'System'} ({log.user?.email || 'automated'})
                  </p>
                </div>
              </div>
              <span className="text-xs text-muted font-mono flex-shrink-0">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingsPanel() {
  const { showToast } = useToast()
  const [form, setForm] = useState({
    campusName: '',
    maxBorrowDays: 7,
    escalationEmail: '',
    requireClubApproval: true,
    allowSameDayBooking: true
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/analytics/settings')
      .then(res => {
        if (res.data.settings) {
          setForm({
            campusName: res.data.settings.campusName || '',
            maxBorrowDays: res.data.settings.maxBorrowDays ?? 7,
            escalationEmail: res.data.settings.escalationEmail || '',
            requireClubApproval: res.data.settings.requireClubApproval ?? true,
            allowSameDayBooking: res.data.settings.allowSameDayBooking ?? true
          })
        }
      })
      .catch(() => showToast('Failed to load platform settings', 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await api.put('/analytics/settings', form)
      setForm({
        campusName: res.data.settings.campusName,
        maxBorrowDays: res.data.settings.maxBorrowDays,
        escalationEmail: res.data.settings.escalationEmail,
        requireClubApproval: res.data.settings.requireClubApproval,
        allowSameDayBooking: res.data.settings.allowSameDayBooking
      })
      showToast('Platform settings saved to database!', 'success')
    } catch {
      showToast('Failed to save settings', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading settings..." />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-dark tracking-tight">Campus Platform Settings</h2>
        <p className="text-sm text-muted">Configure institutional borrowing policies and escalation contacts</p>
      </div>
      <form onSubmit={handleSave} className="bg-card rounded-xl p-6 border border-border max-w-2xl space-y-4">
        <div>
          <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">Campus / University Name</label>
          <input
            type="text"
            required
            value={form.campusName}
            onChange={e => setForm(f => ({ ...f, campusName: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg/50 focus:bg-white focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">Maximum Consecutive Borrow Days</label>
          <input
            type="number"
            min={1}
            max={90}
            required
            value={form.maxBorrowDays}
            onChange={e => setForm(f => ({ ...f, maxBorrowDays: parseInt(e.target.value, 10) || 7 }))}
            className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg/50 focus:bg-white focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-mono font-semibold text-muted uppercase mb-1">Damage Dispute Escalation Email</label>
          <input
            type="email"
            required
            value={form.escalationEmail}
            onChange={e => setForm(f => ({ ...f, escalationEmail: e.target.value }))}
            className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg/50 focus:bg-white focus:outline-none focus:border-primary"
          />
        </div>

        <div className="pt-2 space-y-2.5">
          <label className="flex items-center gap-2.5 text-sm text-dark cursor-pointer">
            <input
              type="checkbox"
              checked={form.requireClubApproval}
              onChange={e => setForm(f => ({ ...f, requireClubApproval: e.target.checked }))}
              className="rounded border-border text-primary focus:ring-primary"
            />
            Require administrator verification before new clubs appear publicly
          </label>
          <label className="flex items-center gap-2.5 text-sm text-dark cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowSameDayBooking}
              onChange={e => setForm(f => ({ ...f, allowSameDayBooking: e.target.checked }))}
              className="rounded border-border text-primary focus:ring-primary"
            />
            Allow students to request same-day equipment pickups
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-primary text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-forest transition-colors disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </form>
    </div>
  )
}

export default function AdminDashboard() {
  const [active, setActive] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-bg flex">
      {mobileOpen && <div className="fixed inset-0 bg-dark/50 z-30 md:hidden" onClick={() => setMobileOpen(false)} />}
      <div className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static z-40 md:z-auto transition-transform duration-200`}>
        <Sidebar
          active={active}
          setActive={(k) => { setActive(k); setMobileOpen(false) }}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />
      </div>
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="md:hidden flex items-center justify-between px-4 h-14 bg-dark text-white border-b border-white/10">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <BrandLogo dark size="sm" />
          <span className="text-[11px] font-mono text-lime">Admin</span>
        </div>
        <div className="p-5 sm:p-8 max-w-6xl mx-auto">
          {active === 'overview' && <OverviewPanel setActive={setActive} />}
          {active === 'users' && <UsersPanel />}
          {active === 'clubs' && <ClubsPanel />}
          {active === 'equipment' && <EquipmentPanel />}
          {active === 'bookings' && <BookingsPanel />}
          {active === 'activity' && <ActivityPanel />}
          {active === 'settings' && <SettingsPanel />}
        </div>
      </main>
    </div>
  )
}
