import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Workshop } from './types'

export default function Admin() {
  const nav = useNavigate()
  const isAdmin = localStorage.getItem("role") === "admin"
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [venue, setVenue] = useState('')
  const [workshops, setWorkshops] = useState<Workshop[]>(() => JSON.parse(localStorage.getItem('workshops') || '[]'))

  const create = () => {
    if (!title || !date) return alert('Title aur Date bharo')
    const w: Workshop = { id: Date.now().toString(), title, date, venue, isOpen : true } as Workshop
    const all = [...workshops, w]
    localStorage.setItem('workshops', JSON.stringify(all))
    setWorkshops(all)
    setTitle(''); setDate(''); setVenue('')
    alert('Workshop ban gaya!')
  }

  if (!isAdmin) return <div>Only Admin can access</div>

  return (
    <div style={{ maxWidth: 600, margin: '30px auto', fontFamily: 'sans-serif' }}>
      <button onClick={() => nav('/')}>Back</button>
      <h2>Create Workshop</h2>
      <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} style={{ display: 'block', width: '100%', padding: 10, marginBottom: 10 }} />
      <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ display: 'block', width: '100%', padding: 10, marginBottom: 10 }} />
      <input placeholder="Venue" value={venue} onChange={e => setVenue(e.target.value)} style={{ display: 'block', width: '100%', padding: 10, marginBottom: 10 }} />
      <button onClick={create} style={{ padding: '10px 20px' }}>Create</button>
      <h3>All Workshops: {workshops.length}</h3>
      {workshops.map(w => <div key={w.id}>{w.title} - {w.date}</div>)}
    </div>
  )
}
