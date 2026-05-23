import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { API_URL } from '../context/AuthContext'

export default function Dashboard() {
  const { partner } = useAuth()
  const [stats, setStats] = useState(null)
  const [nurses, setNurses] = useState([])

  useEffect(() => {
    axios.get(`${API_URL}/partner/stats`).then(r => setStats(r.data)).catch(() => {})
    axios.get(`${API_URL}/nurses`).then(r => setNurses(r.data)).catch(() => {})
  }, [])

  const available = nurses.filter(n => n.status === 'available')
  const onJob = nurses.filter(n => n.status === 'on_job')

  return (
    <div className="container page">
      <div style={{ marginBottom: 24 }}>
        <div className="page-title">Good morning, {partner?.name} 👋</div>
        <div className="page-sub">Hyderabad Operations · {partner?.area} – {partner?.pincode}</div>
      </div>

      {stats && (
        <div className="stats">
          <div className="stat"><div className="stat-num">{stats.total_nurses}</div><div className="stat-label">Total Nurses</div></div>
          <div className="stat" style={{ borderLeftColor: 'var(--green)' }}><div className="stat-num" style={{ color: 'var(--green)' }}>{stats.available}</div><div className="stat-label">Available Now</div></div>
          <div className="stat" style={{ borderLeftColor: 'var(--orange)' }}><div className="stat-num" style={{ color: 'var(--orange)' }}>{stats.on_job}</div><div className="stat-label">On a Job</div></div>
          <div className="stat" style={{ borderLeftColor: 'var(--mint)' }}><div className="stat-num" style={{ color: 'var(--mint)' }}>{stats.completed_jobs}</div><div className="stat-label">Jobs Done</div></div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Available nurses */}
        <div className="card">
          <div className="card-title" style={{ color: 'var(--green)' }}>✅ Available ({available.length})</div>
          {available.length === 0 && <p style={{ color: 'var(--gray)', fontSize: 13 }}>No nurses available right now.</p>}
          {available.slice(0,4).map(n => (
            <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--lgray)' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--blue)', fontSize: 14 }}>
                {n.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{n.name}</div>
                <div style={{ fontSize: 12, color: 'var(--gray)' }}>{n.area} · {n.phone}</div>
              </div>
            </div>
          ))}
          <Link to="/nurses" style={{ display: 'block', marginTop: 12, fontSize: 13, color: 'var(--blue)', fontWeight: 600 }}>View all nurses →</Link>
        </div>

        {/* On job */}
        <div className="card">
          <div className="card-title" style={{ color: 'var(--orange)' }}>🟡 On a Job ({onJob.length})</div>
          {onJob.length === 0 && <p style={{ color: 'var(--gray)', fontSize: 13 }}>No active jobs right now.</p>}
          {onJob.slice(0,4).map(n => (
            <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--lgray)' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--orange)', fontSize: 14 }}>
                {n.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{n.name}</div>
                <div style={{ fontSize: 12, color: 'var(--gray)' }}>{n.area} · {n.phone}</div>
              </div>
            </div>
          ))}
          <Link to="/jobs" style={{ display: 'block', marginTop: 12, fontSize: 13, color: 'var(--blue)', fontWeight: 600 }}>View active jobs →</Link>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">Quick Actions</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/nurses" className="btn btn-primary">+ Add Nurse</Link>
          <Link to="/map" className="btn btn-outline">🗺 Live Map</Link>
          <Link to="/jobs" className="btn btn-mint">Assign Job</Link>
        </div>
      </div>
    </div>
  )
}
