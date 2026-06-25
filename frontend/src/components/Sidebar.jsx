import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { LOGO_BASE64 } from '../assets/logo'

const NAV = [
  { id:'overview',   label:'Dashboard',    group:'Overview',      icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity=".8"/><rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity=".4"/><rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity=".4"/><rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity=".4"/></svg> },
  { id:'progress',   label:'Progress',     group:'Overview',      icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/><path d="M8 5v3l2 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> },
  { id:'dsa',        label:'DSA Tracker',  group:'Modules',       icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><path d="M3 5h10M3 8h7M3 11h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><rect x="1" y="1.5" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.2"/></svg> },
  { id:'projects',   label:'Projects',     group:'Modules',       icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><path d="M2 12L6 4l4 5 2-3 2 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { id:'resume',     label:'Resume',       group:'Modules',       icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><path d="M4 2h8a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.2"/><path d="M5.5 6h5M5.5 8.5h5M5.5 11h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> },
  { id:'interviews', label:'Interviews',   group:'Modules',       icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2"/><path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> },
  { id:'ai',         label:'AI Insights',  group:'Intelligence',  icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><path d="M8 1.5C4.5 1.5 2 4 2 7c0 2 1 3.5 2.5 4.5L4 14h8l-.5-2.5C13 10.5 14 9 14 7c0-3-2.5-5.5-6-5.5z" stroke="currentColor" strokeWidth="1.2"/></svg> },
  { id:'roadmap',    label:'Roadmap',      group:'Intelligence',  icon:<svg className="nav-icon" viewBox="0 0 16 16" fill="none"><path d="M2 14V6l6-4 6 4v8" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/><rect x="5.5" y="9" width="5" height="5" rx=".5" stroke="currentColor" strokeWidth="1.2"/></svg> },
]

const PROGRESS_ALIAS = { progress: 'overview' }

export default function Sidebar({ active, setActive }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()

  const handleLogout = () => { logout(); nav('/') }
  const groups = [...new Set(NAV.map(n => n.group))]
  const initials = user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'U'

  return (
    <div style={{ width:220, minWidth:220, background:'var(--bg2)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Logo */}
      <div style={{ padding:'20px 18px 16px', borderBottom:'1px solid var(--border)' }}>
        <img src={LOGO_BASE64} alt="PlaceIQ" style={{ height:28, width:'auto' }} />
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'10px 0', overflowY:'auto' }}>
        {groups.map(group => (
          <div key={group}>
            <div style={{ padding:'8px 14px 4px', fontSize:9, letterSpacing:'.12em', color:'var(--muted)', textTransform:'uppercase', fontWeight:600 }}>{group}</div>
            {NAV.filter(n => n.group === group).map(item => {
              const isActive = active === item.id || (item.id === 'overview' && active === 'progress')
              return (
                <button key={item.id}
                  onClick={() => setActive(PROGRESS_ALIAS[item.id] || item.id)}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  style={{ borderLeft: isActive ? '2px solid var(--cyan)' : '2px solid transparent' }}>
                  <span style={{ flexShrink:0, opacity:.8 }}>{item.icon}</span>
                  {item.label}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User chip */}
      <div style={{ padding:'14px 16px', borderTop:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', background:'var(--surface)', borderRadius:10, border:'1px solid var(--border)' }}>
          <div style={{ width:28, height:28, borderRadius:8, background:'var(--grad)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:600, color:'#fff', flexShrink:0 }}>
            {initials}
          </div>
          <div style={{ overflow:'hidden', flex:1 }}>
            <div style={{ fontSize:12, fontWeight:500, color:'var(--text)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name || 'User'}</div>
            <div style={{ fontSize:10, color:'var(--muted)', fontFamily:'var(--mono)' }}>{user?.rollNumber || user?.email?.split('@')[0] || ''}</div>
          </div>
        </div>
        <button onClick={handleLogout}
          style={{ width:'100%', marginTop:8, padding:'6px', background:'none', border:'1px solid var(--border)', borderRadius:8, color:'var(--muted)', fontSize:12, cursor:'pointer', transition:'all .2s', fontFamily:'var(--font)' }}
          onMouseEnter={e=>{e.target.style.background='rgba(239,68,68,.06)';e.target.style.color='var(--red)';e.target.style.borderColor='rgba(239,68,68,.2)'}}
          onMouseLeave={e=>{e.target.style.background='none';e.target.style.color='var(--muted)';e.target.style.borderColor='var(--border)'}}>
          Sign Out
        </button>
      </div>
    </div>
  )
}
