import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../context/AuthContext'

const SERVICES = ['nurse','injection','attendant','physiotherapy','dressing','iv_care']
const EQUIPMENT = ['BP monitor','Glucometer','Pulse oximeter','Stethoscope','Wound dressing kit','IV cannula','Injection supplies','Catheter kit','Nebulizer','Oxygen cylinder']
const HYD_AREAS = [
  {pincode:'500001',area:'Abids'},{pincode:'500003',area:'Secunderabad'},{pincode:'500004',area:'Begumpet'},
  {pincode:'500007',area:'Ameerpet'},{pincode:'500016',area:'Somajiguda'},{pincode:'500018',area:'Jubilee Hills'},
  {pincode:'500033',area:'Banjara Hills'},{pincode:'500034',area:'Panjagutta'},{pincode:'500038',area:'Madhapur'},
  {pincode:'500049',area:'Gachibowli'},{pincode:'500050',area:'Kondapur'},{pincode:'500072',area:'Kukatpally'},
  {pincode:'500081',area:'KPHB'},{pincode:'500082',area:'Miyapur'},{pincode:'500084',area:'Manikonda'},
  {pincode:'500032',area:'Himayatnagar'},{pincode:'500029',area:'Nampally'}
]

const FRONT = import.meta.env.VITE_FRONTEND_URL || window.location.origin

export default function Nurses() {
  const [nurses, setNurses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [equipModal, setEquipModal] = useState(null)
  const [copied, setCopied] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', pincode: '500034', area: 'Panjagutta', services: ['nurse'], equipment: [] })

  const fetch = () => {
    axios.get(`${API_URL}/nurses`).then(r => setNurses(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { fetch() }, [])

  const addNurse = async (e) => {
    e.preventDefault()
    await axios.post(`${API_URL}/nurses`, form)
    setShowAdd(false)
    setForm({ name: '', phone: '', pincode: '500034', area: 'Panjagutta', services: ['nurse'], equipment: [] })
    fetch()
  }

  const toggleService = (s) => setForm(f => ({ ...f, services: f.services.includes(s) ? f.services.filter(x => x !== s) : [...f.services, s] }))

  const updateStatus = async (id, status) => {
    await axios.patch(`${API_URL}/nurses/${id}/status`, { status })
    fetch()
  }

  const saveEquipment = async (id, equipment) => {
    await axios.patch(`${API_URL}/nurses/${id}/equipment`, { equipment })
    setEquipModal(null)
    fetch()
  }

  const deleteNurse = async (id) => {
    if (!confirm('Remove this nurse?')) return
    await axios.delete(`${API_URL}/nurses/${id}`)
    fetch()
  }

  const copyLink = (token) => {
    const link = `${FRONT}/location/${token}`
    navigator.clipboard.writeText(link)
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  if (loading) return <div className="spinner" />

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div className="page-title">My Nurses</div>
          <div className="page-sub">{nurses.length} nurses registered · Hyderabad</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Nurse</button>
      </div>

      {nurses.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>👩‍⚕️</div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>No nurses yet</div>
          <div style={{ color: 'var(--gray)', fontSize: 14, marginBottom: 20 }}>Add your first nurse to start tracking their location and jobs.</div>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add First Nurse</button>
        </div>
      )}

      {nurses.map(n => (
        <div key={n.id} className="nurse-card">
          <div className="nurse-avatar">{n.name.charAt(0)}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div className="nurse-name">{n.name}</div>
                <div className="nurse-meta">
                  <span>📞 {n.phone}</span>
                  <span>📍 {n.area} – {n.pincode}</span>
                  {n.last_location_update && <span>🟢 Last seen {new Date(n.last_location_update).toLocaleTimeString()}</span>}
                  {!n.current_lat && <span style={{ color: 'var(--orange)' }}>📡 Location not shared yet</span>}
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap' }}>
                  {(n.services || []).map(s => <span key={s} className="chip">{s}</span>)}
                </div>
                {(n.equipment || []).length > 0 && (
                  <div style={{ marginTop: 4, fontSize: 12, color: 'var(--gray)' }}>
                    🏥 {(n.equipment || []).join(', ')}
                  </div>
                )}
              </div>
              <span className={`badge badge-${n.status}`}>{n.status.replace('_',' ')}</span>
            </div>

            {/* Location share link */}
            <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--light)', borderRadius: 8, border: '1px dashed var(--blue)' }}>
              <div style={{ fontSize: 11, color: 'var(--gray)', marginBottom: 4, fontWeight: 600 }}>📲 NURSE LOCATION LINK — Send this to {n.name.split(' ')[0]}</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--blue)', flex: 1, wordBreak: 'break-all' }}>
                  {FRONT}/location/{n.location_token}
                </div>
                <button className="btn btn-sm btn-primary" onClick={() => copyLink(n.location_token)}>
                  {copied === n.location_token ? '✓ Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="nurse-actions">
              {n.status !== 'available' && <button className="btn btn-sm btn-mint" onClick={() => updateStatus(n.id, 'available')}>Set Available</button>}
              {n.status !== 'on_job' && <button className="btn btn-sm btn-outline" onClick={() => updateStatus(n.id, 'on_job')}>Set On Job</button>}
              {n.status !== 'offline' && <button className="btn btn-sm" style={{ background: 'var(--lgray)', color: 'var(--gray)' }} onClick={() => updateStatus(n.id, 'offline')}>Set Offline</button>}
              <button className="btn btn-sm btn-outline" onClick={() => setEquipModal(n)}>🏥 Equipment</button>
              <button className="btn btn-sm btn-danger" onClick={() => deleteNurse(n.id)}>Remove</button>
            </div>
          </div>
        </div>
      ))}

      {/* Add nurse modal */}
      {showAdd && (
        <div className="modal-bg" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal">
            <div className="modal-title">Add Nurse</div>
            <div className="modal-sub">Add a nurse to your team</div>
            <form onSubmit={addNurse}>
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" placeholder="Nurse's full name"
                  value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Phone (WhatsApp)</label>
                <input className="form-control" type="tel" placeholder="10-digit number"
                  value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Area / Pincode</label>
                <select className="form-control" value={form.pincode}
                  onChange={e => {
                    const sel = HYD_AREAS.find(p => p.pincode === e.target.value)
                    setForm({...form, pincode: e.target.value, area: sel?.area || ''})
                  }}>
                  {HYD_AREAS.map(p => <option key={p.pincode} value={p.pincode}>{p.area} – {p.pincode}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Services</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {SERVICES.map(s => (
                    <button key={s} type="button" className="btn btn-sm"
                      style={{ background: form.services.includes(s) ? 'var(--blue)' : 'var(--light)', color: form.services.includes(s) ? 'white' : 'var(--gray)', border: '1.5px solid var(--lgray)' }}
                      onClick={() => toggleService(s)}>{s}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add Nurse</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Equipment modal */}
      {equipModal && (
        <EquipmentModal nurse={equipModal} onClose={() => setEquipModal(null)} onSave={saveEquipment} />
      )}
    </div>
  )
}

function EquipmentModal({ nurse, onClose, onSave }) {
  const [selected, setSelected] = useState(nurse.equipment || [])
  const toggle = (e) => setSelected(s => s.includes(e) ? s.filter(x => x !== e) : [...s, e])
  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Equipment — {nurse.name}</div>
        <div className="modal-sub">Select what this nurse is currently carrying</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {EQUIPMENT.map(e => (
            <label key={e} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: `1.5px solid ${selected.includes(e) ? 'var(--blue)' : 'var(--lgray)'}`, borderRadius: 8, cursor: 'pointer', background: selected.includes(e) ? 'var(--light)' : 'white' }}>
              <input type="checkbox" checked={selected.includes(e)} onChange={() => toggle(e)} style={{ width: 16, height: 16 }} />
              <span style={{ fontSize: 14 }}>{e}</span>
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => onSave(nurse.id, selected)}>Save Equipment</button>
        </div>
      </div>
    </div>
  )
}
