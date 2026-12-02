import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, ArrowUpRight } from 'lucide-react'
import BrandLogo from './BrandLogo'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname, location.hash])

  const getDashboardPath = () => {
    if (!user) return '/login'
    if (user.role === 'super_admin') return '/admin'
    if (user.role === 'club_manager') return '/club-dashboard'
    return '/student-dashboard'
  }

  const getRoleLabel = (role) => {
    if (role === 'super_admin') return 'Administrator'
    if (role === 'club_manager') return 'Club Manager'
    return 'Student'
  }

  const navItems = [
    { label: 'Catalog', to: '/equipment', isRoute: true },
    { label: 'How Checkout Works', to: '/#workflow' },
    { label: 'Campus Clubs', to: '/#clubs' },
    { label: 'Guidelines', to: '/#guidelines' },
  ]

  return (
    <header className={`sticky top-0 z-50 transition-all duration-150 ${
      scrolled ? 'bg-white/95 backdrop-blur border-b border-border' : 'bg-bg/95 backdrop-blur border-b border-border/60'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="focus:outline-none">
              <BrandLogo />
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map(item => (
                item.isRoute ? (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    className={({ isActive }) =>
                      `px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        isActive ? 'text-primary bg-softGreen' : 'text-muted hover:text-dark hover:bg-surface/60'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap text-muted hover:text-dark hover:bg-surface/60 transition-colors"
                  >
                    {item.label}
                  </Link>
                )
              ))}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5" ref={menuRef}>
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary bg-softGreen hover:bg-primary hover:text-white px-3.5 py-2 rounded-lg transition-colors"
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(o => !o)}
                    className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg border border-border bg-white hover:border-dark/30 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-md bg-dark text-white flex items-center justify-center text-xs font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-left leading-tight">
                      <span className="block text-xs font-semibold text-dark">{user.name?.split(' ')[0]}</span>
                      <span className="block text-[10px] text-muted">{getRoleLabel(user.role)}</span>
                    </span>
                    <ChevronDown size={14} className="text-muted" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-lg border border-border py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-border">
                        <p className="text-xs font-semibold text-dark truncate">{user.name}</p>
                        <p className="text-[11px] text-muted truncate">{user.email}</p>
                      </div>
                      <Link
                        to={getDashboardPath()}
                        className="flex items-center justify-between px-3.5 py-2 text-sm text-dark hover:bg-bg transition-colors"
                      >
                        <span className="flex items-center gap-2"><LayoutDashboard size={15} /> Open Workspace</span>
                        <ArrowUpRight size={14} className="text-muted" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => { setUserMenuOpen(false); logout() }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-danger hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-dark px-3.5 py-2 rounded-lg hover:bg-surface transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-dark text-white px-4 py-2 rounded-lg hover:bg-forest transition-colors"
                >
                  Register Account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation"
            className="lg:hidden p-2 rounded-lg border border-border bg-white text-dark"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-border px-4 py-4 flex flex-col gap-2">
          {navItems.map(item => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium text-dark py-2 px-2 rounded-lg hover:bg-bg"
            >
              {item.label}
            </Link>
          ))}
          <hr className="border-border my-1" />
          {user ? (
            <>
              <Link
                to={getDashboardPath()}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-semibold text-primary py-2 px-2"
              >
                Open Dashboard ({user.name?.split(' ')[0]})
              </Link>
              <button
                type="button"
                onClick={() => { setMenuOpen(false); logout() }}
                className="text-sm font-medium text-danger text-left py-2 px-2"
              >
                Sign out
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-1">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center text-sm font-semibold border border-border py-2.5 rounded-lg text-dark"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center text-sm font-semibold bg-dark text-white py-2.5 rounded-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
