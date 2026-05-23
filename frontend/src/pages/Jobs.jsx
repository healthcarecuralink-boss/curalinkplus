import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../context/AuthContext'

const SERVICES = ['nurse','injection','attendant','physiotherapy','dressing','iv_care']
const HYD_AREAS = [
  {pincode:'500001',area:'Abids'},{pincode:'500003',area:'Secunderabad'},{pincode:'500004',area:'Begumpet'},
  {pincode:'500007',area:'Ameerpet'},{pincode:'500016',area:'Somajiguda'},{pincode:'500018',area:'Jubilee Hills'},
  {pincode:'500033',area:'Banjara Hills'},{pincode:'500034',area:'Panjagutta'},{pincode:'500038',area:'Madhapur'},
  {pincode:'500049',area:'Gachibowli'},{pincode:'500050',area:'Kondapur'},{pincode:'500072',area:'Kukatpally'},
]

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [nurses, setNurses] = useState([])
  const [showAssign, setShowAssign] = useState(false)
  const [form, setForm] = useState({ nurse_id: '', patient_name: '', patient_address: '', patient_pincode: '500034', service_type: 'nurse', estimated_minutes: 30 })

  const fetch = () => {
    axios.get(`${API_URL}/partner/jobs`).then(r => setJobs(r.data)).catch(() => {})
    axios.get(`${API_URL}/nurses`).then(r => setNurses(r.data)).catch(() => {})
  }
  useEffect(() => { fetch() }, [])

  const assign = async (e) => {
    e.preventDefault()
    await axios.post(`${API_URL}/partner/assign`, form)
    setShowAssign(false)
    fetch()
  }

  const complete = async (id) => {
    await axios.patch(`${API_URL}/partner/jobs/${id}/complete`)
    fetch()
  }

  const available = nurses.filter(n => n.status === 'available')

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div className="page-title">Active Jobs</div>
          <div className="page-sub">{jobs.length} ongoing jobs</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAssign(true)}>+ Assign Job</button>
      </div>

      {jobs.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>No active jobs right now</div>
          <div style={{ color: 'var(--gray)', fontSize: 14, marginTop: 8, marginBottom: 20 }}>Assign a job to one of your available nurses.</div>
          <button className="btn btn-primary" onClick={() => setShowAssign(true)}>+ Assign Job</button>
        </div>
      )}

      {jobs.map(j => (
        <div key={j.id} className="card" style={{ marginBottom: 12, borderLeft: '4px solid var(--orange)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)', textTransform: 'capitalize' }}>{j.service_type}</div>
              <div style={{ fontSize: 13, color: 'var(--gray)', marginTop: 4, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <span>👤 Patient: {j.patient_name}</span>
                <span>📍 {j.patient_address} – {j.patient_pincode}</span>
                <span>🧑‍⚕️ {j.nurse_name} ({j.nurse_phone})</span>
                <span>⏱ Est. {j.estimated_minutes} min</span>
                <span>🕐 {new Date(j.assigned_at).toLocaleTimeString()}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="badge badge-on_job">{j.status}</span>
              <button className="btn btn-mint btn-sm" onClick={() => complete(j.id)}>✓ Mark Complete</button>
            </div>
          </div>
        </div>
      ))}

      {showAssign && (
        <div className="modal-bg" onClick={e => e.target === e.currentTarget && setShowAssign(false)}>
          <div className="modal">
            <div className="modal-title">Assign Job</div>
            <div className="modal-sub">Assign a patient request to an available nurse</div>
            {available.length === 0 && <div className="alert alert-error">No available nurses right now.</div>}
            <form onSubmit={assign}>
              <div className="form-group">
                <label>Select Nurse</label>
                <select className="form-control" value={form.nurse_id} onChange={e => setForm({...form, nurse_id: e.target.value})} required>
                  <option value="">-- Select nurse --</option>
                  {available.map(n => <option key={n.id} value={n.id}>{n.name} – {n.area}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Patient Name</label>
                <input className="form-control" placeholder="Patient's name" value={form.patient_name} onChange={e => setForm({...form, patient_name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Patient Address</label>
                <textarea className="form-control" rows={2} placeholder="Full address" value={form.patient_address} onChange={e => setForm({...form, patient_address: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Patient Area</label>
                <select className="form-control" value={form.patient_pincode} onChange={e => setForm({...form, patient_pincode: e.target.value})}>
                  {HYD_AREAS.map(p => <option key={p.pincode} value={p.pincode}>{p.area} – {p.pincode}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Service Type</label>
                <select className="form-control" value={form.service_type} onChange={e => setForm({...form, service_type: e.target.value})}>
                  {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Estimated Duration (minutes)</label>
                <input className="form-control" type="number" min={10} max={240} value={form.estimated_minutes} onChange={e => setForm({...form, estimated_minutes: parseInt(e.target.value)})} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowAssign(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={available.length === 0}>Assign Job</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
