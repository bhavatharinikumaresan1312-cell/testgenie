import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Code2, Globe, FileText, ArrowRight, Sparkles } from 'lucide-react'
import Topbar from '../components/sidebar/Topbar'
import CodeDemo from '../components/demo/CodeDemo'
import ApiDemo from '../components/demo/ApiDemo'
import UserStoryDemo from '../components/demo/UserStoryDemo'

type DemoTab = 'code' | 'api' | 'story'

const TABS: { id: DemoTab; label: string; icon: React.ReactNode; description: string; color: string; bg: string; border: string }[] = [
  {
    id: 'code',
    label: 'Code Snippet',
    icon: <Code2 size={15} />,
    description: 'Paste a function → get a full test suite',
    color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.3)',
  },
  {
    id: 'api',
    label: 'API Endpoint',
    icon: <Globe size={15} />,
    description: 'Define an endpoint → get response + tests',
    color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.3)',
  },
  {
    id: 'story',
    label: 'User Story',
    icon: <FileText size={15} />,
    description: 'Write a requirement → get acceptance tests',
    color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.3)',
  },
]

export default function DemoPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<DemoTab>('code')

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar
        title="Live Demo"
        subtitle="Watch AI generate tests in real time — no backend calls, fully simulated"
      />

      <div className="flex-1 overflow-y-auto pb-24 md:pb-10" style={{ background: '#F4F4F6' }}>
        <div className="page-container space-y-8 md:space-y-10">

          {/* ── Page header ── */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '40px', color: '#231F20', letterSpacing: '0.06em' }}>
              Interactive Demo
            </h2>
            <p className="text-base font-medium mt-2 max-w-2xl" style={{ color: '#888' }}>
              Choose a demo below. Each one simulates the full AI pipeline — typing, analysis, and
              step-by-step test generation — entirely in the browser.
            </p>
          </motion.div>

          {/* ── Demo selector cards ── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6"
          >
            {TABS.map(tab => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative text-left rounded-3xl transition-all duration-200 group min-h-[168px]"
                  style={{
                    padding: '24px',
                    background: active ? tab.bg : '#FFFFFF',
                    border: active ? `1.5px solid ${tab.border}` : '1.5px solid #EBEBEB',
                    boxShadow: active ? `0 14px 40px rgba(0,0,0,0.1)` : '0 4px 18px rgba(0,0,0,0.05)',
                  }}
                >
                  {active && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute top-3 right-3 w-2 h-2 rounded-full"
                      style={{ background: tab.color }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}

                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="flex items-center justify-center rounded-xl shrink-0"
                      style={{ width: '44px', height: '44px', background: tab.bg, border: `1px solid ${tab.border}`, color: tab.color }}
                    >
                      {tab.icon}
                    </span>
                    <span className="text-lg font-bold" style={{ color: '#231F20' }}>{tab.label}</span>
                  </div>
                  <p className="text-sm md:text-[15px] font-medium leading-relaxed" style={{ color: '#666' }}>{tab.description}</p>
                </button>
              )
            })}
          </motion.div>

          {/* ── Active demo ── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'code'  && <CodeDemo />}
              {activeTab === 'api'   && <ApiDemo />}
              {activeTab === 'story' && <UserStoryDemo />}
            </motion.div>
          </AnimatePresence>

          {/* ── CTA ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-3xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 md:gap-8"
            style={{
              padding: '32px',
              background: 'linear-gradient(135deg, #7353F6 0%, #00C0FF 100%)',
              boxShadow: '0 12px 48px rgba(115,83,246,0.3)',
            }}
          >
            <div>
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(28px, 5vw, 32px)', color: '#FFFFFF', letterSpacing: '0.06em' }}>
                Ready to use it on your own code?
              </h3>
              <p className="text-base font-medium mt-2" style={{ color: 'rgba(255,255,255,0.8)' }}>
                Paste your code, API spec, or user story and get production-ready tests in seconds.
              </p>
            </div>
            <div className="flex gap-3 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => navigate('/generator')}
                className="flex items-center justify-center gap-2 rounded-2xl font-bold text-sm transition-all hover:scale-105 w-full sm:w-auto"
                style={{ minHeight: '50px', padding: '0 22px', background: '#FFFFFF', color: '#7353F6', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}
              >
                <Sparkles size={15} />
                Try It Now
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  )
}
