import { useState } from 'react'

const STATUSES = ['APPLIED','INTERVIEWING','REJECTED','OFFER']

export default function JobCard({ job, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState(job.status)
  const [notes, setNotes] = useState(job.notes || '')

  async function save() {
    await onUpdate(job.id, { status, notes })
    setEditing(false)
  }

  return (
    <li className="job-card">
      <div style={{ flex: 1 }}>
        <div className="job-title">{job.company} — {job.title}</div>
        <div className="job-meta">
          <span>Status: {job.status}</span>
          {job.appliedAt && <span> · Applied: {new Date(job.appliedAt).toLocaleDateString()}</span>}
        </div>
        {editing ? (
          <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <textarea className="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              <button className="button" onClick={save}>Save</button>
              <button className="button" onClick={() => { setEditing(false); setStatus(job.status); setNotes(job.notes || '') }}>Cancel</button>
            </div>
          </div>
        ) : (
          job.notes ? <div className="job-notes">{job.notes}</div> : null
        )}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="button" onClick={() => setEditing((e) => !e)}>{editing ? 'Close' : 'Edit'}</button>
        <button className="button button-danger" onClick={onDelete}>Delete</button>
      </div>
    </li>
  )
}

