import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { API_URL } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', pincode: '500034', area: 'Panjagutta' })
  const [pincodes, setPincodes] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    axios.get(`${API_URL}/auth/pincodes`).then(r => setPincodes(r.data)).catch(() => {})
  }, [])

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('')
    try { await register(form); nav('/') }
    catch (err) { setError(err.response?.data?.error || 'Registration failed') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--light)', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--navy)' }}>curalink<span style={{ color: 'var(--mint)' }}>plus</span></div>
          <div style={{ fontSize: 14, color: 'var(--gray)', marginTop: 4 }}>Register your partner · Hyderabad only</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: 'var(--navy)' }}>Create Partner Account</div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Partner / Practice Name</label>
              <input className="form-control" placeholder="e.g. Hyderabad Home Nursing"
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" type="tel" placeholder="10-digit number"
                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Area / Pincode</label>
              <select className="form-control" value={form.pincode}
                onChange={e => {
                  const sel = pincodes.find(p => p.pincode === e.target.value)
                  setForm({...form, pincode: e.target.value, area: sel?.area_name || ''})
                }}>
                {pincodes.map(p => (
                  <option key={p.pincode} value={p.pincode}>{p.area_name} – {p.pincode}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Email (optional)</label>
              <input className="form-control" type="email" placeholder="partner@email.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="form-control" type="password" placeholder="Min 6 characters"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <button className="btn btn-primary btn-full" style={{ marginTop: 8 }} disabled={loading}>
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--gray)' }}>
            Already registered? <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
