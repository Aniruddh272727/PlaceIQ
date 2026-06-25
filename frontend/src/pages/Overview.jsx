import { useEffect, useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Spinner } from '../components/UI'
import api from '../utils/api'

function ScoreBar({ label, value = 0, fill }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 11, color: 'var(--muted2)' }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--mono)' }}>{value}/100</span>
      </div>
      <div style={{ height: 5, background: 'rgba(255,255,255,.06)', borderRadius: 3 }}>
        <div style={{ width: `${value}%`, height: '100%', borderRadius: 3, background: fill, transition: 'width 1.2s cubic-bezier(.22,1,.36,1)' }} />
      </div>
    </div>
  )
}

function DonutChart({ value, color, label, sublabel, size = 100, sw = 8 }) {
  const r = (size - sw) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(100, value) / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth={sw} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: size > 85 ? 20 : 16, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>{label}</div>
        {sublabel && <div style={{ fontSize: 9, color: 'var(--muted)', marginTop: 2 }}>{sublabel}</div>}
      </div>
    </div>
  )
}

const TAG_COLORS = {
  dsa:       { bg: 'rgba(99,102,241,.12)',  color: '#818cf8', border: 'rgba(99,102,241,.2)'  },
  resume:    { bg: 'rgba(236,72,153,.12)',  color: '#f472b6', border: 'rgba(236,72,153,.2)'  },
  project:   { bg: 'rgba(16,185,129,.12)',  color: '#34d399', border: 'rgba(16,185,129,.2)'  },
  interview: { bg: 'rgba(245,158,11,.12)',  color: '#fbbf24', border: 'rgba(245,158,11,.2)'  },
}

export default function Overview({ onRunAI, aiLoading }) {
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    api.get('/dashboard').then(r => {
      setData(r.data.data)
      setTasks(r.data.data.nextActions?.map(a => ({ ...a, done: false })) || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <Spinner size={32} />
        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 12 }}>Loading dashboard...</div>
      </div>
    </div>
  )

  if (!data) return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>Failed to load. Refresh to retry.</div>

  const { scores, scoreTrend, latestInsight } = data
  const s = scores?.sections || {}

  const radarData = [
    { subject: 'DSA',            you: s.dsa?.score||0,                                   target: 85 },
    { subject: 'Projects',       you: s.projects?.score||0,                               target: 80 },
    { subject: 'Resume',         you: s.resume?.score||0,                                 target: 85 },
    { subject: 'Interviews',     you: s.interviews?.score||0,                             target: 85 },
    { subject: 'Communication',  you: s.interviews?.breakdown?.communication||0,           target: 80 },
    { subject: 'Problem Solving',you: s.interviews?.breakdown?.problemSolving||0,         target: 85 },
  ]

  const trendData = scoreTrend?.length ? scoreTrend : [
    { week:'W1',score:0 },{ week:'W2',score:0 },{ week:'W3',score:0 },{ week:'W4',score:scores?.overallScore||0 }
  ]

  const aiChips = latestInsight?.analysis
    ? [
        ...(latestInsight.analysis.strengths?.slice(0,1).map(s => ({ t: s.split(' ').slice(0,2).join(' '), c: 'cyan' })) || []),
        ...(latestInsight.analysis.weaknesses?.slice(0,1).map(w => ({ t: w.split(' ').slice(0,2).join(' '), c: 'purple' })) || []),
        { t: 'Resume Gap', c: 'pink' },
        { t: 'Good Portfolio', c: 'cyan' },
      ]
    : [
        { t: 'Strong Arrays', c: 'cyan' },
        { t: 'Weak DP', c: 'purple' },
        { t: 'Resume Gap', c: 'pink' },
        { t: 'Good Portfolio', c: 'cyan' },
      ]

  const CHIP_STYLE = {
    cyan:   { background:'rgba(0,212,255,.06)',   color:'var(--cyan)',   borderColor:'rgba(0,212,255,.18)'   },
    purple: { background:'rgba(139,92,246,.06)',  color:'var(--purple)', borderColor:'rgba(139,92,246,.18)'  },
    pink:   { background:'rgba(236,72,153,.06)',  color:'var(--pink)',   borderColor:'rgba(236,72,153,.18)'  },
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>

      {/* ── Hero Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>

        {/* Overall Score */}
        <div style={{ border:'1px solid rgba(0,212,255,.12)', borderRadius:16, padding:22, position:'relative', overflow:'hidden', background:'linear-gradient(145deg,#0f1117,#13151e)' }} className="animate-fadeUp">
          <div style={{ position:'absolute', top:-30, right:-30, width:100, height:100, borderRadius:'50%', opacity:.06, background:'var(--grad)' }} />
          <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em', fontWeight:500, marginBottom:14 }}>Overall Readiness Score</div>
          <div style={{ display:'flex', alignItems:'flex-end', gap:4, marginBottom:8 }}>
            <div style={{ fontSize:46, fontWeight:700, lineHeight:1, background:'var(--grad)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text', letterSpacing:'-0.03em' }}>{scores?.overallScore||0}</div>
            <div style={{ fontSize:18, color:'var(--muted)', fontWeight:400, paddingBottom:6 }}>/100</div>
          </div>
          <div style={{ height:4, background:'rgba(255,255,255,.06)', borderRadius:2, marginBottom:8 }}>
            <div style={{ height:4, borderRadius:2, background:'var(--grad)', width:`${scores?.overallScore||0}%`, transition:'width 1.4s cubic-bezier(.22,1,.36,1)' }} />
          </div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14, marginTop:6 }}>
            <div style={{ fontSize:11, color:'var(--muted)' }}>Confidence: <span style={{ color:'var(--cyan)' }}>{scores?.confidence?.level||'Low'} ({scores?.confidence?.percentage||0}%)</span></div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:3, fontSize:11, fontWeight:500, color:'var(--green)' }}>↑ Improving</div>
          </div>
          <div style={{ padding:'10px', background:'rgba(0,212,255,.05)', borderRadius:8, border:'1px solid rgba(0,212,255,.12)' }}>
            <div style={{ fontSize:10, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:4 }}>Predicted Role Fit</div>
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              {scores?.roleFit?.slice(0,2).map(r => <span key={r.name} style={{ fontSize:11, fontWeight:600, color:'var(--cyan)' }}>{r.name}</span>)}
              {(!scores?.roleFit?.length) && <span style={{ fontSize:11, color:'var(--muted)' }}>Add data to unlock</span>}
            </div>
          </div>
        </div>

        {/* DSA Progress */}
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:22 }} className="animate-fadeUp d1">
          <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em', fontWeight:500, marginBottom:14 }}>DSA Progress</div>
          <div style={{ display:'flex', justifyContent:'center', marginBottom:14 }}>
            <DonutChart value={s.dsa?.score||0} color="#00d4ff" label={s.dsa?.score||0} sublabel="DSA" size={100} sw={8} />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:6 }}>
            {[{v:s.dsa?.raw?.easy||0,l:'Easy',c:'var(--green)'},{v:s.dsa?.raw?.medium||0,l:'Medium',c:'var(--amber)'},{v:s.dsa?.raw?.hard||0,l:'Hard',c:'var(--red)'}].map(d => (
              <div key={d.l} style={{ textAlign:'center', padding:'7px 4px', background:'var(--surface)', borderRadius:8, border:'1px solid var(--border)' }}>
                <div style={{ fontSize:16, fontWeight:700, color:d.c, fontFamily:'var(--mono)' }}>{d.v}</div>
                <div style={{ fontSize:9, color:'var(--muted)', marginTop:2 }}>{d.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Placement Probability */}
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:22 }} className="animate-fadeUp d2">
          <div style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em', fontWeight:500, marginBottom:14 }}>Placement Probability</div>
          <div style={{ display:'flex', justifyContent:'center', marginBottom:14 }}>
            <DonutChart value={scores?.placementProbability?.overall||0} color="#8b5cf6" label={`${scores?.placementProbability?.overall||0}%`} sublabel="Prob." size={100} sw={8} />
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {[{l:'MAANG',v:scores?.placementProbability?.maang||0,c:'var(--purple)'},{l:'Top Startups',v:scores?.placementProbability?.topStartups||0,c:'var(--cyan)'},{l:'Product Co.',v:scores?.placementProbability?.product||0,c:'var(--green)'}].map(p => (
              <div key={p.l} style={{ display:'flex', justifyContent:'space-between', fontSize:11 }}>
                <span style={{ color:'var(--muted)' }}>{p.l}</span>
                <span style={{ color:p.c, fontWeight:600, fontFamily:'var(--mono)' }}>{p.v}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Metrics Row ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 }}>
        {[
          { l:'DSA Problems',   v:s.dsa?.raw?.total||0,         g:'var(--grad)',  delta:`${s.dsa?.raw?.easy||0}E · ${s.dsa?.raw?.medium||0}M · ${s.dsa?.raw?.hard||0}H` },
          { l:'Projects Built', v:s.projects?.raw?.total||0,     g:'var(--grad2)', delta:`${s.projects?.raw?.deployed||0} deployed live` },
          { l:'Resume ATS',     v:s.resume?.breakdown?.ats||0,   g:'linear-gradient(135deg,#f59e0b,#ef4444)', delta:(s.resume?.breakdown?.ats||0)<70?'↓ Needs work':'✓ Good' },
          { l:'Mock Interviews',v:s.interviews?.raw?.total||0,   g:'var(--grad3)', delta:`${s.interviews?.raw?.selected||0} selected` },
        ].map((m,i) => (
          <div key={m.l} className={`animate-fadeUp d${i+1}`} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:14, padding:'16px 18px' }}>
            <div style={{ fontSize:24, fontWeight:700, letterSpacing:'-0.02em', marginBottom:3, background:m.g, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text', fontFamily:'var(--mono)' }}>{m.v}</div>
            <div style={{ fontSize:11, color:'var(--muted)', fontWeight:400 }}>{m.l}</div>
            <div style={{ fontSize:10, color:'var(--muted2)', marginTop:5 }}>{m.delta}</div>
          </div>
        ))}
      </div>

      {/* ── Section Grid ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:16, marginBottom:20 }}>

        {/* LEFT COLUMN */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Skill Radar */}
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:20 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:20, height:20, borderRadius:6, background:'rgba(139,92,246,.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><polygon points="6,1 11,4.5 11,7.5 6,11 1,7.5 1,4.5" stroke="#a78bfa" strokeWidth="1.2" fill="none"/></svg>
                </div>
                Skill Radar
              </div>
              <span style={{ fontSize:10, color:'var(--muted)' }}>vs Target Profile</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData} margin={{ top:10, right:20, bottom:10, left:20 }}>
                <PolarGrid stroke="rgba(255,255,255,.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill:'#9ca3af', fontSize:10, fontFamily:'Sora' }} />
                <Radar name="You" dataKey="you" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.1} strokeWidth={2} dot={{ r:3, fill:'#00d4ff' }} />
                <Radar name="Target" dataKey="target" stroke="rgba(139,92,246,.5)" fill="rgba(139,92,246,.04)" fillOpacity={1} strokeWidth={1.5} strokeDasharray="4 4" dot={{ r:2, fill:'#8b5cf6' }} />
                <Tooltip contentStyle={{ background:'var(--surface2)', border:'1px solid var(--border2)', borderRadius:8, fontSize:11, fontFamily:'Sora' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* AI Analysis Card */}
          <div style={{ background:'linear-gradient(145deg,var(--bg2),#0d0f1c)', border:'1px solid rgba(99,102,241,.15)', borderRadius:16, padding:20 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:6, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:24, height:24, borderRadius:7, background:'var(--grad2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12 }}>✦</div>
                Grok AI Analysis
              </div>
              <span style={{ fontSize:9, padding:'3px 9px', background:'rgba(139,92,246,.1)', color:'var(--purple)', border:'1px solid rgba(139,92,246,.2)', borderRadius:20, fontWeight:500 }}>Personalized</span>
            </div>
            <p style={{ fontSize:12, color:'var(--muted2)', lineHeight:1.75, marginBottom:12 }}>
              {latestInsight?.analysis?.overallSummary ||
                `Your DSA fundamentals show ${s.dsa?.raw?.total||0} problems solved across ${s.dsa?.raw?.coveredTopics||0} topics. Portfolio has ${s.projects?.raw?.total||0} projects${s.projects?.raw?.deployed>0?` (${s.projects.raw.deployed} deployed)`:''} — resume ATS score of ${s.resume?.breakdown?.ats||0} is limiting recruiter visibility. Prioritize DP problems and resume keyword optimization.`}
            </p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:12 }}>
              {aiChips.map((chip,i) => (
                <span key={i} style={{ padding:'4px 10px', borderRadius:20, fontSize:10, fontWeight:500, border:'1px solid', ...CHIP_STYLE[chip.c] }}>{chip.t}</span>
              ))}
            </div>
            <button onClick={onRunAI} disabled={aiLoading} style={{ width:'100%', padding:'8px', background:'rgba(99,102,241,.1)', border:'1px solid rgba(99,102,241,.2)', borderRadius:8, color:'#818cf8', fontSize:12, fontWeight:500, cursor:'pointer', fontFamily:'var(--font)', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
              {aiLoading ? <><Spinner size={12} color="#818cf8" /> Analyzing...</> : 'Generate Deep Analysis ↗'}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Progress Trend */}
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:20 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:20, height:20, borderRadius:6, background:'rgba(16,185,129,.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 10L5 5l2.5 3L9 4l2 6" stroke="#34d399" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              Progress Trend
            </div>
            <ResponsiveContainer width="100%" height={155}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" tick={{ fill:'#6b7280', fontSize:9, fontFamily:'Sora' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0,100]} tick={{ fill:'#6b7280', fontSize:9, fontFamily:'Sora' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background:'var(--surface2)', border:'1px solid var(--border2)', borderRadius:8, fontSize:11 }} />
                <Area type="monotone" dataKey="score" stroke="#00d4ff" strokeWidth={2} fill="url(#cg)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Next Actions */}
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:20 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:12, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:20, height:20, borderRadius:6, background:'rgba(0,212,255,.1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1.5L1.5 4.5v3L6 10.5l4.5-3v-3L6 1.5z" stroke="#22d3ee" strokeWidth="1.2"/></svg>
                </div>
                Next Actions
              </div>
              <span style={{ fontSize:10, color:'var(--cyan)' }}>{tasks.filter(t=>!t.done).length} pending</span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {tasks.length === 0 && <div style={{ fontSize:12, color:'var(--muted)', textAlign:'center', padding:'12px 0' }}>Add data to generate actions</div>}
              {tasks.map((t,i) => {
                const tc = TAG_COLORS[t.tag] || TAG_COLORS.dsa
                return (
                  <div key={i} onClick={() => setTasks(p => p.map((x,j) => j===i?{...x,done:!x.done}:x))}
                    style={{ display:'flex', alignItems:'center', gap:9, padding:'8px 10px', background:'var(--surface)', borderRadius:9, border:`1px solid ${t.done?'rgba(16,185,129,.15)':'var(--border)'}`, cursor:'pointer', transition:'all .2s', opacity:t.done?.6:1 }}>
                    <div style={{ width:15, height:15, borderRadius:4, flexShrink:0, background:t.done?'var(--green)':'transparent', border:t.done?'none':'1.5px solid var(--border2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {t.done && <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1.5 4L3 5.5 6.5 2" stroke="#fff" strokeWidth="1.2" strokeLinecap="round"/></svg>}
                    </div>
                    <span style={{ flex:1, fontSize:11.5, color:t.done?'var(--muted)':'var(--text)', textDecoration:t.done?'line-through':'none' }}>{t.action}</span>
                    <span style={{ padding:'2px 7px', borderRadius:4, fontSize:9, fontWeight:600, background:tc.bg, color:tc.color, border:`1px solid ${tc.border}` }}>{t.area}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Section Scores */}
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:20 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ width:20, height:20, borderRadius:6, background:'rgba(245,158,11,.1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="4.5" stroke="#fbbf24" strokeWidth="1.2"/><path d="M6 4v2.5" stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round"/><circle cx="6" cy="8.5" r=".5" fill="#fbbf24"/></svg>
              </div>
              Section Scores
            </div>
            <ScoreBar label="DSA"        value={s.dsa?.score||0}        fill="linear-gradient(90deg,#00d4ff,#22d3ee)" />
            <ScoreBar label="Projects"   value={s.projects?.score||0}   fill="linear-gradient(90deg,#8b5cf6,#6366f1)" />
            <ScoreBar label="Resume"     value={s.resume?.score||0}     fill="linear-gradient(90deg,#f59e0b,#ef4444)" />
            <ScoreBar label="Interviews" value={s.interviews?.score||0} fill="linear-gradient(90deg,#10b981,#00d4ff)" />
          </div>
        </div>
      </div>
    </div>
  )
}
