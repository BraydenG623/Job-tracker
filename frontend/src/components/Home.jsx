import { useEffect, useMemo, useState } from 'react'
import './Home.css'
import { jobsApi } from '../api'
import JobCard from './jobCard'

const STATUSES = ['APPLIED','INTERVIEWING','REJECTED','OFFER']

export default function Home() {
  const [jobs, setJobs] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    company: '',
    title: '',
    status: 'APPLIED',
    appliedAt: '',
    notes: '',
  })

  const filteredJobs = useMemo(() => {
    if (!filter) return jobs
    return jobs.filter((j) => j.status === filter)
  }, [jobs, filter])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function loadJobs() {
    setLoading(true); setError('')
    try {
      const data = await jobsApi.list({ status: filter || undefined })
      setJobs(data)
    } catch (err) {
      setError(err?.message || 'Failed to load jobs')
    } finally { setLoading(false) }
  }

  useEffect(() => { loadJobs() }, [filter])

  async function handleAddJob(e) {
    e.preventDefault()
    if (!form.company || !form.title) return
    try {
      setError('')
      const payload = {
        company: form.company.trim(),
        title: form.title.trim(),
        status: form.status,
        appliedAt: form.appliedAt || null,
        notes: form.notes.trim() || null,
      }
      const created = await jobsApi.create(payload)
      setJobs((prev) => [created, ...prev])
      setForm({ company: '', title: '', status: 'APPLIED', appliedAt: '', notes: '' })
    } catch (err) {
      setError(err?.message || 'Failed to create job')
    }
  }

  function handleDelete(id) {
    const prev = jobs
    setJobs((list) => list.filter((j) => j.id === id ? false : true))
    jobsApi.remove(id).catch(() => setJobs(prev))
  }

  async function handleUpdate(id, patch) {
    try {
      setError('')
      const updated = await jobsApi.update(id, patch)
      setJobs((list) => list.map((j) => (j.id === updated.id ? updated : j)))
    } catch (err) {
      setError(err?.message || 'Failed to update job')
    }
  }

  return (
    <div className="home-container">
      <h1 className="home-title">Job Tracker</h1>
      <p className="home-subtitle">Add, view, filter, and manage your applications.</p>

      <section className="card">
        <h2 className="section-title">Add Job</h2>
        <form onSubmit={handleAddJob} className="form">
          <div className="grid-two">
            <input name="company" placeholder="Company" value={form.company} onChange={handleChange} required className="input" />
            <input name="title" placeholder="Job title" value={form.title} onChange={handleChange} required className="input" />
          </div>
          <div className="grid-two">
            <select name="status" value={form.status} onChange={handleChange} className="input">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="date" name="appliedAt" value={form.appliedAt} onChange={handleChange} className="input" />
          </div>
          <textarea name="notes" placeholder="Notes (optional)" value={form.notes} onChange={handleChange} rows={3} className="textarea" />
          <div className="actions"><button type="submit" className="button">Add Job</button></div>
        </form>
      </section>

      <section className="list-header">
        <h2 className="section-title" style={{ margin: 0 }}>Jobs</h2>
        <div className="filter">
          <label htmlFor="statusFilter" className="label">Filter:</label>
          <select id="statusFilter" value={filter} onChange={(e) => setFilter(e.target.value)} className="input">
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="loading">Loading…</div>}

      <ul className="job-list">
        {filteredJobs.length === 0 && (
          <li className="empty-hint">No jobs yet. Add your first one above.</li>
        )}
        {filteredJobs.map((job) => (
          <JobCard key={job.id} job={job} onDelete={() => handleDelete(job.id)} onUpdate={handleUpdate} />
        ))}
      </ul>
    </div>
  )
}
