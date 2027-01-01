import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { btn, input } from "../components/ui";
export default function Home() {
  const nav = useNavigate()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  return (
    <div style={{ maxWidth: 450, margin: '40px auto', fontFamily: 'sans-serif', padding: 20, border: '1px solid #ddd', borderRadius: 12 }}>
      <h2>Workshop Certificate System</h2>
      <p>Admin Login </p>
      
      <input placeholder="Email" value={user} onChange={e => setUser(e.target.value)} style={input} />
      <input placeholder="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} style={input} />
      <button style={btn} onClick={async () => {
  try {
    const cred = await signInWithEmailAndPassword(auth, user, pass);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
localStorage.setItem("role", snap.data()?.role || "student");

    
    nav('/admin');
  } catch (e) {
    alert('Invalid email or password');
  }
}}>Login</button>
    </div>
  )
}