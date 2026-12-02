import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('clubkit_token')
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

const PROTECTED_PREFIXES = ['/dashboard', '/student-dashboard', '/club-dashboard', '/admin']

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    const reqUrl = err.config?.url || ''
    const isAuthCall = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register') || reqUrl.includes('/auth/me')
    if (status === 401 && !isAuthCall) {
      localStorage.removeItem('clubkit_token')
      delete api.defaults.headers.common['Authorization']
      const path = window.location.pathname
      if (PROTECTED_PREFIXES.some(prefix => path.startsWith(prefix))) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
