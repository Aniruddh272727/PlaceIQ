import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GradText, Spinner } from '../components/UI'
import { LOGO_BASE64 } from '../assets/logo'

export default function Login() {
  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const { login } = useAuth()
  const nav = useNavigate()

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Both fields are required.'); return }
    setLoading(true)
    try {
      await login(form.email, form.password)
      nav('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally { setLoading(false) }
  }

  const fillDemo = () => setForm({ email: 'demo@placeiq.app', password: 'demo123456' })

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', position: 'relative' }}>
      {/* BG */}
      <div className="grid-bg" style={{ position: 'fixed', inset: 0, opacity: .6, pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 300, background: 'radial-gradient(ellipse, rgba(0,229,255,.04) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }} className="animate-fadeUp">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/">
            <img src={LOGO_BASE64} alt="PlaceIQ" style={{ height: 34, width: 'auto', marginBottom: 12 }} />
          </Link>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Welcome back. Your journey continues.</p>
        </div>

        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, padding: 32, boxShadow: '0 24px 60px rgba(0,0,0,.4)' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 10, padding: 3, marginBottom: 28 }}>
            <Link to="/login" style={{ flex: 1, padding: '8px 0', borderRadius: 8, background: 'var(--bg2)', color: 'var(--text)', fontSize: 13, fontWeight: 600, textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,.3)' }}>Sign In</Link>
            <Link to="/signup" style={{ flex: 1, padding: '8px 0', borderRadius: 8, color: 'var(--muted)', fontSize: 13, fontWeight: 400, textAlign: 'center' }}>Sign Up</Link>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.07em' }}>Email Address</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="you@college.edu" className="field" autoComplete="email" />
            </div>

            <div style={{ marginBottom: 8 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.07em' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)}
                  placeholder="••••••••" className="field" style={{ paddingRight: 48 }} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted)', fontSize: 12, cursor: 'pointer' }}>
                  {showPw ? 'hide' : 'show'}
                </button>
              </div>
            </div>

            <div style={{ textAlign: 'right', marginBottom: 20 }}>
              <span style={{ fontSize: 12, color: 'var(--cyan)', cursor: 'pointer' }}>Forgot password?</span>
            </div>

            {error && (
              <div style={{ background: 'rgba(248,113,113,.08)', border: '1px solid rgba(248,113,113,.2)', borderRadius: 9, padding: '10px 13px', marginBottom: 16, fontSize: 13, color: 'var(--red)' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? .7 : 1 }}>
              {loading ? <><Spinner size={16} /> Signing in...</> : 'Sign In to Dashboard'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--cyan)', fontWeight: 600 }}>Sign up free</Link>
          </div>

          {/* Demo credentials */}
          <div onClick={fillDemo} style={{ marginTop: 16, padding: '11px 14px', background: 'rgba(0,229,255,.04)', border: '1px solid rgba(0,229,255,.1)', borderRadius: 10, cursor: 'pointer', transition: 'background .2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,229,255,.07)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,229,255,.04)'}>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 3 }}>✦ Click to fill demo credentials</div>
            <div style={{ fontSize: 12, color: 'var(--cyan)', fontFamily: 'var(--mono)' }}>demo@placeiq.app · demo123456</div>
          </div>
        </div>
      </div>
    </div>
  )
}
