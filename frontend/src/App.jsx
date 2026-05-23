import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Nurses from './pages/Nurses'
import Map from './pages/Map'
import Jobs from './pages/Jobs'
import NurseLocation from './pages/NurseLocation'

function Protected({ children }) {
  const { partner, loading } = useAuth()
  if (loading) return <div className="spinner" />
  if (!partner) return <Navigate to="/login" />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/location/:token" element={<NurseLocation />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/*" element={
            <Protected>
              <Navbar />
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/nurses" element={<Nurses />} />
                <Route path="/map" element={<Map />} />
                <Route path="/jobs" element={<Jobs />} />
              </Routes>
            </Protected>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
