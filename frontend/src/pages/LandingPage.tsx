import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import {
  FlaskConical, Zap, Code2, Globe, FileText, ArrowRight,
  Sparkles, CheckCircle, BrainCircuit, X, Play,
} from 'lucide-react'
import CodeDemo from '../components/demo/CodeDemo'
import ApiDemo from '../components/demo/ApiDemo'
import UserStoryDemo from '../components/demo/UserStoryDemo'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { icon: Code2,        title: 'Code Analysis',   desc: 'Paste any function — get full test coverage instantly.',        color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.2)',  tag: 'Pytest · JUnit · Jest' },
  { icon: Globe,        title: 'API Testing',      desc: 'Generate tests for REST endpoints with one click.',             color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.25)',  tag: 'GET · POST · PUT · DELETE' },
  { icon: FileText,     title: 'User Stories',     desc: 'Turn acceptance criteria into executable test suites.',         color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.25)', tag: 'BDD · Acceptance Tests' },
  { icon: BrainCircuit, title: 'Pseudocode',       desc: 'Describe algorithm logic — get structured test cases instantly.', color: '#00C0FF', bg: '#E8F8FE', border: 'rgba(0,192,255,0.25)',  tag: 'Algorithm · Logic Tests' },
]

const PERKS = [
  'Pytest, JUnit & Jest support',
  'Auto language detection',
  'Powered by GPT-4o',
  'Positive, negative & edge cases',
]

const DEMO_TABS = [
  { id: 'code'  as const, label: 'Live Code Demo',       icon: Code2,    color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.3)',  desc: 'Python function → full test suite' },
  { id: 'api'   as const, label: 'Live API Demo',        icon: Globe,    color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.3)',  desc: 'REST endpoint → response + tests' },
  { id: 'story' as const, label: 'Live User Story Demo', icon: FileText, color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.3)', desc: 'Requirement → acceptance tests' },
]

type DemoId = 'code' | 'api' | 'story'

function DemoModal({ id, onClose }: { id: DemoId; onClose: () => void }) {
  const tab = DEMO_TABS.find(t => t.id === id)!
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', padding: '24px' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 24 }}
        transition={{ duration: 0.22 }}
        className="w-full rounded-3xl overflow-hidden flex flex-col"
        style={{ maxWidth: '1100px', maxHeight: '90vh', background: '#111118', boxShadow: '0 40px 120px rgba(0,0,0,0.5)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between shrink-0" style={{ padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: tab.bg, border: `1px solid ${tab.border}` }}>
              <tab.icon size={16} style={{ color: tab.color }} />
            </div>
            <div>
              <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '20px', color: '#FFFFFF', letterSpacing: '0.06em', lineHeight: 1 }}>{tab.label}</p>
              <p className="text-xs font-medium mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{tab.desc}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#fff'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.4)'}
          >
            <X size={20} />
          </button>
        </div>
        {/* Demo content */}
        <div className="flex-1 overflow-y-auto" style={{ padding: '28px' }}>
          {id === 'code'  && <CodeDemo />}
          {id === 'api'   && <ApiDemo />}
          {id === 'story' && <UserStoryDemo />}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const [demoOpen, setDemoOpen] = useState<DemoId | null>(null)

  // If already authenticated, go straight to dashboard
  const { user, initialized } = useAuth()
  if (initialized && user) {
    return <Navigate to="/dashboard" replace />
  }

  const handleDemoClick = (id: DemoId) => setDemoOpen(id)

  return (
    <div className="min-h-screen" style={{ background: '#F4F4F6', fontFamily: "'Montserrat', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav
        className="sticky top-0 z-40 flex items-center justify-between"
        style={{ height: '72px', padding: '0 48px', background: '#FFFFFF', borderBottom: '1px solid #EBEBEB', boxShadow: '0 1px 12px rgba(0,0,0,0.06)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg,#7353F6,#00C0FF)', boxShadow: '0 4px 16px rgba(115,83,246,0.35)' }}
          >
            <FlaskConical size={20} className="text-white" />
          </div>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '22px', color: '#231F20', letterSpacing: '0.08em' }}>
            TestGen AI
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-semibold transition-colors" style={{ color: '#888' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#7353F6'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#888'}
          >
            Sign In
          </Link>
          <Link to="/register" className="btn-gradient flex items-center gap-2 rounded-xl text-sm font-semibold" style={{ height: '44px', padding: '0 24px' }}>
            Get Started <ArrowRight size={15} />
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ padding: '96px 48px 80px', maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 rounded-full text-sm font-semibold mb-8"
            style={{ padding: '8px 20px', background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}
          >
            <Sparkles size={14} /> Powered by GPT-4o
          </div>

          <h1 className="mb-6"
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(52px, 8vw, 88px)', color: '#231F20', letterSpacing: '0.03em', lineHeight: 1.05 }}
          >
            Generate Test Cases<br />
            <span className="gradient-text">In Seconds</span>
          </h1>

          <p className="mx-auto mb-10 text-lg leading-relaxed text-center" style={{ color: '#888', maxWidth: '600px' }}>
            From code snippets, REST APIs, or user stories — get comprehensive Pytest, JUnit, and Jest test suites covering every edge case automatically.
          </p>

          {/* Perks */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
            {PERKS.map(p => (
              <div key={p} className="flex items-center gap-2 text-sm font-medium" style={{ color: '#555' }}>
                <CheckCircle size={16} style={{ color: '#7353F6' }} /> {p}
              </div>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
            <Link to="/register" className="btn-gradient flex items-center gap-3 rounded-2xl font-semibold text-base" style={{ height: '56px', padding: '0 36px' }}>
              <Zap size={18} /> Start for Free <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="flex items-center gap-3 rounded-2xl font-semibold text-base transition-all"
              style={{ height: '56px', padding: '0 36px', background: '#FFFFFF', border: '1.5px solid #EBEBEB', color: '#231F20' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'; (e.currentTarget as HTMLElement).style.color = '#7353F6' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.color = '#231F20' }}
            >
              Sign In
            </Link>
          </div>

          {/* Live Demo CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {DEMO_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleDemoClick(tab.id)}
                className="flex items-center gap-2 rounded-xl text-sm font-semibold transition-all"
                style={{ height: '44px', padding: '0 20px', background: tab.bg, color: tab.color, border: `1px solid ${tab.border}` }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 16px ${tab.border}`}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
              >
                <Play size={13} /> {tab.label}
              </button>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '0 48px 96px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6"
        >
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              onClick={() => navigate('/register')}
              className="rounded-2xl cursor-pointer"
              style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', padding: '32px', boxShadow: '0 2px 16px rgba(0,0,0,0.05)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = f.border; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 16px rgba(0,0,0,0.05)' }}
            >
              <div className="flex items-center justify-center rounded-2xl mb-6"
                style={{ width: '56px', height: '56px', background: f.bg, border: `1px solid ${f.border}` }}
              >
                <f.icon size={26} style={{ color: f.color }} />
              </div>
              <h3 className="text-lg font-bold mb-3" style={{ color: '#231F20' }}>{f.title}</h3>
              <p className="text-sm leading-relaxed mb-4" style={{ color: '#888' }}>{f.desc}</p>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: f.bg, color: f.color, border: `1px solid ${f.border}` }}>
                {f.tag}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Bottom CTA ── */}
      <section style={{ padding: '0 48px 96px', maxWidth: '1200px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-3xl text-center"
          style={{ background: 'linear-gradient(135deg,#7353F6,#00C0FF)', padding: '72px 48px', boxShadow: '0 16px 64px rgba(115,83,246,0.3)' }}
        >
          <h2 className="mb-4 text-white" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '48px', letterSpacing: '0.04em' }}>
            Ready to ship better code?
          </h2>
          <p className="text-lg mb-10" style={{ color: 'rgba(255,255,255,0.85)' }}>
            Join developers who generate test suites in seconds, not hours.
          </p>
          <Link to="/register"
            className="inline-flex items-center gap-3 rounded-2xl font-semibold text-base transition-all hover:scale-105"
            style={{ height: '56px', padding: '0 40px', background: '#FFFFFF', color: '#7353F6', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}
          >
            <Sparkles size={18} /> Create Free Account <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* ── Demo Modal ── */}
      <AnimatePresence>
        {demoOpen && <DemoModal id={demoOpen} onClose={() => setDemoOpen(null)} />}
      </AnimatePresence>
    </div>
  )
}
