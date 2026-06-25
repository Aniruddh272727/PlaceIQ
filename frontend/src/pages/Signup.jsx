import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/UI'
import { LOGO_BASE64 } from '../assets/logo'

// ✅ FIX: Field is defined OUTSIDE Signup to prevent remount on every keypress
function Field({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.07em' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="field" />
    </div>
  )
}

function PwField({ label, value, onChange, showPw, togglePw }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.07em' }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input type={showPw ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)}
          placeholder="Min 6 characters" className="field" style={{ paddingRight: 48 }} />
        <button type="button" onClick={togglePw} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12 }}>
          {showPw ? 'hide' : 'show'}
        </button>
      </div>
    </div>
  )
}

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '', branch: '', college: '', targetRole: 'SDE', graduationYear: new Date().getFullYear() + 1 })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const { register } = useAuth()
  const nav = useNavigate()

  const set = k => v => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) { setError('Name, email, and password are required.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try { await register(form); nav('/dashboard') }
    catch (err) { setError(err.response?.data?.message || 'Registration failed. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', position: 'relative' }}>
      <div className="grid-bg" style={{ position: 'fixed', inset: 0, opacity: .5, pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', top: '15%', right: '10%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(99,102,241,.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 480, position: 'relative', zIndex: 1 }} className="animate-fadeUp">
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/"><img src={LOGO_BASE64} alt="PlaceIQ" style={{ height: 34, width: 'auto', marginBottom: 10 }} /></Link>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Start your placement intelligence journey.</p>
        </div>

        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, padding: 32, boxShadow: '0 24px 60px rgba(0,0,0,.4)' }}>
          <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 10, padding: 3, marginBottom: 26 }}>
            <Link to="/login"  style={{ flex: 1, padding: '8px 0', borderRadius: 8, color: 'var(--muted)', fontSize: 13, fontWeight: 400, textAlign: 'center' }}>Sign In</Link>
            <Link to="/signup" style={{ flex: 1, padding: '8px 0', borderRadius: 8, background: 'var(--bg2)', color: 'var(--text)', fontSize: 13, fontWeight: 600, textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,.3)' }}>Sign Up</Link>
          </div>

          <form onSubmit={handleSubmit}>
            <Field label="Full Name *"     value={form.name}       onChange={set('name')}       placeholder="Shreyas Mandem" />
            <Field label="Email Address *" value={form.email}      onChange={set('email')}      type="email" placeholder="you@college.edu" />
            <PwField label="Password *"    value={form.password}   onChange={set('password')}   showPw={showPw} togglePw={() => setShowPw(p => !p)} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Roll Number" value={form.rollNumber} onChange={set('rollNumber')} placeholder="24BCE0381" />
              <Field label="Branch"      value={form.branch}     onChange={set('branch')}     placeholder="B.Tech CSE" />
            </div>
            <Field label="College" value={form.college} onChange={set('college')} placeholder="VIT Vellore" />

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.07em' }}>Target Role</label>
              <select value={form.targetRole} onChange={e => set('targetRole')(e.target.value)} className="field">
                {['SDE','Full Stack','ML Engineer','Data Analyst','DevOps','Product Manager','Other'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>

            {error && (
              <div style={{ background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 9, padding: '10px 13px', marginBottom: 16, fontSize: 13, color: 'var(--red)' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? .7 : 1 }}>
              {loading ? <><Spinner size={16} /> Creating account...</> : 'Create Free Account'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--cyan)', fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
