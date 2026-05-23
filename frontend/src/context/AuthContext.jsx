import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || '/api'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [agency, setAgency] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('clp_token')
    const stored = localStorage.getItem('clp_agency')
    if (token && stored) {
      setAgency(JSON.parse(stored))
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    setLoading(false)
  }, [])

  const login = async (phone, password) => {
    const res = await axios.post(`${API}/auth/login`, { phone, password })
    const { token, agency } = res.data
    localStorage.setItem('clp_token', token)
    localStorage.setItem('clp_agency', JSON.stringify(agency))
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setAgency(agency)
    return agency
  }

  const register = async (data) => {
    const res = await axios.post(`${API}/auth/register`, data)
    const { token, agency } = res.data
    localStorage.setItem('clp_token', token)
    localStorage.setItem('clp_agency', JSON.stringify(agency))
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setAgency(agency)
    return agency
  }

  const logout = () => {
    localStorage.removeItem('clp_token')
    localStorage.removeItem('clp_agency')
    delete axios.defaults.headers.common['Authorization']
    setAgency(null)
  }

  return (
    <AuthContext.Provider value={{ agency, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export const API_URL = import.meta.env.VITE_API_URL || '/api'
