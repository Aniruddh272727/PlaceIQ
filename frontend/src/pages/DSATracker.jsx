import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Spinner } from '../components/UI'
import api from '../utils/api'

const ALL_TOPICS = [
  'Arrays','Strings','Linked List','Stack','Queue','Trees','Graphs',
  'Dynamic Programming','Recursion','Backtracking','Binary Search','Sorting',
  'Hashing','Heaps','Tries','Greedy','Math','Bit Manipulation','Two Pointers','Sliding Window'
]

const TOPIC_COLORS = {
  'Arrays':'#00d4ff','Strings':'#8b5cf6','Dynamic Programming':'#ec4899',
  'Graphs':'#10b981','Trees':'#f59e0b','Binary Search':'#6366f1',
  'Hashing':'#34d399','Sorting':'#a78bfa','Two Pointers':'#f472b6',
  'Greedy':'#fbbf24','Heaps':'#ef4444','Tries':'#22d3ee',
}
const topicColor = t => TOPIC_COLORS[t] || '#6b7280'

export default function DSATracker() {
  const [stats,    setStats]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [success,  setSuccess]  = useState(false)

  // bulk form state
  const [easy,    setEasy]   = useState(0)
  const [medium,  setMedium] = useState(0)
  const [hard,    setHard]   = useState(0)
  const [topics,  setTopics] = useState([])

  const toggleTopic = t => setTopics(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t])

  const load = async () => {
    setLoading(true)
    try {
      const r = await api.get('/dsa/stats')
      const d = r.data.data
      setStats(d)
      // pre-fill form with existing counts
      if (d.score?.raw) {
        setEasy(d.score.raw.easy || 0)
        setMedium(d.score.raw.medium || 0)
        setHard(d.score.raw.hard || 0)
      }
      if (d.topicBreakdown?.length) {
        setTopics(d.topicBreakdown.map(t => t._id).filter(Boolean))
      }
    } catch(e) { console.error(e) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (topics.length === 0) { alert('Select at least one topic'); return }
    setSaving(true)
    try {
      await api.post('/dsa/bulk', { easy, medium, hard, topics })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
      load()
    } catch(e) { alert(e.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const total = parseInt(easy||0) + parseInt(medium||0) + parseInt(hard||0)
  const topicChart = stats?.topicBreakdown?.sort((a,b) => b.count - a.count).slice(0,8).map(t => ({ name: t._id, count: t.count })) || []
  const score = stats?.score

  if (loading) return <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center' }}><Spinner size={28} /></div>

  return (
    <div style={{ flex:1, overflowY:'auto', padding:'24px 28px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:700, letterSpacing:'-0.02em' }}>DSA Tracker</h2>
          <p style={{ fontSize:13, color:'var(--muted)', marginTop:3 }}>Log your problem-solving progress by count and topic</p>
        </div>
        <div style={{ fontSize:11, color:'var(--muted)', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'6px 12px' }}>
          DSA Score: <span style={{ color:'var(--cyan)', fontWeight:700, fontFamily:'var(--mono)', fontSize:14 }}>{score?.score||0}/100</span>
        </div>
      </div>

      {/* ── Bulk Input Form ── */}
      <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:24, marginBottom:18 }}>
        <div style={{ fontSize:14, fontWeight:600, marginBottom:6 }}>Problems Solved</div>
        <p style={{ fontSize:12, color:'var(--muted)', marginBottom:20 }}>Enter the total number of problems you've solved across all platforms</p>

        {/* Count inputs */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, marginBottom:24 }}>
          {[
            { label:'Easy', emoji:'🟢', color:'var(--green)', value:easy, set:setEasy },
            { label:'Medium', emoji:'🟡', color:'var(--amber)', value:medium, set:setMedium },
            { label:'Hard', emoji:'🔴', color:'var(--red)', value:hard, set:setHard },
          ].map(({ label, emoji, color, value, set }) => (
            <div key={label}>
              <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:8 }}>
                <span style={{ fontSize:16 }}>{emoji}</span>
                <span style={{ fontSize:13, fontWeight:600, color }}>{label}</span>
              </div>
              <input
                type="number" min="0" max="9999" value={value}
                onChange={e => set(Math.max(0, parseInt(e.target.value)||0))}
                className="field"
                style={{ fontSize:28, fontWeight:700, color, textAlign:'center', padding:'14px 10px', fontFamily:'var(--mono)', background:'var(--surface)', borderColor:`${color}30` }}
              />
            </div>
          ))}
        </div>

        {/* Total badge */}
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', background:'rgba(0,212,255,.05)', border:'1px solid rgba(0,212,255,.12)', borderRadius:10, marginBottom:24 }}>
          <span style={{ fontSize:12, color:'var(--muted)' }}>Total Problems:</span>
          <span style={{ fontSize:20, fontWeight:800, color:'var(--cyan)', fontFamily:'var(--mono)' }}>{total}</span>
          <span style={{ fontSize:11, color:'var(--muted)', marginLeft:'auto' }}>
            Easy {easy} · Medium {medium} · Hard {hard}
          </span>
        </div>

        {/* Topics covered */}
        <div style={{ fontSize:14, fontWeight:600, marginBottom:8 }}>Topics Covered</div>
        <p style={{ fontSize:12, color:'var(--muted)', marginBottom:14 }}>Select all topics you've practiced</p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:22 }}>
          {ALL_TOPICS.map(t => {
            const active = topics.includes(t)
            const c = topicColor(t)
            return (
              <button key={t} onClick={() => toggleTopic(t)}
                style={{ padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:500, cursor:'pointer', transition:'all .15s', border:'1px solid', fontFamily:'var(--font)',
                  background: active ? `${c}18` : 'var(--surface)',
                  color: active ? c : 'var(--muted2)',
                  borderColor: active ? `${c}40` : 'var(--border)',
                  transform: active ? 'scale(1.02)' : 'scale(1)' }}>
                {t}
              </button>
            )
          })}
        </div>
        <div style={{ fontSize:11, color:'var(--muted)', marginBottom:18 }}>
          {topics.length} topic{topics.length !== 1 ? 's' : ''} selected
        </div>

        <button onClick={handleSave} disabled={saving}
          className="btn-primary"
          style={{ padding:'11px 24px', fontSize:14, display:'flex', alignItems:'center', gap:8, opacity: saving ? .7 : 1 }}>
          {saving ? <><Spinner size={14} color="#fff" /> Saving...</> :
           success ? '✓ Saved!' : 'Save DSA Progress'}
        </button>
        {success && <div style={{ marginTop:10, fontSize:12, color:'var(--green)' }}>✓ DSA progress updated and score recalculated!</div>}
      </div>

      {/* ── Stats Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:18 }}>
        {[
          { l:'Total Solved', v:score?.raw?.total||0, c:'var(--cyan)' },
          { l:'Easy',         v:score?.raw?.easy||0,  c:'var(--green)' },
          { l:'Medium',       v:score?.raw?.medium||0,c:'var(--amber)' },
          { l:'Hard',         v:score?.raw?.hard||0,  c:'var(--red)' },
        ].map(m => (
          <div key={m.l} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:12, padding:'16px', textAlign:'center' }}>
            <div style={{ fontSize:32, fontWeight:800, color:m.c, fontFamily:'var(--mono)' }}>{m.v}</div>
            <div style={{ fontSize:11, color:'var(--muted)', marginTop:4 }}>{m.l}</div>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:600, marginBottom:14 }}>Topic Coverage</div>
          {topicChart.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topicChart} layout="vertical" margin={{ left:0 }}>
                <XAxis type="number" tick={{ fill:'#6b7280', fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill:'#9ca3af', fontSize:10 }} axisLine={false} tickLine={false} width={130} />
                <Tooltip contentStyle={{ background:'var(--surface2)', border:'1px solid var(--border2)', borderRadius:8, fontSize:11 }} />
                <Bar dataKey="count" radius={[0,4,4,0]}>
                  {topicChart.map((entry,i) => <Cell key={i} fill={topicColor(entry.name)} fillOpacity={0.75} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign:'center', padding:'40px 0', color:'var(--muted)' }}>
              <div style={{ fontSize:32, marginBottom:12, opacity:.3 }}>◈</div>
              <div style={{ fontSize:13 }}>Select topics and save to see coverage</div>
            </div>
          )}
        </div>

        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:16, padding:20 }}>
          <div style={{ fontSize:13, fontWeight:600, marginBottom:16 }}>Score Breakdown</div>
          {[
            { l:'Volume Score',       v:score?.breakdown?.volume||0,        fill:'linear-gradient(90deg,#00d4ff,#22d3ee)' },
            { l:'Topic Coverage',     v:score?.breakdown?.topicCoverage||0, fill:'linear-gradient(90deg,#8b5cf6,#6366f1)' },
            { l:'Consistency (30d)',  v:score?.breakdown?.consistency||0,   fill:'linear-gradient(90deg,#10b981,#00d4ff)' },
          ].map(b => (
            <div key={b.l} style={{ marginBottom:14 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                <span style={{ fontSize:12, color:'var(--muted2)' }}>{b.l}</span>
                <span style={{ fontSize:12, fontWeight:600, fontFamily:'var(--mono)' }}>{b.v}/100</span>
              </div>
              <div style={{ height:5, background:'rgba(255,255,255,.06)', borderRadius:3 }}>
                <div style={{ width:`${b.v}%`, height:'100%', borderRadius:3, background:b.fill, transition:'width 1.2s cubic-bezier(.22,1,.36,1)' }} />
              </div>
            </div>
          ))}
          <div style={{ marginTop:16, padding:'12px 14px', background:'rgba(245,158,11,.05)', border:'1px solid rgba(245,158,11,.15)', borderRadius:10 }}>
            <div style={{ fontSize:11, color:'var(--amber)', fontWeight:600, marginBottom:4 }}>⚠ Focus Area</div>
            <div style={{ fontSize:12, color:'var(--muted2)', lineHeight:1.6 }}>Dynamic Programming — solve 20+ problems to unlock MAANG-tier readiness.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
