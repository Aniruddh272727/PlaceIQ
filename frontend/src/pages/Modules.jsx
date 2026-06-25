import { useEffect, useState } from 'react'
import { Card, ScoreBar, Badge, Modal, FormField, EmptyState, Spinner, CircularProgress } from '../components/UI'
import api from '../utils/api'

/* ═══════════════════════════════ PROJECTS ══════════════════════════ */
const COMPLEXITY_OPTIONS = ['Basic','Intermediate','Advanced']
const CATEGORY_OPTIONS   = ['Web App','Mobile App','ML/AI','Data Science','DevOps','CLI Tool','API/Backend','Other']
const STATUS_OPTIONS     = ['Completed','In Progress','Planned']
const BLANK_PROJECT = { title:'', description:'', techStack:'', complexity:'Intermediate', category:'Web App', githubUrl:'', liveUrl:'', isDeployed:false, hasUsers:false, status:'Completed' }

export function Projects() {
  const [projects, setProjects] = useState([])
  const [score, setScore]       = useState(null)
  const [loading, setLoading]   = useState(true)
  const [showAdd, setShowAdd]   = useState(false)
  const [form, setForm]         = useState(BLANK_PROJECT)
  const [editId, setEditId]     = useState(null)
  const [saving, setSaving]     = useState(false)
  const set = (k,v) => setForm(p => ({...p, [k]:v}))

  const load = () => { setLoading(true); api.get('/projects').then(r => { setProjects(r.data.data.projects); setScore(r.data.data.score) }).catch(console.error).finally(() => setLoading(false)) }
  useEffect(load, [])

  const openAdd = (proj=null) => {
    if(proj) { setForm({...proj, techStack: proj.techStack?.join(', ')||''}); setEditId(proj._id) }
    else { setForm(BLANK_PROJECT); setEditId(null) }
    setShowAdd(true)
  }
  const handleSave = async () => {
    if(!form.title||!form.description) return
    setSaving(true)
    try {
      const payload = {...form, techStack: typeof form.techStack==='string' ? form.techStack.split(',').map(t=>t.trim()).filter(Boolean) : form.techStack}
      if(editId) await api.put(`/projects/${editId}`, payload)
      else await api.post('/projects', payload)
      setShowAdd(false); load()
    } catch(e) { alert(e.response?.data?.message||'Error') } finally { setSaving(false) }
  }
  const handleDelete = async (id) => { if(!confirm('Delete?')) return; await api.delete(`/projects/${id}`); load() }

  const COMPLEXITY_BADGE = { Basic:'green', Intermediate:'cyan', Advanced:'purple' }

  if(loading) return <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center'}}><Spinner size={28}/></div>

  return (
    <div style={{flex:1,overflowY:'auto',padding:'24px 28px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <div><h2 style={{fontSize:20,fontWeight:800,letterSpacing:'-0.03em'}}>Projects</h2><p style={{fontSize:13,color:'var(--muted)',marginTop:2}}>Your portfolio of built work</p></div>
        <button onClick={()=>openAdd()} className="btn-primary" style={{padding:'8px 18px',fontSize:13,background:'var(--grad2)'}}>+ Add Project</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:18}}>
        {[{l:'Total',v:projects.length,c:'var(--purple)'},{l:'Deployed',v:projects.filter(p=>p.isDeployed).length,c:'var(--green)'},{l:'Tech Stack',v:[...new Set(projects.flatMap(p=>p.techStack))].length,c:'var(--cyan)'}].map(m=>(
          <Card key={m.l} style={{padding:'14px 16px',textAlign:'center'}}>
            <div style={{fontSize:30,fontWeight:900,color:m.c,fontFamily:'var(--mono)'}}>{m.v}</div>
            <div style={{fontSize:11,color:'var(--muted)',marginTop:2}}>{m.l}</div>
          </Card>
        ))}
      </div>

      {projects.length===0 ? (
        <Card><EmptyState icon="◐" title="No projects yet" desc="Add your first project to start building your portfolio score" action="+ Add Project" onAction={()=>openAdd()} /></Card>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
          {projects.map(p=>(
            <Card key={p._id} style={{position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:12,right:12,display:'flex',gap:6}}>
                <Badge color={p.status==='Completed'?'green':p.status==='In Progress'?'amber':'purple'} style={{fontSize:9}}>{p.status}</Badge>
              </div>
              <div style={{display:'flex',gap:10,alignItems:'flex-start',marginBottom:12,paddingRight:80}}>
                <div style={{width:36,height:36,borderRadius:10,background:'var(--grad)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:700,color:'#fff',flexShrink:0}}>{p.title[0]}</div>
                <div>
                  <div style={{fontSize:15,fontWeight:700,letterSpacing:'-0.01em'}}>{p.title}</div>
                  <div style={{fontSize:12,color:'var(--muted2)',marginTop:2,lineHeight:1.5}}>{p.description}</div>
                </div>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:5,marginBottom:12}}>
                {p.techStack?.slice(0,6).map(t=><span key={t} style={{padding:'2px 8px',background:'var(--surface2)',borderRadius:4,fontSize:10,color:'var(--muted2)',border:'1px solid var(--border)'}}>{t}</span>)}
              </div>
              <div style={{display:'flex',gap:7,alignItems:'center',flexWrap:'wrap',justifyContent:'space-between'}}>
                <div style={{display:'flex',gap:6}}>
                  <Badge color={COMPLEXITY_BADGE[p.complexity]||'cyan'} style={{fontSize:9}}>{p.complexity}</Badge>
                  {p.isDeployed && <Badge color="green" style={{fontSize:9}}>🚀 Live</Badge>}
                </div>
                <div style={{display:'flex',gap:8,alignItems:'center'}}>
                  {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer" style={{fontSize:11,color:'var(--cyan)'}}>GitHub ↗</a>}
                  {p.liveUrl   && <a href={p.liveUrl}   target="_blank" rel="noreferrer" style={{fontSize:11,color:'var(--green)'}}>Live ↗</a>}
                  <button onClick={()=>openAdd(p)} style={{background:'none',border:'1px solid var(--border)',borderRadius:5,padding:'3px 8px',color:'var(--muted2)',fontSize:11,cursor:'pointer'}}>Edit</button>
                  <button onClick={()=>handleDelete(p._id)} style={{background:'none',border:'1px solid rgba(248,113,113,.2)',borderRadius:5,padding:'3px 8px',color:'var(--red)',fontSize:11,cursor:'pointer'}}>×</button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showAdd && (
        <Modal title={editId?'Edit Project':'Add Project'} onClose={()=>setShowAdd(false)} width={520}>
          <FormField label="Title *" value={form.title} onChange={v=>set('title',v)} placeholder="My Awesome Project" required />
          <FormField label="Description *" value={form.description} onChange={v=>set('description',v)} placeholder="Brief description of what it does..." required />
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Complexity" value={form.complexity} onChange={v=>set('complexity',v)} options={COMPLEXITY_OPTIONS} />
            <FormField label="Category"   value={form.category}   onChange={v=>set('category',v)}   options={CATEGORY_OPTIONS} />
          </div>
          <FormField label="Tech Stack (comma separated)" value={form.techStack} onChange={v=>set('techStack',v)} placeholder="React, Node.js, MongoDB, Docker" />
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="GitHub URL" value={form.githubUrl} onChange={v=>set('githubUrl',v)} placeholder="https://github.com/..." />
            <FormField label="Live URL"   value={form.liveUrl}   onChange={v=>set('liveUrl',v)}   placeholder="https://myapp.vercel.app" />
          </div>
          <FormField label="Status" value={form.status} onChange={v=>set('status',v)} options={STATUS_OPTIONS} />
          <div style={{display:'flex',gap:16,marginBottom:16}}>
            {[{k:'isDeployed',l:'Deployed / Live'},{k:'hasUsers',l:'Has real users'}].map(({k,l})=>(
              <label key={k} style={{display:'flex',alignItems:'center',gap:8,fontSize:13,color:'var(--muted2)',cursor:'pointer'}}>
                <input type="checkbox" checked={!!form[k]} onChange={e=>set(k,e.target.checked)} style={{accentColor:'var(--cyan)'}} />{l}
              </label>
            ))}
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary" style={{width:'100%',padding:12,fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',gap:8,background:'var(--grad2)'}}>
            {saving?<><Spinner size={14} color="#fff"/>Saving...</>:(editId?'Update Project':'Add Project')}
          </button>
        </Modal>
      )}
    </div>
  )
}

/* ═══════════════════════════════ RESUME ════════════════════════════ */

/* ═══════════════════════════════ RESUME ════════════════════════════ */
export function Resume() {
  const [resume,   setResume]   = useState(null)
  const [score,    setScore]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeMsg, setAnalyzeMsg] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [form, setForm] = useState({
    atsScore:0, keywordDensity:0, impactStatements:0, totalPages:1,
    sections:{ contactInfo:false,summary:false,education:false,experience:false,projects:false,skills:false,achievements:false,certifications:false }
  })

  const SECTION_LABELS = {
    contactInfo:'Contact Info', summary:'Summary / Objective', education:'Education',
    experience:'Work Experience', projects:'Projects', skills:'Technical Skills',
    achievements:'Achievements', certifications:'Certifications'
  }

  const load = () => {
    api.get('/resume').then(r => {
      const d = r.data.data
      setResume(d.resume); setScore(d.score)
      setForm({
        atsScore: d.resume.atsScore||0, keywordDensity: d.resume.keywordDensity||0,
        impactStatements: d.resume.impactStatements||0, totalPages: d.resume.totalPages||1,
        sections: { contactInfo:false,summary:false,education:false,experience:false,projects:false,skills:false,achievements:false,certifications:false, ...(d.resume.sections||{}) }
      })
    }).catch(console.error).finally(()=>setLoading(false))
  }
  useEffect(load, [])

  const handleSave = async () => {
    setSaving(true)
    try { const r = await api.put('/resume', form); setResume(r.data.data.resume); setScore(r.data.data.score) }
    catch(e) { alert(e.response?.data?.message||'Error') } finally { setSaving(false) }
  }

  const toggleSection = k => setForm(p => ({...p, sections:{...p.sections,[k]:!p.sections[k]}}))

  const handleFileUpload = async (file) => {
    if (!file || file.type !== 'application/pdf') { alert('Please upload a PDF file'); return }
    setAnalyzing(true)
    setAnalyzeMsg('Reading your resume...')
    try {
      const fd = new FormData()
      fd.append('resume', file)
      setAnalyzeMsg('AI is analyzing your resume...')
      const r = await api.post('/resume/analyze', fd, { headers:{ 'Content-Type':'multipart/form-data' } })
      const d = r.data.data
      setResume(d.resume); setScore(d.score)
      setForm({
        atsScore: d.resume.atsScore||0, keywordDensity: d.resume.keywordDensity||0,
        impactStatements: d.resume.impactStatements||0, totalPages: d.resume.totalPages||1,
        sections: { contactInfo:false,summary:false,education:false,experience:false,projects:false,skills:false,achievements:false,certifications:false, ...(d.resume.sections||{}) }
      })
      setAnalyzeMsg(r.data.isMock ? '✓ Analyzed (demo mode — add Groq API key for real AI)' : '✓ Resume analyzed by AI!')
      setTimeout(() => setAnalyzeMsg(''), 4000)
    } catch(e) { setAnalyzeMsg('Analysis failed: ' + (e.response?.data?.message||'Please try again')); setTimeout(()=>setAnalyzeMsg(''),4000) }
    finally { setAnalyzing(false) }
  }

  const onDrop = e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if(f) handleFileUpload(f) }

  if(loading) return <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center'}}><Spinner size={28}/></div>

  const ATS_SUGGESTIONS = resume?.aiAnalysis?.suggestions?.length
    ? resume.aiAnalysis.suggestions
    : [
        "Add quantified metrics: 'Reduced load time by 40%' not 'Improved performance'",
        "Include missing ATS keywords: REST API, CI/CD, Docker, System Design",
        "Replace weak verbs (worked on, helped) with strong ones (engineered, architected, optimized)",
        "Add Work Experience section — internships, freelance, open source all count",
        "Move Certifications above Projects — improves ATS ranking",
        "Ensure consistent date formatting throughout"
      ]

  return (
    <div style={{flex:1,overflowY:'auto',padding:'24px 28px'}}>
      <div style={{marginBottom:20}}>
        <h2 style={{fontSize:20,fontWeight:700,letterSpacing:'-0.02em'}}>Resume Intelligence</h2>
        <p style={{fontSize:13,color:'var(--muted)',marginTop:3}}>ATS optimization and quality analysis</p>
      </div>

      {/* ── PDF Upload Zone ── */}
      <div
        onDragOver={e=>{e.preventDefault();setDragOver(true)}}
        onDragLeave={()=>setDragOver(false)}
        onDrop={onDrop}
        style={{
          border: `2px dashed ${dragOver?'var(--cyan)':'rgba(0,212,255,.25)'}`,
          borderRadius:16, padding:'28px 24px', textAlign:'center', marginBottom:18,
          background: dragOver?'rgba(0,212,255,.04)':'rgba(0,212,255,.02)',
          transition:'all .2s', cursor:'pointer', position:'relative'
        }}
        onClick={() => { if(!analyzing) document.getElementById('resume-file-input').click() }}
      >
        <input id="resume-file-input" type="file" accept=".pdf" style={{display:'none'}}
          onChange={e => { const f=e.target.files[0]; if(f) handleFileUpload(f); e.target.value='' }} />

        {analyzing ? (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:12}}>
            <Spinner size={32} color="var(--cyan)" />
            <div style={{fontSize:14,fontWeight:600,color:'var(--cyan)'}}>Analyzing Resume...</div>
            <div style={{fontSize:12,color:'var(--muted)'}}>{analyzeMsg}</div>
          </div>
        ) : (
          <>
            <div style={{fontSize:32,marginBottom:10}}>📄</div>
            <div style={{fontSize:15,fontWeight:600,marginBottom:5}}>
              Drop your resume PDF here
            </div>
            <div style={{fontSize:13,color:'var(--muted)',marginBottom:14}}>
              or click to browse · PDF only · Max 10MB
            </div>
            <div style={{display:'inline-flex',alignItems:'center',gap:8,padding:'8px 18px',background:'linear-gradient(135deg,#00d4ff,#8b5cf6)',borderRadius:10,color:'#fff',fontSize:13,fontWeight:600}}>
              ✦ Upload & AI Analyze Resume
            </div>
            <div style={{marginTop:10,fontSize:11,color:'var(--muted)'}}>AI reads your PDF and fills in all fields automatically</div>
          </>
        )}
        {analyzeMsg && !analyzing && (
          <div style={{marginTop:12,fontSize:12,color:analyzeMsg.startsWith('✓')?'var(--green)':'var(--red)',fontWeight:500}}>{analyzeMsg}</div>
        )}
      </div>

      {/* AI Keywords found */}
      {resume?.technicalKeywords?.length > 0 && (
        <div style={{background:'var(--bg2)',border:'1px solid rgba(0,212,255,.1)',borderRadius:12,padding:'12px 16px',marginBottom:18,display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
          <span style={{fontSize:11,color:'var(--muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:'.06em',flexShrink:0}}>Keywords Found:</span>
          {resume.technicalKeywords.map(k=>(
            <span key={k} style={{padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:500,background:'rgba(0,212,255,.08)',color:'var(--cyan)',border:'1px solid rgba(0,212,255,.15)'}}>{k}</span>
          ))}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:16}}>
        {/* ATS Score */}
        <div style={{background:'var(--bg2)',border:'1px solid rgba(0,212,255,.1)',borderRadius:16,padding:20}}>
          <div style={{fontSize:13,fontWeight:600,marginBottom:16}}>ATS Score Analysis</div>
          <div style={{display:'flex',alignItems:'center',gap:20,marginBottom:20}}>
            {/* Circular score */}
            <div style={{position:'relative',width:80,height:80,flexShrink:0}}>
              <svg width="80" height="80" style={{transform:'rotate(-90deg)'}}>
                <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="8"/>
                <circle cx="40" cy="40" r="32" fill="none" stroke="#f59e0b" strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2*Math.PI*32}
                  strokeDashoffset={2*Math.PI*32*(1-(score?.score||0)/100)}
                  style={{transition:'stroke-dashoffset 1.3s cubic-bezier(.22,1,.36,1)'}}/>
              </svg>
              <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
                <div style={{fontSize:18,fontWeight:800,color:'var(--text)',lineHeight:1,fontFamily:'var(--mono)'}}>{score?.score||0}</div>
                <div style={{fontSize:9,color:'var(--muted)',marginTop:2}}>Score</div>
              </div>
            </div>
            <div style={{flex:1}}>
              {[
                {l:'Section Completeness',v:score?.breakdown?.sections||0,fill:'linear-gradient(90deg,#00d4ff,#22d3ee)'},
                {l:'ATS Compatibility',   v:score?.breakdown?.ats||0,     fill:'linear-gradient(90deg,#f59e0b,#ef4444)'},
                {l:'Keyword Density',     v:score?.breakdown?.keywords||0, fill:'linear-gradient(90deg,#8b5cf6,#6366f1)'},
                {l:'Impact Statements',   v:score?.breakdown?.impact||0,   fill:'linear-gradient(90deg,#10b981,#00d4ff)'},
              ].map(b=>(
                <div key={b.l} style={{marginBottom:8}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                    <span style={{fontSize:11,color:'var(--muted2)'}}>{b.l}</span>
                    <span style={{fontSize:11,fontWeight:600,fontFamily:'var(--mono)'}}>{b.v}/100</span>
                  </div>
                  <div style={{height:4,background:'rgba(255,255,255,.06)',borderRadius:2}}>
                    <div style={{width:`${b.v}%`,height:'100%',borderRadius:2,background:b.fill,transition:'width 1.2s cubic-bezier(.22,1,.36,1)'}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            {[
              {l:'ATS Score (0-100)',k:'atsScore'},
              {l:'Keyword Density (0-100)',k:'keywordDensity'},
              {l:'Impact Statements (count)',k:'impactStatements'},
              {l:'Total Pages',k:'totalPages'},
            ].map(({l,k})=>(
              <div key={k}>
                <label style={{fontSize:10,color:'var(--muted)',display:'block',marginBottom:4,textTransform:'uppercase',letterSpacing:'.05em'}}>{l}</label>
                <input type="number" value={form[k]} onChange={e=>setForm(p=>({...p,[k]:+e.target.value}))} className="field" style={{padding:'7px 10px',fontSize:13}}/>
              </div>
            ))}
          </div>
        </div>

        {/* Section Checklist */}
        <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:16,padding:20}}>
          <div style={{fontSize:13,fontWeight:600,marginBottom:14}}>Section Checklist</div>
          <div style={{display:'flex',flexDirection:'column',gap:7}}>
            {Object.entries(SECTION_LABELS).map(([k,l])=>(
              <div key={k} onClick={()=>toggleSection(k)} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 10px',background:'var(--surface2)',borderRadius:8,border:`1px solid ${form.sections[k]?'rgba(16,185,129,.2)':'var(--border)'}`,cursor:'pointer',transition:'all .2s'}}>
                <div style={{width:16,height:16,borderRadius:4,flexShrink:0,background:form.sections[k]?'var(--green)':'transparent',border:form.sections[k]?'none':'1.5px solid var(--border2)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  {form.sections[k]&&<span style={{fontSize:9,color:'#fff'}}>✓</span>}
                </div>
                <span style={{fontSize:12,flex:1,color:form.sections[k]?'var(--text)':'var(--muted2)'}}>{l}</span>
                {!form.sections[k]&&<span style={{padding:'2px 8px',borderRadius:4,fontSize:10,fontWeight:600,background:'rgba(245,158,11,.1)',color:'var(--amber)',border:'1px solid rgba(245,158,11,.2)'}}>Missing</span>}
              </div>
            ))}
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary" style={{width:'100%',padding:11,fontSize:13,marginTop:14,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
            {saving?<><Spinner size={13} color="#fff"/>Saving...</>:'Save Resume Data'}
          </button>
        </div>
      </div>

      {/* AI Weaknesses */}
      {resume?.aiAnalysis?.weaknesses?.length > 0 && (
        <div style={{background:'rgba(245,158,11,.04)',border:'1px solid rgba(245,158,11,.15)',borderRadius:14,padding:'16px 18px',marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:600,color:'var(--amber)',marginBottom:10}}>⚠ AI-Identified Weaknesses</div>
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            {resume.aiAnalysis.weaknesses.map((w,i)=>(
              <div key={i} style={{fontSize:12,color:'var(--muted2)',padding:'6px 10px',background:'rgba(245,158,11,.06)',borderRadius:8}}>{w}</div>
            ))}
          </div>
        </div>
      )}

      {/* AI suggestions */}
      <div style={{background:'linear-gradient(145deg,var(--bg2),#0d0f1c)',border:'1px solid rgba(139,92,246,.15)',borderRadius:16,padding:20}}>
        <div style={{display:'flex',gap:14,alignItems:'flex-start'}}>
          <div style={{width:38,height:38,borderRadius:11,background:'var(--grad2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>✦</div>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:600,marginBottom:12,display:'flex',gap:8,alignItems:'center'}}>
              AI Resume Suggestions
              <span style={{padding:'2px 8px',borderRadius:20,fontSize:10,fontWeight:500,background:'rgba(139,92,246,.1)',color:'var(--purple)',border:'1px solid rgba(139,92,246,.2)'}}>Smart</span>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:7}}>
              {ATS_SUGGESTIONS.map((s,i)=>(
                <div key={i} style={{display:'flex',gap:8,padding:'8px 12px',background:'rgba(139,92,246,.05)',borderRadius:8,border:'1px solid rgba(139,92,246,.1)'}}>
                  <span style={{color:'var(--purple)',fontWeight:700,fontSize:13,flexShrink:0,fontFamily:'var(--mono)'}}>0{i+1}</span>
                  <span style={{fontSize:12,color:'var(--muted2)',lineHeight:1.65}}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const BLANK_IV = {
  company: '', role: '', type: 'Technical', outcome: 'Pending', round: 1,
  date: new Date().toISOString().slice(0, 10),
  scores: { technical: 0, communication: 0, problemSolving: 0, behavioural: 0, systemDesign: 0 },
  overallRating: 0, feedback: '', questionsAsked: ''
}
const OUTCOME_BADGE = { Selected: 'green', Rejected: 'red', Pending: 'amber', 'On Hold': 'purple', Withdrew: 'cyan' }

export function Interviews() {
  const [interviews, setInterviews] = useState([])
  const [score, setScore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm]   = useState(BLANK_IV)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = () => { setLoading(true); api.get('/interviews').then(r=>{setInterviews(r.data.data.interviews);setScore(r.data.data.score)}).catch(console.error).finally(()=>setLoading(false)) }
  useEffect(load,[])

  const openAdd = (iv=null) => {
    if(iv) { setForm({...iv, date:iv.date?new Date(iv.date).toISOString().slice(0,10):new Date().toISOString().slice(0,10), questionsAsked:(iv.questionsAsked||[]).join('\n')}); setEditId(iv._id) }
    else { setForm(BLANK_IV); setEditId(null) }
    setShowAdd(true)
  }
  const handleSave = async () => {
    if(!form.company||!form.role) return
    setSaving(true)
    try {
      const payload = {...form, questionsAsked: typeof form.questionsAsked==='string'?form.questionsAsked.split('\n').filter(Boolean):form.questionsAsked}
      if(editId) await api.put(`/interviews/${editId}`,payload)
      else await api.post('/interviews',payload)
      setShowAdd(false); load()
    } catch(e){alert(e.response?.data?.message||'Error')} finally{setSaving(false)}
  }
  const handleDelete = async (id) => { if(!confirm('Delete?'))return; await api.delete(`/interviews/${id}`); load() }

  if(loading) return <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center'}}><Spinner size={28}/></div>

  return (
    <div style={{flex:1,overflowY:'auto',padding:'24px 28px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <div><h2 style={{fontSize:20,fontWeight:800,letterSpacing:'-0.03em'}}>Interview Tracker</h2><p style={{fontSize:13,color:'var(--muted)',marginTop:2}}>Log and analyze every round</p></div>
        <button onClick={()=>openAdd()} className="btn-primary" style={{padding:'8px 18px',fontSize:13,background:'var(--grad3)'}}>+ Log Interview</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:18}}>
        {[{l:'Total',v:interviews.length,c:'var(--cyan)'},{l:'Selected',v:interviews.filter(i=>i.outcome==='Selected').length,c:'var(--green)'},{l:'Rejected',v:interviews.filter(i=>i.outcome==='Rejected').length,c:'var(--red)'},{l:'Pending',v:interviews.filter(i=>i.outcome==='Pending').length,c:'var(--amber)'}].map(m=>(
          <Card key={m.l} style={{padding:'14px 16px',textAlign:'center'}}>
            <div style={{fontSize:30,fontWeight:900,color:m.c,fontFamily:'var(--mono)'}}>{m.v}</div>
            <div style={{fontSize:11,color:'var(--muted)',marginTop:2}}>{m.l}</div>
          </Card>
        ))}
      </div>

      {interviews.length===0 ? (
        <Card><EmptyState icon="◎" title="No interviews logged" desc="Log your first interview to start tracking performance" action="+ Log Interview" onAction={()=>openAdd()} /></Card>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {interviews.map(iv=>(
            <Card key={iv._id}>
              <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12}}>
                <div style={{flex:1}}>
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6,flexWrap:'wrap'}}>
                    <div style={{fontSize:15,fontWeight:700}}>{iv.company}</div>
                    <Badge color={OUTCOME_BADGE[iv.outcome]||'amber'}>{iv.outcome}</Badge>
                    <Badge color="cyan">{iv.type}</Badge>
                    <span style={{fontSize:12,color:'var(--muted)'}}>Round {iv.round||1}</span>
                  </div>
                  <div style={{fontSize:12,color:'var(--muted2)',marginBottom:10}}>{iv.role} · {iv.date?new Date(iv.date).toLocaleDateString():''}</div>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:7}}>
                    {Object.entries(iv.scores||{}).filter(([,v])=>v>0).slice(0,3).map(([k,v])=>(
                      <div key={k} style={{padding:'6px 10px',background:'var(--surface2)',borderRadius:7,border:'1px solid var(--border)'}}>
                        <div style={{fontSize:14,fontWeight:800,color:v>=7?'var(--green)':v>=5?'var(--amber)':'var(--red)',fontFamily:'var(--mono)'}}>{v}/10</div>
                        <div style={{fontSize:10,color:'var(--muted)',textTransform:'capitalize'}}>{k}</div>
                      </div>
                    ))}
                  </div>
                  {iv.feedback&&<div style={{marginTop:10,fontSize:12,color:'var(--muted2)',lineHeight:1.6,padding:'8px 10px',background:'var(--surface2)',borderRadius:8,border:'1px solid var(--border)'}}>{iv.feedback}</div>}
                </div>
                <div style={{textAlign:'center',flexShrink:0}}>
                  <div style={{fontSize:26,fontWeight:900,color:iv.overallRating>=7?'var(--green)':iv.overallRating>=5?'var(--amber)':'var(--red)',fontFamily:'var(--mono)'}}>{iv.overallRating}</div>
                  <div style={{fontSize:10,color:'var(--muted)',marginBottom:8}}>Overall</div>
                  <div style={{display:'flex',flexDirection:'column',gap:5}}>
                    <button onClick={()=>openAdd(iv)} style={{background:'none',border:'1px solid var(--border)',borderRadius:5,padding:'3px 8px',color:'var(--muted2)',fontSize:11,cursor:'pointer'}}>Edit</button>
                    <button onClick={()=>handleDelete(iv._id)} style={{background:'none',border:'1px solid rgba(248,113,113,.2)',borderRadius:5,padding:'3px 8px',color:'var(--red)',fontSize:11,cursor:'pointer'}}>Delete</button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showAdd && (
        <Modal title={editId?'Edit Interview':'Log Interview'} onClose={()=>setShowAdd(false)} width={540}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Company *" value={form.company} onChange={v=>setForm(p=>({...p,company:v}))} placeholder="Google" required />
            <FormField label="Role *"    value={form.role}    onChange={v=>setForm(p=>({...p,role:v}))}    placeholder="SDE Intern" required />
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Interview Type" value={form.type}    onChange={v=>setForm(p=>({...p,type:v}))}    options={['Technical','HR','System Design','DSA','Behavioral','Mixed']} />
            <FormField label="Outcome"        value={form.outcome} onChange={v=>setForm(p=>({...p,outcome:v}))} options={['Selected','Rejected','Pending','On Hold','Withdrew']} />
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <FormField label="Date"  value={form.date}  onChange={v=>setForm(p=>({...p,date:v}))}  type="date" />
            <FormField label="Round" value={form.round} onChange={v=>setForm(p=>({...p,round:+v}))} type="number" />
          </div>
          <div style={{marginBottom:14}}>
            <label style={{display:'block',fontSize:11,fontWeight:600,color:'var(--muted2)',marginBottom:8,textTransform:'uppercase',letterSpacing:'.07em'}}>Performance Scores (0–10)</label>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
              {['technical','communication','problemSolving','behavioural','systemDesign'].map(k=>(
                <div key={k}>
                  <div style={{fontSize:10,color:'var(--muted)',marginBottom:4,textTransform:'capitalize'}}>{k}</div>
                  <input type="number" min={0} max={10} value={form.scores[k]} onChange={e=>setForm(p=>({...p,scores:{...p.scores,[k]:+e.target.value}}))} className="field" style={{padding:'7px 10px',fontSize:13}} />
                </div>
              ))}
              <div>
                <div style={{fontSize:10,color:'var(--muted)',marginBottom:4}}>Overall Rating</div>
                <input type="number" min={0} max={10} step={0.1} value={form.overallRating} onChange={e=>setForm(p=>({...p,overallRating:+e.target.value}))} className="field" style={{padding:'7px 10px',fontSize:13}} />
              </div>
            </div>
          </div>
          <FormField label="Feedback / Notes" value={form.feedback} onChange={v=>setForm(p=>({...p,feedback:v}))} placeholder="What went well, what to improve..." />
          <button onClick={handleSave} disabled={saving} className="btn-primary" style={{width:'100%',padding:12,fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',gap:8,background:'var(--grad3)'}}>
            {saving?<><Spinner size={14} color="#fff"/>Saving...</>:(editId?'Update Interview':'Log Interview')}
          </button>
        </Modal>
      )}
    </div>
  )
}

/* ═══════════════════════════════ AI INSIGHTS ════════════════════════ */
export function AIInsights({ latestAI, onRunAI, aiLoading }) {
  return (
    <div style={{flex:1,overflowY:'auto',padding:'24px 28px'}}>
      <div style={{marginBottom:24}}>
        <h2 style={{fontSize:20,fontWeight:800,letterSpacing:'-0.03em'}}>AI Intelligence</h2>
        <p style={{fontSize:13,color:'var(--muted)',marginTop:2}}>AI-powered analysis · Personalized to your exact data</p>
      </div>

      {!latestAI ? (
        <Card gradient style={{textAlign:'center',padding:60,border:'1px solid rgba(167,139,250,.15)'}}>
          <div style={{fontSize:48,marginBottom:20,opacity:.4}}>✦</div>
          <div style={{fontSize:18,fontWeight:700,marginBottom:10}}>Generate Your AI Report</div>
          <div style={{fontSize:14,color:'var(--muted2)',marginBottom:32,maxWidth:420,margin:'0 auto 32px',lineHeight:1.7}}>Get a hyper-personalized analysis of your placement readiness — strengths, skill gaps, 4-week roadmap, and prioritized actions.</div>
          <button onClick={onRunAI} disabled={aiLoading} className="btn-primary" style={{padding:'12px 36px',fontSize:14,display:'inline-flex',alignItems:'center',gap:8,background:'var(--grad2)'}}>
            {aiLoading?<><Spinner size={15} color="#fff"/>AI is analyzing your data...</>:'✦ ✦ Run AI Analysis'}
          </button>
          {aiLoading && <div style={{marginTop:16,fontSize:12,color:'var(--muted)'}}>This usually takes 10–20 seconds...</div>}
        </Card>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          {/* Summary */}
          <Card gradient style={{border:'1px solid rgba(167,139,250,.2)'}}>
            <div style={{display:'flex',gap:14,alignItems:'flex-start'}}>
              <div style={{width:40,height:40,borderRadius:12,background:'var(--grad2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0}}>✦</div>
              <div>
                <div style={{fontSize:13,fontWeight:700,marginBottom:8,display:'flex',gap:8,alignItems:'center'}}>AI Analysis <Badge color="purple">Personalized</Badge> <span style={{fontSize:10,color:'var(--muted)'}}>Generated {new Date(latestAI.generatedAt).toLocaleDateString()}</span></div>
                <p style={{fontSize:13,color:'var(--muted2)',lineHeight:1.75}}>{latestAI.analysis?.overallSummary}</p>
              </div>
            </div>
          </Card>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
            <Card>
              <div style={{fontSize:13,fontWeight:700,marginBottom:12,color:'var(--green)'}}>✓ Strengths</div>
              {latestAI.analysis?.strengths?.map((s,i)=>(
                <div key={i} style={{display:'flex',gap:8,padding:'7px 10px',background:'rgba(16,185,129,.05)',borderRadius:8,border:'1px solid rgba(16,185,129,.1)',marginBottom:6}}>
                  <span style={{color:'var(--green)',fontWeight:700,flexShrink:0}}>+</span>
                  <span style={{fontSize:12,color:'var(--muted2)',lineHeight:1.6}}>{s}</span>
                </div>
              ))}
            </Card>
            <Card>
              <div style={{fontSize:13,fontWeight:700,marginBottom:12,color:'var(--amber)'}}>⚠ Weaknesses</div>
              {latestAI.analysis?.weaknesses?.map((w,i)=>(
                <div key={i} style={{display:'flex',gap:8,padding:'7px 10px',background:'rgba(251,191,36,.05)',borderRadius:8,border:'1px solid rgba(251,191,36,.1)',marginBottom:6}}>
                  <span style={{color:'var(--amber)',fontWeight:700,flexShrink:0}}>!</span>
                  <span style={{fontSize:12,color:'var(--muted2)',lineHeight:1.6}}>{w}</span>
                </div>
              ))}
            </Card>
          </div>

          {/* Priority actions */}
          <Card>
            <div style={{fontSize:13,fontWeight:700,marginBottom:14}}>Priority Actions</div>
            {latestAI.analysis?.priorityActions?.map((a,i)=>(
              <div key={i} style={{padding:'12px 14px',background:'var(--surface2)',borderRadius:10,border:'1px solid var(--border)',marginBottom:8}}>
                <div style={{display:'flex',gap:10,alignItems:'center',marginBottom:5,flexWrap:'wrap'}}>
                  <Badge color={a.priority==='High'?'red':'amber'}>{a.priority}</Badge>
                  <span style={{fontSize:13,fontWeight:600}}>{a.action}</span>
                </div>
                <div style={{fontSize:12,color:'var(--muted2)',lineHeight:1.6}}>{a.reason}</div>
                <div style={{fontSize:11,color:'var(--cyan)',marginTop:5}}>⏱ {a.timeEstimate}</div>
              </div>
            ))}
          </Card>

          <div style={{textAlign:'center',paddingTop:8}}>
            <button onClick={onRunAI} disabled={aiLoading} className="btn-secondary" style={{padding:'9px 24px',fontSize:13,display:'inline-flex',alignItems:'center',gap:8}}>
              {aiLoading?<><Spinner size={13}/>Re-analyzing...</>:'✦ Regenerate Analysis'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════ ROADMAP ════════════════════════════ */
export function Roadmap({ latestAI }) {
  const DEFAULT_WEEKS = [
    { week:1, focus:'Resume Overhaul + DP Foundations', tasks:['Rewrite all resume bullet points with metrics format','Solve 5 DP problems: Fibonacci, Coin Change variants','Solve 5 DP problems: Knapsack variants','Upload updated resume and check ATS score'], goals:['Resume ATS score above 75','Complete 10 DP problems'] },
    { week:2, focus:'Graphs + Mock Technical Interview',  tasks:['Solve 5 Graph problems: BFS/DFS','Solve 5 Graph problems: Topological sort','Conduct 1 full mock technical interview','Log interview scores in PlaceIQ'], goals:['Cover Graph topic fully','Mock interview score above 7/10'] },
    { week:3, focus:'Hard Problems + System Design',      tasks:['Attempt 3 Hard LeetCode problems','Study system design: Design a URL shortener','Mock system design interview','Revise weakest topics from PlaceIQ analytics'], goals:['Hard problem count above 15','Complete 1 system design mock'] },
    { week:4, focus:'Applications + Final Polish',        tasks:['Apply to 10 target companies','Finalize all GitHub READMEs with demo GIFs','Conduct 2 HR behavioral round mocks','Full PlaceIQ score review — target 80+'], goals:['10 applications submitted','Overall PlaceIQ score above 80'] },
  ]
  const weeks = latestAI?.analysis?.roadmap?.length ? latestAI.analysis.roadmap : DEFAULT_WEEKS
  const WEEK_COLORS = ['var(--cyan)','var(--purple)','var(--pink)','var(--green)']

  return (
    <div style={{flex:1,overflowY:'auto',padding:'24px 28px'}}>
      <div style={{marginBottom:24}}>
        <h2 style={{fontSize:20,fontWeight:800,letterSpacing:'-0.03em'}}>4-Week Roadmap</h2>
        <p style={{fontSize:13,color:'var(--muted)',marginTop:2}}>
          {latestAI?.analysis?.roadmap ? 'AI-personalized roadmap based on your data' : 'Default roadmap · Generate AI report for personalized plan'}
        </p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
        {weeks.map((w,i)=>(
          <Card key={i} style={{position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:14,right:16,fontSize:68,fontWeight:900,color:'rgba(255,255,255,.022)',fontFamily:'var(--mono)',lineHeight:1,userSelect:'none'}}>W{w.week}</div>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
              <div style={{width:30,height:30,borderRadius:9,background:WEEK_COLORS[i],display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:800,color:'#000',flexShrink:0}}>{w.week}</div>
              <div>
                <div style={{fontSize:10,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.07em'}}>Week {w.week}</div>
                <div style={{fontSize:14,fontWeight:700}}>{w.focus}</div>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:12}}>
              {w.tasks?.map((t,j)=>(
                <div key={j} style={{display:'flex',gap:8,fontSize:12,color:'var(--muted2)',lineHeight:1.55,alignItems:'flex-start'}}>
                  <span style={{color:WEEK_COLORS[i],flexShrink:0,marginTop:1}}>→</span><span>{t}</span>
                </div>
              ))}
            </div>
            {w.goals?.length>0 && (
              <div style={{padding:'8px 10px',background:`${WEEK_COLORS[i]}10`,borderRadius:8,border:`1px solid ${WEEK_COLORS[i]}25`}}>
                <div style={{fontSize:10,color:'var(--muted)',marginBottom:4,textTransform:'uppercase',letterSpacing:'.06em'}}>Goals by end of week</div>
                {w.goals.map((g,j)=><div key={j} style={{fontSize:11,color:'var(--muted2)',marginBottom:2}}>• {g}</div>)}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
