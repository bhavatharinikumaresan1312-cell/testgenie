import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe } from 'lucide-react'
import { useTyping, useDemoTimers, Cursor } from './TypingText'
import type { DemoStage, DemoTestCase } from './DemoCard'
import { DemoControls, StatusBar, StageButton, SummaryPills, TestCard } from './DemoCard'

const REQUEST_BODY = `{
  "name": "string",
  "email": "string",
  "age": "number"
}`

const SUCCESS_RESPONSE = `{
  "id": 101,
  "name": "John Doe",
  "email": "user@example.com",
  "age": 25,
  "created_at": "2024-01-15T10:30:00Z"
}`

const EXECUTABLE = `import pytest
import requests

BASE_URL = "https://api.example.com"

def test_post_valid_request():
    res = requests.post(f"{BASE_URL}/users", json={
        "name": "John Doe",
        "email": "user@example.com",
        "age": 25,
    })
    assert res.status_code == 201
    assert "id" in res.json()

def test_post_missing_name():
    res = requests.post(f"{BASE_URL}/users", json={
        "email": "user@example.com"
    })
    assert res.status_code == 422

def test_post_invalid_email():
    res = requests.post(f"{BASE_URL}/users", json={
        "name": "John", "email": "not-an-email"
    })
    assert res.status_code == 422

def test_post_empty_body():
    res = requests.post(f"{BASE_URL}/users", json={})
    assert res.status_code == 422

def test_post_unauthorized():
    res = requests.post(f"{BASE_URL}/users", json={
        "name": "John", "email": "user@example.com"
    })
    assert res.status_code in [201, 401]`

const TESTS: DemoTestCase[] = [
  {
    id: 'tc_001', name: 'test_post_valid_request', category: 'positive',
    description: 'POST /users with valid payload returns 201 and user object with id.',
    assertions: ['Status code is 201', 'Response contains id field', 'Response time < 500ms'],
  },
  {
    id: 'tc_002', name: 'test_post_missing_name', category: 'negative',
    description: 'POST /users without required "name" field returns 422 Validation Error.',
    assertions: ['Status code is 422', 'Error references missing "name" field'],
  },
  {
    id: 'tc_003', name: 'test_post_invalid_email_format', category: 'negative',
    description: 'POST /users with malformed email returns 422.',
    assertions: ['Status code is 422', 'Error references email validation'],
  },
  {
    id: 'tc_004', name: 'test_post_empty_body', category: 'edge',
    description: 'POST /users with empty body returns 422 for all required fields.',
    assertions: ['Status code is 422', 'All required fields listed in error'],
  },
  {
    id: 'tc_005', name: 'test_post_unauthorized', category: 'negative',
    description: 'POST /users without auth token returns 401 Unauthorized.',
    assertions: ['Status code is 401', 'WWW-Authenticate header present'],
  },
  {
    id: 'tc_006', name: 'test_post_oversized_name', category: 'boundary',
    description: 'POST /users with name exceeding max length returns 400 or 422.',
    assertions: ['Status code is 400 or 422', 'Error references field length'],
  },
]

// Error response scenarios shown in the response tab
const ERROR_RESPONSES = [
  { code: '422', label: 'Missing required field', color: '#f87171', bg: 'rgba(239,68,68,0.08)',    border: 'rgba(239,68,68,0.2)',    body: '{"error":"Validation Error","detail":[{"field":"name","msg":"field required"}]}' },
  { code: '401', label: 'Unauthorized',           color: '#fbbf24', bg: 'rgba(251,191,36,0.08)',   border: 'rgba(251,191,36,0.2)',   body: '{"error":"Unauthorized","message":"Authentication credentials were not provided"}' },
  { code: '429', label: 'Rate limit exceeded',    color: '#c084fc', bg: 'rgba(192,132,252,0.08)',  border: 'rgba(192,132,252,0.2)',  body: '{"error":"Too Many Requests","message":"Retry after 60 seconds"}' },
]

export default function ApiDemo() {
  const [stage, setStage]         = useState<DemoStage>('idle')
  const [visible, setVisible]     = useState<DemoTestCase[]>([])
  const [showResp, setShowResp]   = useState(false)
  const [outputTab, setOutputTab] = useState<'response' | 'cases' | 'code'>('response')
  const { schedule, clearAll }    = useDemoTimers()
  const { typed: typedBody, running: typingBody, start: startBody, reset: resetBody } = useTyping(REQUEST_BODY, 22)

  const run = () => {
    clearAll()
    setVisible([])
    setShowResp(false)
    setOutputTab('response')
    setStage('typing')

    startBody(() => {
      setStage('analyzing')
      schedule(() => {
        setShowResp(true)
        setStage('generating')
        TESTS.forEach((tc, i) => {
          schedule(() => {
            setVisible(prev => [...prev, tc])
            if (i === TESTS.length - 1) {
              setStage('done')
              setOutputTab('cases')
            }
          }, 500 + i * 360)
        })
      }, 1000)
    })
  }

  const reset = () => {
    clearAll()
    resetBody()
    setStage('idle')
    setVisible([])
    setShowResp(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Input</p>
          <p className="text-sm text-slate-300 font-mono mt-0.5">REST API endpoint → response + tests</p>
        </div>
        <DemoControls stage={stage} onRun={run} onReset={reset} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* LEFT — API input */}
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', minHeight: 420 }}>
          {/* Chrome */}
          <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0d0d14' }}>
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-[11px] font-mono text-slate-500 ml-1">api-request.json</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold"
              style={{ background: 'rgba(56,189,248,0.1)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.25)' }}>
              REST API
            </span>
          </div>

          <div className="flex-1 p-5 space-y-4 overflow-auto" style={{ background: '#0d1117' }}>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-lg text-xs font-bold font-mono"
                style={{ background: 'rgba(56,189,248,0.12)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.25)' }}>
                POST
              </span>
              <span className="text-sm font-mono text-slate-300">/users</span>
              <Globe size={13} className="text-slate-600 ml-auto" />
            </div>

            <div>
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Headers</p>
              {/* Placeholder values — not real credentials */}
              <div className="rounded-lg p-3 font-mono text-xs space-y-1" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div><span className="text-slate-500">Content-Type: </span><span className="text-emerald-400/80">application/json</span></div>
                <div><span className="text-slate-500">Authorization: </span><span className="text-amber-400/80">Bearer {'<your-token>'}</span></div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Request Body Schema</p>
              <pre className="rounded-lg p-3 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap"
                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {typedBody || (stage === 'idle' ? <span className="text-slate-600">{'// Click Run Demo...'}</span> : '')}
                {typingBody && <Cursor />}
              </pre>
            </div>
          </div>

          <div className="px-4 py-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <StageButton stage={stage} idleLabel="Analyze API" doneLabel="Analysis complete!" accentColor="#38bdf8" />
          </div>
        </div>

        {/* RIGHT — output */}
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', minHeight: 420 }}>
          <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0d0d14' }}>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">API Output</span>
            <AnimatePresence>{stage === 'done' && <SummaryPills tests={visible} />}</AnimatePresence>
          </div>

          <AnimatePresence><StatusBar stage={stage} /></AnimatePresence>

          {(showResp || stage === 'done') && (
            <div className="flex gap-1 p-1 mx-4 mt-3 rounded-xl shrink-0" style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.07)' }}>
              {(['response', 'cases', 'code'] as const).map(v => (
                <button key={v} onClick={() => setOutputTab(v)}
                  className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-200"
                  style={{
                    color: outputTab === v ? '#fff' : 'rgba(148,163,184,0.5)',
                    background: outputTab === v ? 'rgba(99,102,241,0.2)' : 'transparent',
                    border: outputTab === v ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                  }}>
                  {v === 'response' ? '📡 Response' : v === 'cases' ? '📋 Tests' : '💻 Code'}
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
                    style={{ background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.15)' }}>
                    <Globe size={20} className="text-sky-400/40" />
                  </div>
                  <p className="text-xs text-slate-600">API analysis will appear here</p>
                </motion.div>
              )}

              {outputTab === 'response' && showResp && (
                <motion.div key="response" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(16,185,129,0.2)' }}>
                    <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: 'rgba(16,185,129,0.08)', borderBottom: '1px solid rgba(16,185,129,0.15)' }}>
                      <span className="text-xs font-bold text-emerald-400">201 Created</span>
                      <span className="text-[10px] text-slate-500 ml-auto">POST /users</span>
                    </div>
                    <pre className="p-4 text-xs font-mono text-slate-300 leading-relaxed" style={{ background: '#0d1117' }}>{SUCCESS_RESPONSE}</pre>
                  </div>
                  {ERROR_RESPONSES.map((ec, i) => (
                    <motion.div key={ec.code} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}
                      className="rounded-xl overflow-hidden" style={{ border: `1px solid ${ec.border}` }}>
                      <div className="flex items-center gap-2 px-4 py-2" style={{ background: ec.bg, borderBottom: `1px solid ${ec.border}` }}>
                        <span className="text-xs font-bold" style={{ color: ec.color }}>{ec.code}</span>
                        <span className="text-[10px] text-slate-500">{ec.label}</span>
                      </div>
                      <pre className="px-4 py-2.5 text-[10px] font-mono text-slate-400 leading-relaxed overflow-x-auto" style={{ background: '#0d1117' }}>{ec.body}</pre>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {outputTab === 'cases' && (
                <motion.div key="cases" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  {visible.length === 0 && stage !== 'idle' && (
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
                      <span className="text-[10px] font-mono text-slate-600 ml-1">test_users_api.py</span>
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
