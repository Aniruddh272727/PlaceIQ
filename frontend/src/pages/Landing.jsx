import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GradText, Badge, AnimCounter } from '../components/UI'
import { LOGO_BASE64 } from '../assets/logo'

const FEATURES = [
  { icon: '⬡', title: 'Multi-Dimensional Scoring', desc: 'Quantify your readiness across DSA, Projects, Resume and Interview performance with our proprietary 4-axis engine that tracks 20+ signals.', color: 'var(--cyan)' },
  { icon: '◈', title: 'AI-Powered Intelligence', desc: 'Advanced AI analyzes your exact data — not a generic template — and generates a personalized roadmap, skill gap analysis, and weekly action plan.', color: 'var(--purple)' },
  { icon: '◐', title: 'Placement Probability', desc: 'Know your real chances at MAANG, unicorn startups, and product companies before you apply. Updated every week as you improve.', color: 'var(--pink)' },
  { icon: '◇', title: 'Resume ATS Analysis', desc: 'Score your resume against real ATS systems, identify missing keywords, and get line-by-line AI suggestions that actually move the needle.', color: 'var(--green)' },
  { icon: '⬙', title: 'DSA Progress Tracker', desc: 'Log every problem with difficulty, topic, and platform. Get a topic coverage heatmap and consistency score that tells you exactly where you\'re weak.', color: 'var(--amber)' },
  { icon: '◎', title: 'Interview Performance Log', desc: 'Record technical, HR, and system design rounds. Track your scores over time and get AI coaching based on your actual interview history.', color: 'var(--cyan)' },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Connect Your Data', desc: 'Log your LeetCode progress, add your projects with GitHub links, fill in resume quality metrics, and record every interview round.' },
  { step: '02', title: 'Engine Scores You', desc: 'Our multi-dimensional scoring engine weighs 20+ signals across 4 axes to produce a precise, confidence-rated Placement Readiness Score.' },
  { step: '03', title: 'AI Analyzes', desc: 'Advanced AI processes your actual data — not a template — and generates insights no generic checklist or spreadsheet can produce.' },
  { step: '04', title: 'You Improve', desc: 'Follow your prioritized action list, watch your score climb weekly, and track your placement probability rise toward your target company tier.' },
]

function Navbar({ onLogin, onSignup }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '0 48px', height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: scrolled ? 'rgba(8,10,15,.92)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
      transition: 'all .3s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img src={LOGO_BASE64} alt="PlaceIQ" style={{ height: 32, width: 'auto' }} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onLogin} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 18px', fontSize: 13, fontWeight: 500, color: 'var(--muted2)', cursor: 'pointer', transition: 'all .2s' }}
          onMouseEnter={e => { e.target.style.borderColor = 'var(--border2)'; e.target.style.color = 'var(--text)' }}
          onMouseLeave={e => { e.target.style.borderColor = 'var(--border)';  e.target.style.color = 'var(--muted2)' }}>
          Sign In
        </button>
        <button onClick={onSignup} className="btn-primary animate-glow" style={{ padding: '7px 18px', fontSize: 13 }}>
          Get Started Free
        </button>
      </div>
    </nav>
  )
}

export default function Landing() {
  const nav = useNavigate()

  return (
    <div style={{ minHeight: '100vh', overflowX: 'hidden' }}>
      <Navbar onLogin={() => nav('/login')} onSignup={() => nav('/signup')} />

      {/* ── HERO ── */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '100px 24px 80px', overflow: 'hidden' }}>
        <div className="grid-bg" style={{ position: 'absolute', inset: 0, maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '15%', left: '8%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,229,255,.05) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '6%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,.07) 0%, transparent 65%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 860, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h1 className="animate-fadeUp d1" style={{ fontSize: 'clamp(40px,7vw,82px)', fontWeight: 900, lineHeight: 1.04, letterSpacing: '-0.04em', marginBottom: 24 }}>
            Know exactly how ready<br />
            <GradText>you are for placement.</GradText>
          </h1>

          <p className="animate-fadeUp d2" style={{ fontSize: 'clamp(15px,2vw,19px)', color: 'var(--muted2)', lineHeight: 1.75, maxWidth: 580, margin: '0 auto 40px', fontWeight: 300 }}>
            PlaceIQ quantifies your readiness across DSA, Projects, Resume and Interviews — then uses AI to build your personal roadmap to the offer.
          </p>

          <div className="animate-fadeUp d3" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 64 }}>
            <button onClick={() => nav('/signup')} className="btn-primary animate-glow" style={{ padding: '14px 36px', fontSize: 15, borderRadius: 12 }}>
              Start Free — No Credit Card
            </button>
            <button onClick={() => nav('/login')} className="btn-secondary" style={{ padding: '14px 36px', fontSize: 15, borderRadius: 12 }}>
              View Demo Dashboard →
            </button>
          </div>

          {/* Mini dashboard preview */}
          <div className="animate-fadeUp d4" style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, padding: 20, maxWidth: 700, margin: '0 auto', boxShadow: '0 40px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
              {['#ff5f57','#febc2e','#28c840'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
              <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>placeiq.app/dashboard</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
              {[
                { label: 'Readiness Score', value: '72', unit: '/100', color: 'var(--cyan)' },
                { label: 'DSA Problems',    value: '88', unit: ' solved', color: 'var(--purple)' },
                { label: 'Resume ATS',      value: '63', unit: '/100',  color: 'var(--amber)' },
                { label: 'Placement Prob.', value: '74', unit: '%',     color: 'var(--green)' },
              ].map(m => (
                <div key={m.label} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: m.color, fontFamily: 'var(--mono)', lineHeight: 1 }}>
                    {m.value}<span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)', fontFamily: 'var(--font)' }}>{m.unit}</span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>{m.label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, height: 6, background: 'rgba(255,255,255,.04)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '72%', background: 'linear-gradient(90deg,#00e5ff,#a78bfa)', borderRadius: 3, transition: 'width 1s' }} />
            </div>
          </div>
        </div>
      </section>



      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '100px 48px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <Badge color="purple" style={{ marginBottom: 16 }}>How It Works</Badge>
          <h2 style={{ fontSize: 'clamp(26px,4vw,44px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>
            From data to <GradText g="var(--grad2)">placement offer</GradText> in 4 steps
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
          {HOW_IT_WORKS.map((h, i) => (
            <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 28, position: 'relative', overflow: 'hidden', transition: 'border-color .2s, transform .2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,229,255,.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}>
              <div style={{ position: 'absolute', top: 14, right: 16, fontSize: 72, fontWeight: 900, color: 'rgba(255,255,255,.025)', fontFamily: 'var(--mono)', lineHeight: 1, userSelect: 'none' }}>{h.step}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--cyan)', fontFamily: 'var(--mono)', marginBottom: 10 }}>{h.step}</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, letterSpacing: '-0.02em' }}>{h.title}</div>
              <div style={{ fontSize: 14, color: 'var(--muted2)', lineHeight: 1.75 }}>{h.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', padding: '80px 48px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <Badge color="cyan" style={{ marginBottom: 16 }}>Features</Badge>
            <h2 style={{ fontSize: 'clamp(26px,4vw,44px)', fontWeight: 800, letterSpacing: '-0.03em' }}>
              Everything you need to <GradText>get placed</GradText>
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, transition: 'border-color .2s, transform .2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${f.color}30`; e.currentTarget.style.transform = 'translateY(-3px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                <div style={{ fontSize: 26, marginBottom: 14, color: f.color }}>{f.icon}</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10, letterSpacing: '-0.01em' }}>{f.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted2)', lineHeight: 1.75 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '100px 48px' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', background: 'linear-gradient(135deg,rgba(0,229,255,.06),rgba(167,139,250,.06))', border: '1px solid rgba(0,229,255,.12)', borderRadius: 24, padding: '80px 48px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(26px,4vw,48px)', fontWeight: 900, letterSpacing: '-0.04em', marginBottom: 16 }}>
            Your offer is a <GradText>score away.</GradText>
          </h2>
          <p style={{ color: 'var(--muted2)', fontSize: 16, marginBottom: 36, maxWidth: 420, margin: '0 auto 36px' }}>
            Join thousands of students who turned data into dream offers.
          </p>
          <button onClick={() => nav('/signup')} className="btn-primary animate-glow" style={{ padding: '15px 44px', fontSize: 15, borderRadius: 12 }}>
            Create Your Free Account
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '28px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <img src={LOGO_BASE64} alt="PlaceIQ" style={{ height: 28, width: 'auto' }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '7px 16px 7px 7px', background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 40 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--grad)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>SM</div>
          <div style={{ width: 1, height: 22, background: 'var(--border2)' }} />
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted2)' }}>Project by <span style={{ fontWeight: 700, color: 'var(--text)' }}>Shreyas Mandem</span></div>
            <div style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>24BCE0381 · PlaceIQ v2.0</div>
          </div>
          <div style={{ width: 1, height: 22, background: 'var(--border2)' }} />
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>MERN + AI</span>
        </div>

        <div style={{ fontSize: 12, color: 'var(--muted)' }}>© 2024 PlaceIQ. All rights reserved.</div>
      </footer>
    </div>
  )
}
