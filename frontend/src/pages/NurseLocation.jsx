import React, { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../context/AuthContext'

export default function NurseLocation() {
  const { token } = useParams()
  const [nurse, setNurse] = useState(null)
  const [partner, setPartner] = useState(null)
  const [status, setStatus] = useState('idle') // idle, sharing, error, stopped
  const [error, setError] = useState('')
  const [coords, setCoords] = useState(null)
  const intervalRef = useRef(null)

  useEffect(() => {
    axios.get(`${API_URL}/location/nurse/${token}`)
      .then(r => { setNurse(r.data.nurse); setPartner(r.data.partner) })
      .catch(() => setError('Invalid link. Please ask your partner for a new link.'))
  }, [token])

  const sendLocation = (lat, lng) => {
    setCoords({ lat, lng })
    axios.post(`${API_URL}/location/update/${token}`, { lat, lng })
      .catch(() => {})
  }

  const startSharing = () => {
    if (!navigator.geolocation) {
      setError('Your phone does not support location sharing.')
      return
    }
    setStatus('sharing')
    // Send immediately
    navigator.geolocation.getCurrentPosition(
      pos => sendLocation(pos.coords.latitude, pos.coords.longitude),
      () => setError('Could not get location. Please allow location access.')
    )
    // Then every 30 seconds
    intervalRef.current = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        pos => sendLocation(pos.coords.latitude, pos.coords.longitude),
        () => {}
      )
    }, 30000)
  }

  const stopSharing = () => {
    clearInterval(intervalRef.current)
    setStatus('stopped')
  }

  useEffect(() => () => clearInterval(intervalRef.current), [])

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FEE2E2', padding: 24 }}>
      <div style={{ textAlign: 'center', maxWidth: 340 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>❌</div>
        <div style={{ fontWeight: 700, fontSize: 18, color: '#991B1B' }}>{error}</div>
      </div>
    </div>
  )

  if (!nurse) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 360, textAlign: 'center' }}>

        {/* Header */}
        <div style={{ fontSize: 24, fontWeight: 700, color: 'white', marginBottom: 4 }}>
          curalink<span style={{ color: 'var(--mint)' }}>plus</span>
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 32 }}>
          {partner?.name}
        </div>

        {/* Nurse info */}
        <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 24, color: 'white', margin: '0 auto 12px' }}>
            {nurse.name.charAt(0)}
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'white' }}>{nurse.name}</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
            {nurse.status === 'available' ? '✅ Available' : nurse.status === 'on_job' ? '🟡 On a Job' : '⏸ Offline'}
          </div>
        </div>

        {/* Status */}
        {status === 'idle' && (
          <div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 20, lineHeight: 1.6 }}>
              Your partner needs to see your live location to assign you nearby jobs quickly.
              Tap the button below to start sharing.
            </div>
            <button onClick={startSharing}
              style={{ width: '100%', padding: '16px', background: 'var(--mint)', color: 'white', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font)' }}>
              📍 Start Sharing Location
            </button>
          </div>
        )}

        {status === 'sharing' && (
          <div>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(2,195,154,0.2)', border: '3px solid var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', animation: 'pulse 2s infinite' }}>
              <div style={{ fontSize: 32 }}>📍</div>
            </div>
            <style>{`@keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--mint)', marginBottom: 8 }}>Sharing Live Location</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>Updates every 30 seconds</div>
            {coords && (
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginBottom: 20 }}>
                {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
              </div>
            )}
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 20 }}>
              Keep this page open while you're working.
            </div>
            <button onClick={stopSharing}
              style={{ padding: '12px 24px', background: 'rgba(239,68,68,0.2)', color: '#FDA4AF', border: '1.5px solid rgba(239,68,68,0.4)', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)' }}>
              Stop Sharing
            </button>
          </div>
        )}

        {status === 'stopped' && (
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.6)', marginBottom: 12 }}>Location sharing stopped</div>
            <button onClick={startSharing}
              style={{ width: '100%', padding: '16px', background: 'var(--mint)', color: 'white', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font)' }}>
              📍 Resume Sharing
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
