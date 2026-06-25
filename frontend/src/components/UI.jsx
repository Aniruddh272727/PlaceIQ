import { useEffect, useState } from 'react'

/* ── GradText ── */
export const GradText = ({ children, g = 'var(--grad)', style = {} }) => (
  <span style={{ background: g, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', ...style }}>
    {children}
  </span>
)

/* ── Badge ── */
const BADGE_COLORS = {
  cyan:   { bg: 'rgba(0,229,255,.08)',   text: '#00e5ff', border: 'rgba(0,229,255,.2)'   },
  purple: { bg: 'rgba(167,139,250,.08)', text: '#a78bfa', border: 'rgba(167,139,250,.2)' },
  green:  { bg: 'rgba(16,185,129,.08)',  text: '#10b981', border: 'rgba(16,185,129,.2)'  },
  amber:  { bg: 'rgba(251,191,36,.08)',  text: '#fbbf24', border: 'rgba(251,191,36,.2)'  },
  pink:   { bg: 'rgba(244,114,182,.08)', text: '#f472b6', border: 'rgba(244,114,182,.2)' },
  red:    { bg: 'rgba(248,113,113,.08)', text: '#f87171', border: 'rgba(248,113,113,.2)' },
  blue:   { bg: 'rgba(96,165,250,.08)',  text: '#60a5fa', border: 'rgba(96,165,250,.2)'  },
}
export const Badge = ({ children, color = 'cyan', style = {} }) => {
  const c = BADGE_COLORS[color] || BADGE_COLORS.cyan
  return (
    <span className="badge" style={{ background: c.bg, color: c.text, borderColor: c.border, ...style }}>
      {children}
    </span>
  )
}

/* ── Spinner ── */
export const Spinner = ({ size = 18, color = '#00e5ff' }) => (
  <div style={{ width: size, height: size, border: `2px solid rgba(255,255,255,.15)`, borderTop: `2px solid ${color}`, borderRadius: '50%', animation: 'spin .8s linear infinite', flexShrink: 0 }} />
)

/* ── Card ── */
export const Card = ({ children, style = {}, glow = false, gradient = false, className = '' }) => (
  <div className={`card ${glow ? 'card-glow' : ''} ${className}`}
    style={{ background: gradient ? 'linear-gradient(145deg,var(--bg2),#0c0e1c)' : undefined, ...style }}>
    {children}
  </div>
)

/* ── Circular Progress ── */
export const CircularProgress = ({ value = 0, size = 90, strokeWidth = 8, color = '#00e5ff', label, sublabel }) => {
  const r    = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(100, value) / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth={strokeWidth} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.3s cubic-bezier(.22,1,.36,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {label  && <div style={{ fontSize: size > 80 ? 20 : 15, fontWeight: 800, color: 'var(--text)', lineHeight: 1, fontFamily: 'var(--mono)' }}>{label}</div>}
        {sublabel && <div style={{ fontSize: 9, color: 'var(--muted2)', marginTop: 2 }}>{sublabel}</div>}
      </div>
    </div>
  )
}

/* ── Score Bar ── */
export const ScoreBar = ({ label, value = 0, color = 'linear-gradient(90deg,#00e5ff,#22d3ee)' }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
      <span style={{ fontSize: 12, color: 'var(--muted2)' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--mono)' }}>{value}/100</span>
    </div>
    <div className="score-track">
      <div className="score-fill" style={{ width: `${value}%`, background: color }} />
    </div>
  </div>
)

/* ── Modal ── */
export const Modal = ({ title, onClose, children, width = 500 }) => (
  <div
    style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
    onClick={e => e.target === e.currentTarget && onClose()}
  >
    <div className="animate-modalIn" style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 20, padding: 28, width: '100%', maxWidth: width, maxHeight: '85vh', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 22, lineHeight: 1, padding: '0 4px' }}>×</button>
      </div>
      {children}
    </div>
  </div>
)

/* ── FormField ── */
export const FormField = ({ label, value, onChange, type = 'text', options, placeholder, required = false }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted2)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.07em' }}>{label}{required && <span style={{ color: 'var(--red)' }}> *</span>}</label>}
    {options ? (
      <select value={value} onChange={e => onChange(e.target.value)} className="field">
        {options.map(o => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    ) : (
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="field" required={required} />
    )}
  </div>
)

/* ── Animated counter ── */
export const AnimCounter = ({ to = 0, duration = 1200, suffix = '' }) => {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const step = to / (duration / 16)
    const t = setInterval(() => { start += step; if (start >= to) { setVal(to); clearInterval(t) } else setVal(Math.floor(start)) }, 16)
    return () => clearInterval(t)
  }, [to])
  return <span>{val}{suffix}</span>
}

/* ── Empty State ── */
export const EmptyState = ({ icon = '◈', title, desc, action, onAction }) => (
  <div style={{ textAlign: 'center', padding: '48px 24px' }}>
    <div style={{ fontSize: 40, marginBottom: 16, opacity: .3 }}>{icon}</div>
    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{title}</div>
    {desc && <div style={{ fontSize: 13, color: 'var(--muted2)', marginBottom: 20, maxWidth: 320, margin: '0 auto 20px' }}>{desc}</div>}
    {action && <button onClick={onAction} className="btn-primary" style={{ padding: '9px 20px', fontSize: 13 }}>{action}</button>}
  </div>
)
