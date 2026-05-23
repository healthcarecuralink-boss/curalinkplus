import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || '/api'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [partner, setPartner] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('clp_token')
    const stored = localStorage.getItem('clp_partner')
    if (token && stored) {
      setPartner(JSON.parse(stored))
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    setLoading(false)
  }, [])

  const login = async (phone, password) => {
    const res = await axios.post(`${API}/auth/login`, { phone, password })
    const { token, partner } = res.data
    localStorage.setItem('clp_token', token)
    localStorage.setItem('clp_partner', JSON.stringify(partner))
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setPartner(partner)
    return partner
  }

  const register = async (data) => {
    const res = await axios.post(`${API}/auth/register`, data)
    const { token, partner } = res.data
    localStorage.setItem('clp_token', token)
    localStorage.setItem('clp_partner', JSON.stringify(partner))
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setPartner(partner)
    return partner
  }

  const logout = () => {
    localStorage.removeItem('clp_token')
    localStorage.removeItem('clp_partner')
    delete axios.defaults.headers.common['Authorization']
    setPartner(null)
  }

  return (
    <AuthContext.Provider value={{ partner, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export const API_URL = import.meta.env.VITE_API_URL || '/api'
