import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from "./firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc } from 'firebase/firestore';
import { jsPDF } from 'jspdf'
import { db } from "./firebase";
import type { Workshop } from "./types";
import { input, btn } from "./components/ui";
import Home from "./pages/home";
import { collection, addDoc } from "firebase/firestore";


function ProtectedAdmin() {
  const [status, setStatus] = useState<'loading'|'yes'|'no'>('loading')
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (!u) return setStatus('no')
      const snap = await getDoc(doc(db, "users", u.uid));
localStorage.setItem("role", snap.data()?.role || "student");
setStatus('yes')
    
    })
  }, [])
  if (status === 'loading') return <div style={{padding:30}}>Checking login...</div>
  if (status === 'no') return <Navigate to="/" replace />
  return <Admin />
}
function Admin() {
  const nav = useNavigate()
  const isAdmin = localStorage.getItem("role") === "admin";
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [venue, setVenue] = useState('')
  const [workshops, setWorkshops] = useState<Workshop[]>(() => JSON.parse(localStorage.getItem('workshops') || '[]'))
  const create = () => {
    if (!title || !date) return alert('Title aur Date bharo')
    const w: Workshop = { id: Date.now().toString(), title, date, venue , isOpen: true}
    const all = [...workshops, w]
    localStorage.setItem('workshops', JSON.stringify(all))
    setWorkshops(all); setTitle(''); setDate(''); setVenue(''); alert('Workshop is!')
  }
  return (
    <div style={{ maxWidth: 600, margin: '30px auto', fontFamily: 'sans-serif', padding: 20 }}>
      {isAdmin && (
<>
      <h2>Create Workshop</h2>
      <input placeholder="Workshop Title - ex: React Workshop" value={title} onChange={e => setTitle(e.target.value)} style={input} />
      <input type="date" value={date} onChange={e => setDate(e.target.value)} style={input} />
      <input placeholder="Venue" value={venue} onChange={e => setVenue(e.target.value)} style={input} />
      <button style={btn} onClick={create}>Create Workshop + Generate Link</button>
      </>
)}
      <h3 style={{ marginTop: 30 }}>your Workshops:</h3>
      {workshops.map(w => (
        <div key={w.id} style={{ border: '1px solid #ddd', padding: 15, borderRadius: 10, marginBottom: 10 }}>
          <b>{w.title}</b> - {w.date} - {w.venue}<br />
          <p>Student Link:</p>
          <code style={{ background: '#eee', padding: 5 }}>{window.location.origin}/form/{w.id}</code><br /><br />
          <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/form/${w.id}`); alert('Link is copied!') }}>Copy Link</button>
          <button style={{ marginLeft: 10 }} onClick={() => nav(`/form/${w.id}`)}>open form</button>
          <button style={{ marginLeft: 10 }} onClick={() => { const updated = workshops.map(x => x.id === w.id ? { ...x, isOpen: !x.isOpen } : x); setWorkshops(updated); localStorage.setItem('workshops', JSON.stringify(updated)); }}>{w.isOpen === false ? 'Turn ON' : 'Turn OFF'}</button>
        </div>
      ))}
            ))
      <br /><button onClick={async () => { await signOut(auth); nav('/') }}>Logout</button>
    </div>
  )
}
function StudentForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const workshops: Workshop[] = JSON.parse(localStorage.getItem('workshops') || '[]')
  const w = workshops.find(x => x.id === id)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [college, setCollege] = useState('')
  const [feedback, setFeedback] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  if (!w) return <div style={{ padding: 30 }}>Workshop not found. please take link from admin.</div>
  if (w.isOpen === false) return <div style={{ padding: 30, textAlign: 'center', fontFamily: 'sans-serif' }}><h2>This form is closed</h2><p>Please contact admin.</p></div>
  return (
    <div style={{ maxWidth: 500, margin: '30px auto', fontFamily: 'sans-serif', padding: 20, border: '1px solid #ddd', borderRadius: 12 }}>
      <h2>{w.title}</h2>
      <p>{w.date} | {w.venue}</p>
      <h3>Feedback Form</h3>
      <input placeholder="Student Name" value={name} onChange={e => setName(e.target.value)} style={input} />
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={input} />
      <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} style={input} />
      <input placeholder="College" value={college} onChange={e => setCollege(e.target.value)} style={input} />
      <textarea placeholder="Feedback likho..." value={feedback} onChange={e => setFeedback(e.target.value)} style={{ ...input, height: 80 }} />
      {!otpSent ? (
        <button style={btn} onClick={() => { if (!name || !email) return alert('fill name and email'); setOtpSent(true); alert('Demo OTP: 123456') }}>Send OTP</button>
      ) : (
        <>
          <p style={{ background: '#fff3cd', padding: 10 }}>OTP for demo: <b>123456</b></p>
          <input placeholder="OTP likho - 123456" value={otp} onChange={e => setOtp(e.target.value)} style={input} />
          <button style={btn} onClick={async () => { if (otp !== '123456') return alert('Galat OTP!'); await addDoc(collection(db, "feedbacks"), { name, email, phone, college, workshop: w.title, date: w.date }); localStorage.setItem('lastCert', JSON.stringify({ name, email, phone, college, workshop: w.title, date: w.date })); nav('/certificate') }}>Verify OTP & Submit Feedback</button>
        </>
      )}
    </div>
  )
}

function Certificate() {
  const data = JSON.parse(localStorage.getItem('lastCert') || '{}')
  const download = () => {
    const doc = new jsPDF({ orientation: 'landscape' })
    doc.setFontSize(28); doc.text('Certificate of Participation', 70, 40)
    doc.setFontSize(16); doc.text('This is to certify that', 110, 70)
    doc.setFontSize(24); doc.text(data.name || 'Student', 110, 90)
    doc.setFontSize(16); doc.text(`has successfully participated in ${data.workshop || 'Workshop'}`, 70, 110)
    doc.text(`on ${data.date || ''} | College: ${data.college || ''}`, 70, 130)
    doc.save(`${data.name}-certificate.pdf`)
  }
  return (
    <>
    <h2 style={{ textAlign: 'center' }}>Thank You! Your feedback has been submitted.</h2>
    <div style={{ maxWidth: 750, margin: '30px auto', fontFamily: 'Georgia, serif', textAlign: 'center', padding: 40, border: '8px double #b8860b', borderRadius: 16, backgroundColor: '#fffdf5', boxShadow: '0 0 20px rgba(0,0,0,0.15)' }}>
     
      <h1 style={{ color: 'black' }}>Certificate of Participation</h1>
      <p>This is to certify that</p>
      <h2 style={{ color: 'black' }}>{data.name}</h2>
      <p>has successfully participated in <b>{data.workshop}</b></p>
      <p>Date: {data.date} | College: {data.college}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40, paddingTop: 10 }}><p style={{ borderTop: '1px solid #333', paddingTop: 5 }}>Organizer Signature</p><p style={{ borderTop: '1px solid #333', paddingTop: 5 }}>Principal Signature</p></div>
      <button style={btn} onClick={download}>Download PDF Certificate</button>
      <br /><br />
      <p style={{ color: 'green' }}>Email / WhatsApp: pdf download in demo mode.</p>
      <Link to="/">go to home</Link>
    </div>
    </>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<ProtectedAdmin />} />
        <Route path="/form/:id" element={<StudentForm />} />
        <Route path="/certificate" element={<Certificate />} />
      </Routes>
    </BrowserRouter>
    )
} 