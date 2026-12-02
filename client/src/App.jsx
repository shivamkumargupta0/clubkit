import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './components/Toast'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home'
import EquipmentPage from './pages/EquipmentPage'
import EquipmentDetail from './pages/EquipmentDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import StudentDashboard from './dashboards/StudentDashboard'
import ClubDashboard from './dashboards/ClubDashboard'
import AdminDashboard from './dashboards/AdminDashboard'

const FullPageLoader = () => (
  <div className="flex flex-col items-center justify-center h-screen bg-bg gap-3">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    <p className="text-xs font-mono text-muted">Loading workspace...</p>
  </div>
)

const ScrollManager = () => {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

const DashboardRouter = () => {
  const { user, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'super_admin') return <Navigate to="/admin" replace />
  if (user.role === 'club_manager') return <Navigate to="/club-dashboard" replace />
  return <Navigate to="/student-dashboard" replace />
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollManager />
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/equipment" element={<EquipmentPage />} />
              <Route path="/equipment/:id" element={<EquipmentDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
            <Route path="/dashboard" element={<DashboardRouter />} />
            <Route path="/student-dashboard/*" element={
              <ProtectedRoute roles={['student', 'club_manager', 'super_admin']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/club-dashboard/*" element={
              <ProtectedRoute roles={['club_manager', 'super_admin']}>
                <ClubDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/*" element={
              <ProtectedRoute roles={['super_admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
