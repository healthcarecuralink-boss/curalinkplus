import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { partner, logout } = useAuth()
  const loc = useLocation()
  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/nurses', label: 'My Nurses' },
    { to: '/map', label: 'Live Map' },
    { to: '/jobs', label: 'Active Jobs' },
  ]
  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <div className="navbar-brand">curalink<span>plus</span></div>
        <span className="navbar-sub">partner ops · Hyderabad</span>
      </div>
      <div className="nav-links">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`nav-link ${loc.pathname === l.to ? 'active' : ''}`}>{l.label}</Link>
        ))}
        {partner && <>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>{partner.name}</span>
          <button className="nav-logout" onClick={logout}>Logout</button>
        </>}
      </div>
    </nav>
  )
}
