import { useState, useCallback } from 'react'
import Sidebar from '../components/Sidebar'
import Overview from './Overview'
import DSATracker from './DSATracker'
import { Projects, Resume, Interviews, AIInsights, Roadmap } from './Modules'
import { Badge, Spinner } from '../components/UI'
import api from '../utils/api'

export default function Dashboard() {
  const [active, setActive]       = useState('overview')
  const [aiLoading, setAiLoading] = useState(false)
  const [latestAI, setLatestAI]   = useState(null)
  const [aiError, setAiError]     = useState('')

  const handleRunAI = useCallback(async () => {
    setAiLoading(true); setAiError('')
    try {
      const r = await api.post('/ai/generate')
      setLatestAI(r.data.data)
      setActive('ai')
      if (r.data.isMock) setAiError('Using demo analysis — add Groq API key for real AI')
    } catch (e) {
      setAiError(e.response?.data?.message || 'AI generation failed.')
    } finally { setAiLoading(false) }
  }, [])

  const PAGE_TITLES = {
    overview:   { title: 'Placement Intelligence', sub: 'Your real-time readiness dashboard' },
    dsa:        { title: 'DSA Tracker',            sub: 'Log and track problem-solving progress' },
    projects:   { title: 'Projects',               sub: 'Your portfolio of built work' },
    resume:     { title: 'Resume Intelligence',    sub: 'ATS optimization and quality analysis' },
    interviews: { title: 'Interview Tracker',      sub: 'Log and analyze every interview round' },
    ai:         { title: 'AI Insights',            sub: 'Grok AI-powered placement analysis' },
    roadmap:    { title: '4-Week Roadmap',         sub: 'Your personalized improvement plan' },
  }

  const TABS = {
    overview:   <Overview   onRunAI={handleRunAI} aiLoading={aiLoading} />,
    dsa:        <DSATracker />,
    projects:   <Projects />,
    resume:     <Resume />,
    interviews: <Interviews />,
    ai:         <AIInsights latestAI={latestAI} onRunAI={handleRunAI} aiLoading={aiLoading} />,
    roadmap:    <Roadmap    latestAI={latestAI} />,
  }

  const page = PAGE_TITLES[active] || PAGE_TITLES.overview

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'var(--bg)' }}>
      <Sidebar active={active} setActive={setActive} />

      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Topbar — matches HTML demo */}
        <div style={{ padding:'16px 28px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--bg2)', position:'sticky', top:0, zIndex:10, flexShrink:0 }}>
          <div>
            <div style={{ fontSize:18, fontWeight:600, color:'var(--text)', letterSpacing:'-0.02em' }}>{page.title}</div>
            <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{page.sub}</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            {aiError && <span style={{ fontSize:11, color:'var(--amber)', maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{aiError}</span>}
            <Badge color="green">
              <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--green)', display:'inline-block', animation:'pulse 2s infinite' }} />
              Live Tracking
            </Badge>
            <Badge color="purple">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 1C2.8 1 1 2.8 1 5s1.8 4 4 4 4-1.8 4-4-1.8-4-4-4z" stroke="currentColor" strokeWidth="1.2"/><path d="M5 3.5v2l1.2.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
              {aiLoading ? <><Spinner size={10} color="var(--purple)" /> Analyzing...</> : 'AI Active'}
            </Badge>
            <button onClick={handleRunAI} disabled={aiLoading} className="btn-primary"
              style={{ padding:'7px 14px', fontSize:12, display:'flex', alignItems:'center', gap:6, background:'var(--grad2)' }}>
              {aiLoading ? <><Spinner size={12} color="#fff"/>Generating...</> : 'Generate Report ↗'}
            </button>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex:1, overflow:'hidden', display:'flex' }}>
          {TABS[active] || TABS.overview}
        </div>
      </div>
    </div>
  )
}
