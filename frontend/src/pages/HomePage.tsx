import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Zap, Code2, Globe, FileText, BrainCircuit, ArrowRight, TrendingUp, Clock, CheckCircle, Sparkles, ImageIcon } from 'lucide-react'
import Topbar from '../components/sidebar/Topbar'
import { fetchHistory } from '../services/api'
import { useAppStore } from '../store/appStore'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  {
    icon: Code2, title: 'Code Analysis',
    desc: 'Paste Python, Java, or JavaScript — get instant test coverage for every branch, condition, and edge case.',
    color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.2)',
    tag: 'Pytest · JUnit · Jest', route: '/generate/code',
  },
  {
    icon: Globe, title: 'API Testing',
    desc: 'Generate tests for REST endpoints with status code assertions, schema validation, and error scenarios.',
    color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.25)',
    tag: 'GET · POST · PUT · DELETE', route: '/generate/api',
  },
  {
    icon: FileText, title: 'User Stories',
    desc: 'Convert acceptance criteria and requirements into executable test suites automatically.',
    color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.25)',
    tag: 'BDD · Acceptance Tests', route: '/generate/user-story',
  },
  {
    icon: BrainCircuit, title: 'Pseudocode',
    desc: 'Describe your algorithm logic in plain pseudocode and get structured, executable test cases instantly.',
    color: '#00C0FF', bg: '#E8F8FE', border: 'rgba(0,192,255,0.25)',
    tag: 'Algorithm · Logic Tests', route: '/generate/pseudocode',
  },
  {
    icon: ImageIcon, title: 'UI Screenshot',
    desc: 'Upload any UI screenshot — AI detects buttons, forms, and flows and generates test cases automatically.',
    color: '#F59E0B', bg: '#FFFBEB', border: 'rgba(245,158,11,0.25)',
    tag: 'Visual · E2E · Accessibility', route: '/generate/ui',
  },
]

const QUICK_STARTS = [
  { label: 'POST /users — Create user endpoint', type: 'API',        route: '/generate/api',        color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.3)' },
  { label: 'Password reset user flow',           type: 'Story',      route: '/generate/user-story', color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.3)' },
  { label: 'Discount calculator function',       type: 'Code',       route: '/generate/code',       color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.3)' },
  { label: 'Binary search algorithm',            type: 'Pseudocode', route: '/generate/pseudocode', color: '#00C0FF', bg: '#E8F8FE', border: 'rgba(0,192,255,0.3)' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [totalTests, setTotalTests] = useState<number | null>(null)
  const { history: localHistory } = useAppStore()
  const { user } = useAuth()

  useEffect(() => {
    setTotalTests(null)
    if (!user) return
    fetchHistory({ limit: 1 })
      .then(data => setTotalTests(data.total > 0 ? data.total : localHistory.length))
      .catch(() => setTotalTests(localHistory.length))
  }, [localHistory.length, user?.id])

  const STATS = [
    { label: 'Tests Generated', value: totalTests !== null ? String(totalTests) : '—', icon: CheckCircle, color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.2)' },
    { label: 'Avg. Speed',      value: '~8s',  icon: Clock,       color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.25)' },
    { label: 'Frameworks',      value: '4',    icon: TrendingUp,  color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.25)' },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Dashboard" subtitle="Welcome back — here's your workspace" />

      <div className="flex-1 overflow-y-auto pb-24 md:pb-10" style={{ background: '#F4F4F6' }}>
        <div className="page-container space-y-8 md:space-y-10">

          {/* ── Hero ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative rounded-3xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #7353F6 0%, #00C0FF 100%)',
              boxShadow: '0 16px 64px rgba(115,83,246,0.35)',
              padding: '32px',
            }}
          >
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(255,255,255,0.03)' }} />
            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.06)' }} />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: 'rgba(255,255,255,0.04)' }} />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-10">
              <div className="flex-1">
                <div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8"
                  style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', backdropFilter: 'blur(8px)' }}
                >
                  <Sparkles size={15} />
                  Powered by GPT-4o
                </div>
                <h2
                  className="text-white leading-tight mb-6"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(40px, 8vw, 64px)', letterSpacing: '0.03em' }}
                >
                  Generate production-ready<br />
                  test cases instantly
                </h2>
                <p className="text-lg leading-relaxed mb-10 max-w-xl" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  From code snippets, REST APIs, or user stories — get comprehensive Pytest, JUnit, and Jest test suites covering every edge case in seconds.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => navigate('/generate/code')}
                    className="flex items-center justify-center gap-3 font-semibold text-base transition-all hover:scale-105 w-full sm:w-auto"
                    style={{ minHeight: '56px', padding: '0 28px', background: '#FFFFFF', color: '#7353F6', borderRadius: '14px', boxShadow: '0 4px 24px rgba(0,0,0,0.18)' }}
                  >
                    <Zap size={18} />
                    Start Generating
                    <ArrowRight size={17} />
                  </button>
                  <button
                    onClick={() => navigate('/demo')}
                    className="flex items-center justify-center gap-3 font-semibold text-base transition-all w-full sm:w-auto"
                    style={{ minHeight: '56px', padding: '0 28px', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.3)', borderRadius: '14px', backdropFilter: 'blur(8px)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.25)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.15)'}
                  >
                    View Demo
                  </button>
                </div>
              </div>

              <div
                className="hidden xl:block shrink-0 rounded-2xl"
                style={{ width: '320px', padding: '24px', background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.25)', backdropFilter: 'blur(16px)' }}
              >
                <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-4">Sample Output</p>
                <div className="space-y-3">
                  {['test_valid_user_creation', 'test_missing_email_field', 'test_invalid_email_format', 'test_empty_body'].map((name, i) => (
                    <div key={name} className="flex items-center gap-3 px-4 py-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)' }}>
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${['bg-emerald-300','bg-red-300','bg-red-300','bg-yellow-300'][i]}`} />
                      <span className="text-xs font-mono text-white/80 truncate">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Stats ── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="rounded-2xl"
                style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', boxShadow: '0 2px 16px rgba(0,0,0,0.05)', padding: '32px' }}
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
                  style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                  <s.icon size={24} style={{ color: s.color }} />
                </div>
                <div className="mb-2"
                  style={{ color: s.color, fontFamily: "'Bebas Neue', sans-serif", fontSize: '48px', letterSpacing: '0.04em', lineHeight: 1 }}>
                  {s.value}
                </div>
                <div className="text-base font-medium" style={{ color: '#888' }}>{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* ── Features ── */}
          <div>
            <div className="flex items-center gap-4 mb-8">
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '28px', color: '#231F20', letterSpacing: '0.06em' }}>
                Capabilities
              </h3>
              <div className="h-px flex-1" style={{ background: '#EBEBEB' }} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  onClick={() => navigate(f.route)}
                  className="rounded-2xl cursor-pointer group transition-all duration-200"
                  style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', boxShadow: '0 2px 16px rgba(0,0,0,0.05)', padding: '32px' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = f.border; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.08)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 16px rgba(0,0,0,0.05)' }}
                >
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-200"
                    style={{ background: f.bg, border: `1px solid ${f.border}` }}>
                    <f.icon size={26} style={{ color: f.color }} />
                  </div>
                  <h4 className="text-lg font-bold mb-3" style={{ color: '#231F20', fontFamily: "'Montserrat', sans-serif" }}>{f.title}</h4>
                  <p className="text-base leading-relaxed mb-6" style={{ color: '#888' }}>{f.desc}</p>
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-lg"
                    style={{ background: f.bg, color: f.color, border: `1px solid ${f.border}` }}>
                    {f.tag}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── Quick Start ── */}
          <div>
            <div className="flex items-center gap-4 mb-8">
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '28px', color: '#231F20', letterSpacing: '0.06em' }}>
                Quick Start
              </h3>
              <div className="h-px flex-1" style={{ background: '#EBEBEB' }} />
            </div>
            <div className="space-y-4">
              {QUICK_STARTS.map((q, i) => (
                <motion.button
                  key={q.label}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.07 }}
                  whileHover={{ x: 6 }}
                  onClick={() => navigate(q.route)}
                  className="w-full flex items-center justify-between text-left group transition-all duration-200"
                  style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', borderRadius: '16px', padding: '20px 28px', boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = q.border; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.07)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 8px rgba(0,0,0,0.04)' }}
                >
                  <div className="flex items-center gap-5">
                    <span className="text-xs font-bold px-3 py-1.5 rounded-lg"
                      style={{ background: q.bg, color: q.color, border: `1px solid ${q.border}` }}>
                      {q.type}
                    </span>
                    <span className="text-base font-semibold" style={{ color: '#231F20' }}>{q.label}</span>
                  </div>
                  <ArrowRight size={18} style={{ color: '#ABABAB' }} className="group-hover:translate-x-1 transition-transform duration-200" />
                </motion.button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
