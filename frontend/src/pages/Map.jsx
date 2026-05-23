import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import { API_URL } from '../context/AuthContext'

// Hyderabad center
const HYD_CENTER = [17.3850, 78.4867]

// ETA calculator (straight line, ~20km/h avg in Hyderabad traffic)
function calcETA(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  const minutes = Math.round((dist / 20) * 60)
  return { dist: dist.toFixed(1), minutes }
}

export default function MapPage() {
  const [nurses, setNurses] = useState([])
  const [selected, setSelected] = useState(null)
  const [patientLat, setPatientLat] = useState('')
  const [patientLng, setPatientLng] = useState('')
  const [etaResults, setEtaResults] = useState([])
  const mapRef = useRef(null)
  const leafletMap = useRef(null)
  const markersRef = useRef([])

  useEffect(() => {
    axios.get(`${API_URL}/nurses`).then(r => setNurses(r.data))
    const interval = setInterval(() => {
      axios.get(`${API_URL}/nurses`).then(r => setNurses(r.data))
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return
    const L = window.L
    if (!L) return

    const map = L.map(mapRef.current).setView(HYD_CENTER, 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)
    leafletMap.current = map
  }, [])

  useEffect(() => {
    const L = window.L
    if (!L || !leafletMap.current) return

    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    nurses.forEach(n => {
      if (!n.current_lat || !n.current_lng) return
      const color = n.status === 'available' ? '#10B981' : n.status === 'on_job' ? '#F59E0B' : '#94A3B8'
      const icon = L.divIcon({
        html: `<div style="background:${color};width:36px;height:36px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:white;box-shadow:0 2px 8px rgba(0,0,0,0.3)">${n.name.charAt(0)}</div>`,
        iconSize: [36, 36], iconAnchor: [18, 18], className: ''
      })
      const marker = L.marker([n.current_lat, n.current_lng], { icon })
        .addTo(leafletMap.current)
        .bindPopup(`<b>${n.name}</b><br>${n.status}<br>${n.area}<br>📞 ${n.phone}`)
        .on('click', () => setSelected(n))
      markersRef.current.push(marker)
    })
  }, [nurses])

  const calcAllETAs = () => {
    if (!patientLat || !patientLng) return
    const results = nurses
      .filter(n => n.current_lat && n.current_lng)
      .map(n => ({ ...n, ...calcETA(n.current_lat, n.current_lng, parseFloat(patientLat), parseFloat(patientLng)) }))
      .sort((a, b) => a.minutes - b.minutes)
    setEtaResults(results)
  }

  const withLocation = nurses.filter(n => n.current_lat)
  const withoutLocation = nurses.filter(n => !n.current_lat)

  return (
    <div className="container page">
      <div style={{ marginBottom: 20 }}>
        <div className="page-title">Live Map</div>
        <div className="page-sub">{withLocation.length} nurses sharing location · refreshes every 15s</div>
      </div>

      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, alignItems: 'start' }}>
        <div>
          <div className="map-wrap" ref={mapRef} />
          {withoutLocation.length > 0 && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: '#FEF3C7', borderRadius: 8, fontSize: 13, color: '#92400E' }}>
              ⚠️ {withoutLocation.length} nurse(s) haven't shared location yet: {withoutLocation.map(n => n.name).join(', ')}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Legend */}
          <div className="card">
            <div className="card-title">Status</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['#10B981','Available'],['#F59E0B','On a Job'],['#94A3B8','Offline']].map(([c,l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', background: c }} />
                  {l}
                </div>
              ))}
            </div>
          </div>

          {/* ETA Calculator */}
          <div className="card">
            <div className="card-title">⏱ ETA Calculator</div>
            <div style={{ fontSize: 12, color: 'var(--gray)', marginBottom: 10 }}>Enter patient coordinates to find closest nurse</div>
            <div className="form-group">
              <label>Patient Latitude</label>
              <input className="form-control" placeholder="e.g. 17.4123" value={patientLat} onChange={e => setPatientLat(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Patient Longitude</label>
              <input className="form-control" placeholder="e.g. 78.4123" value={patientLng} onChange={e => setPatientLng(e.target.value)} />
            </div>
            <button className="btn btn-primary btn-full btn-sm" onClick={calcAllETAs}>Calculate ETAs</button>
            {etaResults.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {etaResults.map((n, i) => (
                  <div key={n.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--lgray)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{i === 0 ? '🥇 ' : ''}{n.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--gray)' }}>{n.dist} km away</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: i === 0 ? 'var(--green)' : 'var(--text)' }}>~{n.minutes} min</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected nurse */}
          {selected && (
            <div className="card" style={{ borderTop: '3px solid var(--blue)' }}>
              <div className="card-title">{selected.name}</div>
              <div style={{ fontSize: 13, color: 'var(--gray)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span>📞 {selected.phone}</span>
                <span>📍 {selected.area}</span>
                <span className={`badge badge-${selected.status}`} style={{ display: 'inline-block', marginTop: 4 }}>{selected.status}</span>
              </div>
              {selected.equipment?.length > 0 && (
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--gray)' }}>🏥 {selected.equipment.join(', ')}</div>
              )}
              <button className="btn btn-sm btn-outline" style={{ marginTop: 10 }} onClick={() => setSelected(null)}>Close</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
