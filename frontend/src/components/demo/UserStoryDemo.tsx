import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, CheckCircle2 } from 'lucide-react'
import { useTyping, useDemoTimers, Cursor } from './TypingText'
import type { DemoStage, DemoTestCase } from './DemoCard'
import { DemoControls, StatusBar, StageButton, SummaryPills, TestCard } from './DemoCard'

const STORY = `As a new user, I want to register with my
email and password so that I can access
the platform.

Acceptance Criteria:
- Email must be a valid format
- Password must be at least 8 characters
- Duplicate emails should be rejected
- User receives a confirmation email
- Account is inactive until email verified`

const CRITERIA = [
  'Email must be a valid format',
  'Password must be at least 8 characters',
  'Duplicate emails should be rejected',
  'User receives a confirmation email',
  'Account is inactive until email verified',
]

// Sample test output — placeholder values only, not real credentials
const EXECUTABLE = `import pytest

def test_register_valid_credentials():
    """Happy path: valid email + strong password."""
    response = register(email="user@example.com", password="<valid-password>")
    assert response.status_code == 201
    assert response.json()["message"] == "Verification email sent"

def test_register_invalid_email_format():
    response = register(email="not-an-email", password="<valid-password>")
    assert response.status_code == 422

def test_register_weak_password():
    response = register(email="user@example.com", password="short")
    assert response.status_code == 422
    assert "8 characters" in response.json()["detail"]

def test_register_duplicate_email():
    register(email="user@example.com", password="<valid-password>")
    response = register(email="user@example.com", password="<another-password>")
    assert response.status_code == 409

def test_register_sql_injection():
    response = register(email="'; DROP TABLE users; --", password="x")
    assert response.status_code in [400, 422]

def test_register_empty_fields():
    response = register(email="", password="")
    assert response.status_code == 422`

const TESTS: DemoTestCase[] = [
  {
    id: 'tc_001', name: 'test_register_valid_credentials', category: 'positive',
    description: 'Happy path: register with valid email and strong password returns 201 and sends confirmation email.',
    assertions: ['Status code is 201', 'Confirmation email is sent', 'Account created in inactive state'],
  },
  {
    id: 'tc_002', name: 'test_register_invalid_email_format', category: 'negative',
    description: 'Registration with malformed email address is rejected with 422.',
    assertions: ['Status code is 422', 'Error references email format'],
  },
  {
    id: 'tc_003', name: 'test_register_weak_password', category: 'negative',
    description: 'Password shorter than 8 characters is rejected with descriptive error.',
    assertions: ['Status code is 422', 'Error mentions 8 character minimum'],
  },
  {
    id: 'tc_004', name: 'test_register_duplicate_email', category: 'negative',
    description: 'Registering with an already-used email returns 409 Conflict.',
    assertions: ['Status code is 409', 'Error indicates email already exists'],
  },
  {
    id: 'tc_005', name: 'test_register_sql_injection', category: 'edge',
    description: 'SQL injection attempt in email field is safely rejected.',
    assertions: ['Request rejected or sanitized', 'No database error exposed'],
  },
  {
    id: 'tc_006', name: 'test_register_empty_fields', category: 'boundary',
    description: 'Submitting empty email and password returns 422 for both fields.',
    assertions: ['Status code is 422', 'Both fields listed in validation errors'],
  },
]

export default function UserStoryDemo() {
  const [stage, setStage]                     = useState<DemoStage>('idle')
  const [visible, setVisible]                 = useState<DemoTestCase[]>([])
  const [visibleCriteria, setVisibleCriteria] = useState<string[]>([])
  const [outputTab, setOutputTab]             = useState<'criteria' | 'cases' | 'code'>('criteria')
  const { schedule, clearAll }                = useDemoTimers()
  const { typed, running, start, reset: resetTyping } = useTyping(STORY, 16)

  const run = () => {
    clearAll()
    setVisible([])
    setVisibleCriteria([])
    setOutputTab('criteria')
    setStage('typing')

    start(() => {
      setStage('analyzing')

      CRITERIA.forEach((criterion, i) => {
        schedule(() => setVisibleCriteria(prev => [...prev, criterion]), 300 + i * 280)
      })

      const criteriaDelay = 300 + CRITERIA.length * 280 + 400
      schedule(() => {
        setStage('generating')
        setOutputTab('cases')
        TESTS.forEach((tc, i) => {
          schedule(() => {
            setVisible(prev => [...prev, tc])
            if (i === TESTS.length - 1) setStage('done')
          }, i * 370)
        })
      }, criteriaDelay)
    })
  }

  const reset = () => {
    clearAll()
    resetTyping()
    setStage('idle')
    setVisible([])
    setVisibleCriteria([])
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Input</p>
          <p className="text-sm text-slate-300 font-mono mt-0.5">User story → acceptance criteria → tests</p>
        </div>
        <DemoControls stage={stage} onRun={run} onReset={reset} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* LEFT — story input */}
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', minHeight: 420 }}>
          <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0d0d14' }}>
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-[11px] font-mono text-slate-500 ml-1">user-story.txt</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold"
              style={{ background: 'rgba(167,139,250,0.1)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
              User Story
            </span>
          </div>

          <div className="flex-1 p-5 overflow-auto" style={{ background: '#0d1117' }}>
            <pre className="text-sm font-sans text-slate-300 leading-relaxed whitespace-pre-wrap">
              {typed || (stage === 'idle' ? <span className="text-slate-600">{'// Click Run Demo to start...'}</span> : '')}
              {running && <Cursor />}
            </pre>
          </div>

          <div className="px-4 py-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <StageButton stage={stage} idleLabel="Generate Tests" doneCount={TESTS.length} accentColor="#a78bfa" />
          </div>
        </div>

        {/* RIGHT — output */}
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', minHeight: 420 }}>
          <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0d0d14' }}>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">AI Output</span>
            <AnimatePresence>{stage === 'done' && <SummaryPills tests={visible} />}</AnimatePresence>
          </div>

          <AnimatePresence><StatusBar stage={stage} /></AnimatePresence>

          {(visibleCriteria.length > 0 || stage === 'done') && (
            <div className="flex gap-1 p-1 mx-4 mt-3 rounded-xl shrink-0" style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.07)' }}>
              {(['criteria', 'cases', 'code'] as const).map(v => (
                <button key={v} onClick={() => setOutputTab(v)}
                  className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200"
                  style={{
                    color: outputTab === v ? '#fff' : 'rgba(148,163,184,0.5)',
                    background: outputTab === v ? 'rgba(99,102,241,0.2)' : 'transparent',
                    border: outputTab === v ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                  }}>
                  {v === 'criteria' ? '📝 Criteria' : v === 'cases' ? '📋 Tests' : '💻 Code'}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">

              {stage === 'idle' && (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full py-16 text-center">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.15)' }}>
                    <FileText size={20} className="text-violet-400/40" />
                  </div>
                  <p className="text-xs text-slate-600">AI output will appear here</p>
                </motion.div>
              )}

              {outputTab === 'criteria' && stage !== 'idle' && (
                <motion.div key="criteria" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-3">Extracted Acceptance Criteria</p>
                  {visibleCriteria.length === 0 && (
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4 }}
                      className="flex items-center justify-center py-10 text-xs text-slate-600">
                      Analyzing story...
                    </motion.div>
                  )}
                  {visibleCriteria.map((criterion, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      className="flex items-start gap-3 px-4 py-3 rounded-xl"
                      style={{ background: 'rgba(167,139,250,0.06)', border: '1px solid rgba(167,139,250,0.15)' }}
                    >
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring' }}>
                        <CheckCircle2 size={14} className="text-violet-400 mt-0.5 shrink-0" />
                      </motion.div>
                      <span className="text-xs text-slate-300 leading-relaxed">{criterion}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {outputTab === 'cases' && (
                <motion.div key="cases" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  {visible.length === 0 && (
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4 }}
                      className="flex items-center justify-center py-16 text-xs text-slate-600">
                      Generating test cases...
                    </motion.div>
                  )}
                  {visible.map((tc, i) => <TestCard key={tc.id} tc={tc} index={i} />)}
                </motion.div>
              )}

              {outputTab === 'code' && stage === 'done' && (
                <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="rounded-xl overflow-hidden" style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center gap-2 px-4 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-red-500/50" />
                        <div className="w-2 h-2 rounded-full bg-amber-500/50" />
                        <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-600 ml-1">test_user_registration.py</span>
                    </div>
                    <pre className="p-4 text-xs font-mono text-slate-300 leading-relaxed overflow-x-auto whitespace-pre">{EXECUTABLE}</pre>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
