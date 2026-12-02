import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronDown, Package } from 'lucide-react'
import api from '../services/api'
import EquipmentCard from '../components/EquipmentCard'
import EmptyState from '../components/EmptyState'

const CATEGORIES = ['all', 'audio', 'photography', 'lighting', 'stage_decoration', 'projectors', 'sports', 'furniture', 'miscellaneous']
const CONDITIONS = ['all', 'excellent', 'good', 'fair', 'needs_repair']
const AVAILABILITIES = ['all', 'available', 'unavailable', 'maintenance']
const SORTS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'az', label: 'Name: A → Z' },
  { value: 'za', label: 'Name: Z → A' },
]

const SkeletonCard = () => (
  <div className="bg-card rounded-xl border border-border overflow-hidden animate-pulse">
    <div className="h-48 bg-surface" />
    <div className="p-4 space-y-2.5">
      <div className="h-4 bg-surface rounded w-3/4" />
      <div className="h-3 bg-surface rounded w-1/2" />
      <div className="h-3 bg-surface rounded w-full mt-3" />
    </div>
  </div>
)

export default function EquipmentPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [equipment, setEquipment] = useState([])
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const LIMIT = 12

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || 'all')
  const [availability, setAvailability] = useState(searchParams.get('availability') || 'all')
  const [condition, setCondition] = useState(searchParams.get('condition') || 'all')
  const [ownerClub, setOwnerClub] = useState(searchParams.get('ownerClub') || 'all')
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    api.get('/clubs')
      .then(res => setClubs(res.data.clubs || []))
      .catch(() => setClubs([]))
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const next = new URLSearchParams()
    if (debouncedSearch) next.set('search', debouncedSearch)
    if (category !== 'all') next.set('category', category)
    if (availability !== 'all') next.set('availability', availability)
    if (condition !== 'all') next.set('condition', condition)
    if (ownerClub !== 'all') next.set('ownerClub', ownerClub)
    if (sort !== 'newest') next.set('sort', sort)
    setSearchParams(next, { replace: true })
  }, [debouncedSearch, category, availability, condition, ownerClub, sort, setSearchParams])

  const fetchEquipment = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ page, limit: LIMIT, sort })
    if (debouncedSearch.trim()) params.append('search', debouncedSearch.trim())
    if (category !== 'all') params.append('category', category)
    if (availability !== 'all') params.append('availabilityStatus', availability)
    if (condition !== 'all') params.append('condition', condition)
    if (ownerClub !== 'all') params.append('ownerClub', ownerClub)

    api.get(`/equipment?${params.toString()}`)
      .then(res => {
        setEquipment(res.data.equipment || [])
        setTotal(res.data.total ?? 0)
      })
      .catch(() => {
        setEquipment([])
        setTotal(0)
      })
      .finally(() => setLoading(false))
  }, [debouncedSearch, category, availability, condition, ownerClub, sort, page])

  useEffect(() => {
    fetchEquipment()
  }, [fetchEquipment])

  const clearFilters = () => {
    setSearchInput('')
    setDebouncedSearch('')
    setCategory('all')
    setAvailability('all')
    setCondition('all')
    setOwnerClub('all')
    setSort('newest')
    setPage(1)
  }

  const hasFilters = debouncedSearch || category !== 'all' || availability !== 'all' || condition !== 'all' || ownerClub !== 'all'
  const totalPages = Math.max(1, Math.ceil(total / LIMIT))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-border">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-primary mb-1">Equipment Registry</p>
          <h1 className="text-3xl font-extrabold text-dark tracking-tight">Campus Gear Catalog</h1>
        </div>
        <p className="text-sm font-mono text-muted tabular-nums">
          {loading ? 'Loading inventory...' : `${total} item${total !== 1 ? 's' : ''} matched`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <button
            type="button"
            className="lg:hidden w-full flex items-center justify-between p-3 bg-card border border-border rounded-xl mb-3"
            onClick={() => setFilterOpen(o => !o)}
          >
            <span className="flex items-center gap-2 font-semibold text-sm text-dark">
              <SlidersHorizontal size={16} /> Filter &amp; Sort
            </span>
            <ChevronDown size={16} className={`transition-transform ${filterOpen ? 'rotate-180' : ''}`} />
          </button>

          <div className={`${filterOpen ? 'block' : 'hidden'} lg:block`}>
            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div>
                <label className="text-[11px] font-mono font-semibold text-muted uppercase tracking-wider mb-1.5 block">Search</label>
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    placeholder="Name, room, keyword..."
                    className="w-full pl-9 pr-3 py-2 bg-bg/50 border border-border rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-muted uppercase tracking-wider mb-1.5 block">Category</label>
                <select
                  value={category}
                  onChange={e => { setCategory(e.target.value); setPage(1) }}
                  className="w-full bg-bg/50 border border-border rounded-lg px-3 py-2 text-sm capitalize focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c === 'all' ? 'All Categories' : c.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-muted uppercase tracking-wider mb-1.5 block">Owning Club</label>
                <select
                  value={ownerClub}
                  onChange={e => { setOwnerClub(e.target.value); setPage(1) }}
                  className="w-full bg-bg/50 border border-border rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  <option value="all">All Campus Clubs</option>
                  {clubs.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-muted uppercase tracking-wider mb-1.5 block">Availability</label>
                <select
                  value={availability}
                  onChange={e => { setAvailability(e.target.value); setPage(1) }}
                  className="w-full bg-bg/50 border border-border rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  {AVAILABILITIES.map(a => (
                    <option key={a} value={a}>{a === 'all' ? 'Any Status' : a.charAt(0).toUpperCase() + a.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-muted uppercase tracking-wider mb-1.5 block">Condition</label>
                <select
                  value={condition}
                  onChange={e => { setCondition(e.target.value); setPage(1) }}
                  className="w-full bg-bg/50 border border-border rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  {CONDITIONS.map(c => (
                    <option key={c} value={c}>
                      {c === 'all' ? 'Any Condition' : c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono font-semibold text-muted uppercase tracking-wider mb-1.5 block">Sort Order</label>
                <select
                  value={sort}
                  onChange={e => { setSort(e.target.value); setPage(1) }}
                  className="w-full bg-bg/50 border border-border rounded-lg px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25"
                >
                  {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-danger border border-danger/30 py-2 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <X size={14} /> Reset Filters
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <main className="flex-1">
          {loading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : equipment.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No matching equipment"
              description="Try clearing a filter or searching a different keyword."
              actionLabel="Clear All Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {equipment.map(eq => <EquipmentCard key={eq._id} equipment={eq} />)}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-4 py-2 text-sm font-medium bg-card border border-border rounded-lg disabled:opacity-40 hover:border-dark transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-mono text-muted">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 text-sm font-medium bg-card border border-border rounded-lg disabled:opacity-40 hover:border-dark transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
