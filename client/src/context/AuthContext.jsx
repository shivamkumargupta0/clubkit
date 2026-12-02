import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('clubkit_token')
    if (!token) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const res = await api.get('/auth/me')
      setUser(res.data.user)
      return res.data.user
    } catch {
      localStorage.removeItem('clubkit_token')
      delete api.defaults.headers.common['Authorization']
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', {
      email: email.trim().toLowerCase(),
      password
    })
    const { token, user: loggedInUser } = res.data
    localStorage.setItem('clubkit_token', token)
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser(loggedInUser)
    return loggedInUser
  }

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload)
    const { token, user: createdUser } = res.data
    if (token && createdUser) {
      localStorage.setItem('clubkit_token', token)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      setUser(createdUser)
    }
    return res.data
  }

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {})
    localStorage.removeItem('clubkit_token')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
    window.location.href = '/'
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
