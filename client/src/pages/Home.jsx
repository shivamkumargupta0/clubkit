import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, ArrowRight, ArrowUpRight, MapPin, Building2,
  ClipboardCheck, ShieldAlert, CalendarClock, Package
} from 'lucide-react'
import api from '../services/api'
import EquipmentCard from '../components/EquipmentCard'

const CATEGORY_LINKS = [
  { key: 'audio', label: 'Audio & PA' },
  { key: 'photography', label: 'Cameras & Optics' },
  { key: 'lighting', label: 'Stage Lighting' },
  { key: 'projectors', label: 'Projectors' },
  { key: 'stage_decoration', label: 'Staging & Decor' },
  { key: 'furniture', label: 'Event Furniture' },
  { key: 'miscellaneous', label: 'Electronics & Kits' },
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

export default function Home() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [featured, setFeatured] = useState([])
  const [clubs, setClubs] = useState([])
  const [stats, setStats] = useState(null)
  const [loadingFeatured, setLoadingFeatured] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/equipment?limit=6&availabilityStatus=available').catch(() => ({ data: { equipment: [] } })),
      api.get('/clubs').catch(() => ({ data: { clubs: [] } })),
      api.get('/analytics/public').catch(() => ({ data: { stats: null } }))
    ]).then(([eqRes, clubRes, statsRes]) => {
      setFeatured(eqRes.data.equipment || [])
      setClubs(clubRes.data.clubs || [])
      setStats(statsRes.data.stats || null)
    }).finally(() => setLoadingFeatured(false))
  }, [])

  const handleHeroSearch = (e) => {
    e.preventDefault()
    const q = searchTerm.trim()
    navigate(q ? `/equipment?search=${encodeURIComponent(q)}` : '/equipment')
  }

  const spotlightItems = featured.slice(0, 3)

  return (
    <div className="bg-bg">
      {/* ── HERO & LIVE INVENTORY PREVIEW ─────────────────────────────────────────── */}
      <section className="border-b border-border bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-primary bg-softGreen border border-primary/20 px-3 py-1.5 rounded-full mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              {stats
                ? `${stats.availableUnits} units ready across ${stats.activeClubs} recognized clubs`
                : 'Campus Equipment & Asset Registry'}
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-dark tracking-tight leading-[1.08] mb-5">
              Borrow event equipment from fellow campus clubs—with full accountability.
            </h1>

            <p className="text-muted text-base sm:text-lg leading-relaxed max-w-2xl mb-7">
              Stop paying external rental deposits or hunting through chat groups. Check live gear availability across societies, book dates cleanly, and sign off condition at pickup and return.
            </p>

            {/* Instant Search Bar */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl mb-6">
              <div className="relative flex-1">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search DSLR camera, PA speaker, projector, Arduino..."
                  className="w-full bg-white border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-dark placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 rounded-xl hover:bg-forest transition-colors whitespace-nowrap"
              >
                Search Inventory <ArrowRight size={16} />
              </button>
            </form>

            {/* Quick Category Jump */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-muted mr-1">Filter:</span>
              {CATEGORY_LINKS.slice(0, 5).map(cat => (
                <Link
                  key={cat.key}
                  to={`/equipment?category=${cat.key}`}
                  className="text-xs font-medium text-dark bg-white border border-border hover:border-primary/50 hover:bg-softGreen px-3 py-1.5 rounded-lg transition-colors"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Live Gear Shelf Preview */}
          <div className="lg:col-span-5">
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-border">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-muted">Available Today</p>
                  <p className="text-sm font-bold text-dark">Live Society Inventory</p>
                </div>
                <Link to="/equipment" className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
                  Full catalog <ArrowUpRight size={13} />
                </Link>
              </div>

              {loadingFeatured ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 rounded-xl bg-surface animate-pulse" />
                  ))}
                </div>
              ) : spotlightItems.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted">
                  Catalog listings will appear here once clubs publish inventory.
                </div>
              ) : (
                <div className="space-y-3">
                  {spotlightItems.map(item => (
                    <Link
                      key={item._id}
                      to={`/equipment/${item._id}`}
                      className="group flex items-center gap-3.5 p-2.5 rounded-xl border border-border/80 bg-bg/50 hover:bg-softGreen/50 hover:border-primary/30 transition-all"
                    >
                      <div className="w-16 h-16 rounded-lg bg-surface overflow-hidden flex-shrink-0 border border-border flex items-center justify-center">
                        {item.images?.length > 0 ? (
                          <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={20} className="text-muted" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-dark truncate group-hover:text-primary transition-colors">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {item.ownerClub?.name || 'Campus Club'} · {item.location}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                            {item.availableQuantity}/{item.quantity} ready
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight size={16} className="text-muted group-hover:text-primary flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              )}

              {stats && (
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border text-center">
                  <div className="bg-bg rounded-lg py-2 px-1">
                    <p className="text-base font-extrabold text-dark tabular-nums">{stats.totalItems}</p>
                    <p className="text-[11px] text-muted">Listings</p>
                  </div>
                  <div className="bg-bg rounded-lg py-2 px-1">
                    <p className="text-base font-extrabold text-dark tabular-nums">{stats.activeClubs}</p>
                    <p className="text-[11px] text-muted">Clubs</p>
                  </div>
                  <div className="bg-bg rounded-lg py-2 px-1">
                    <p className="text-base font-extrabold text-dark tabular-nums">{stats.totalBookings}</p>
                    <p className="text-[11px] text-muted">Loans Logged</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED CATALOG GRID ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-primary mb-1">Campus Inventory</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">Ready for Reservation</h2>
          </div>
          <Link
            to="/equipment"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-dark border border-border bg-white px-4 py-2 rounded-xl hover:border-primary hover:text-primary transition-colors self-start sm:self-auto"
          >
            Browse all equipment <ArrowRight size={15} />
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : featured.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-10 text-center">
            <p className="font-semibold text-dark mb-1">No equipment currently listed as available</p>
            <p className="text-sm text-muted mb-4">Check the full catalog to see reserved or maintenance items.</p>
            <Link to="/equipment" className="inline-flex items-center gap-1.5 text-sm font-semibold bg-primary text-white px-4 py-2 rounded-lg">
              View Catalog
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map(eq => <EquipmentCard key={eq._id} equipment={eq} />)}
          </div>
        )}
      </section>

      {/* ── PARTICIPATING CLUBS DIRECTORY ─────────────────────────────────────────── */}
      <section id="clubs" className="border-y border-border bg-white/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-primary mb-1">Verified Societies</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">Participating Campus Clubs</h2>
            </div>
            <Link to="/register" className="text-sm font-semibold text-primary hover:underline">
              Register a new club →
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {clubs.map(club => (
              <div key={club._id} className="bg-card border border-border rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-surface text-dark">
                      <Building2 size={12} className="text-primary" /> {club.category}
                    </span>
                    <span className="text-xs font-mono text-muted tabular-nums">
                      {club.equipmentCount ?? 0} items · {club.totalUnits ?? 0} units
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-dark mb-1.5">{club.name}</h3>
                  <p className="text-sm text-muted leading-relaxed line-clamp-3">
                    {club.description || 'Verified campus club sharing equipment across recognized student events.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-muted truncate">Lead: {club.manager?.name || 'Club Manager'}</span>
                  <Link
                    to={`/equipment?ownerClub=${club._id}`}
                    className="font-semibold text-primary hover:text-forest inline-flex items-center gap-1 flex-shrink-0"
                  >
                    View gear <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHECKOUT WORKFLOW LEDGER ──────────────────────────────────────────────── */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-wider text-primary mb-1">Operations Protocol</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-dark tracking-tight">How Campus Gear Checkout Works</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: 'STEP 01',
              title: 'Check overlap & submit request',
              desc: 'Pick your pickup and return dates on any item page. ClubKit blocks conflicting quantities automatically before notifying the owning club lead.'
            },
            {
              step: 'STEP 02',
              title: 'Approval & physical handover',
              desc: 'The club manager reviews your event purpose, approves the request, and records checkout when your team collects the gear from the storage room.'
            },
            {
              step: 'STEP 03',
              title: 'Return condition inspection',
              desc: 'At return, the manager verifies item condition (Excellent, Good, Fair, or Damaged) and logs notes so deposits and maintenance stay transparent.'
            }
          ].map(item => (
            <div key={item.step} className="border-t-2 border-dark pt-5">
              <span className="text-xs font-mono font-semibold text-primary tracking-wider">{item.step}</span>
              <h3 className="text-lg font-bold text-dark mt-2 mb-2">{item.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── GUIDELINES & GOVERNANCE ───────────────────────────────────────────────── */}
      <section id="guidelines" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-mono uppercase tracking-wider text-primary">Institutional Governance</p>
            <h2 className="text-2xl font-extrabold text-dark tracking-tight">Clear accountability for borrowers and club treasurers.</h2>
            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div className="space-y-1">
                <CalendarClock size={18} className="text-primary" />
                <p className="text-sm font-bold text-dark">7-Day Standard Window</p>
                <p className="text-xs text-muted">Standard borrow period unless extended by Student Affairs.</p>
              </div>
              <div className="space-y-1">
                <ClipboardCheck size={18} className="text-primary" />
                <p className="text-sm font-bold text-dark">Condition Sign-Off</p>
                <p className="text-xs text-muted">Every return captures state &amp; damage notes into the audit log.</p>
              </div>
              <div className="space-y-1">
                <ShieldAlert size={18} className="text-primary" />
                <p className="text-sm font-bold text-dark">Maintenance Lock</p>
                <p className="text-xs text-muted">Flagged items auto-pause reservations until repairs clear.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-forest text-white rounded-xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-lime mb-2">Ready to reserve or list gear?</p>
              <p className="text-lg font-bold leading-snug mb-4">
                Sign in with your campus credentials or register a club inventory workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 bg-lime text-dark font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-white transition-colors"
              >
                Create Account <ArrowRight size={15} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 border border-white/25 text-white font-semibold text-sm px-4 py-2.5 rounded-lg hover:bg-white/10 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
