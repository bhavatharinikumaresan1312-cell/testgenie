import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, CheckCircle2, XCircle, AlertCircle, RotateCcw,
  ChevronDown, ChevronUp, Loader2, ShieldCheck, X, Terminal,
  Copy, Check, Sparkles, Lightbulb, Wrench,
} from 'lucide-react'
import { toast } from 'sonner'
import { runTests } from '../../services/api'
import CodeEditor from '../CodeEditor'
import type { GenerateResponse, RunTestResponse, TestRunResult } from '../../types'

interface Props {
  result: GenerateResponse | null
  code: string
  onClose: () => void
  showEnhanced?: boolean
  onApplyEnhanced?: (code: string) => void
}

function CoverageRing({ score }: { score: number }) {
  const r = 40, circ = 2 * Math.PI * r, dash = (score / 100) * circ
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg width="96" height="96" className="-rotate-90">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#EBEBEB" strokeWidth="8" />
        <motion.circle cx="48" cy="48" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '26px', color, lineHeight: 1 }}>{score}</span>
        <span className="text-xs font-bold" style={{ color: '#888' }}>%</span>
      </div>
    </div>
  )
}

function ResultRow({ r, index }: { r: TestRunResult; index: number }) {
  const [open, setOpen] = useState(false)
  const isPass = r.status === 'pass'
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
      className="rounded-2xl overflow-hidden"
      style={{ border: `1.5px solid ${isPass ? 'rgba(22,163,74,0.2)' : 'rgba(220,38,38,0.2)'}`, background: isPass ? '#FAFFFE' : '#FFFAFA' }}
    >
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-3 text-left" style={{ padding: '14px 18px' }}>
        {isPass
          ? <CheckCircle2 size={18} style={{ color: '#16a34a', flexShrink: 0 }} />
          : <XCircle size={18} style={{ color: '#dc2626', flexShrink: 0 }} />
        }
        <span className="flex-1 text-sm font-mono font-medium truncate" style={{ color: '#231F20' }}>{r.name}</span>
        <span className="text-xs font-bold px-2.5 py-1 rounded-lg shrink-0"
          style={{ background: isPass ? '#F0FDF4' : '#FEF2F2', color: isPass ? '#16a34a' : '#dc2626' }}>
          {r.status.toUpperCase()}
        </span>
        <span style={{ color: '#ABABAB', marginLeft: '8px' }}>{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
            <div style={{ padding: '0 18px 18px', borderTop: `1px solid ${isPass ? 'rgba(22,163,74,0.12)' : 'rgba(220,38,38,0.12)'}` }} className="space-y-3 pt-4">
              {r.input != null && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#ABABAB' }}>Input</p>
                  <pre className="text-xs font-mono rounded-xl p-3 overflow-x-auto" style={{ background: '#F4F4F6', color: '#231F20' }}>
                    {JSON.stringify(r.input, null, 2)}
                  </pre>
                </div>
              )}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                {r.expected != null && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#ABABAB' }}>Expected</p>
                    <pre className="text-xs font-mono rounded-xl p-3" style={{ background: '#F0FDF4', color: '#16a34a' }}>
                      {JSON.stringify(r.expected, null, 2)}
                    </pre>
                  </div>
                )}
                {r.actual != null && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#ABABAB' }}>Actual</p>
                    <pre className="text-xs font-mono rounded-xl p-3" style={{ background: !isPass ? '#FEF2F2' : '#F0FDF4', color: !isPass ? '#dc2626' : '#16a34a' }}>
                      {JSON.stringify(r.actual, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
              {(r.error || r.reason) && (
                <div className="flex items-start gap-2 rounded-xl p-3" style={{ background: '#FEF2F2', border: '1px solid rgba(220,38,38,0.15)' }}>
                  <AlertCircle size={14} style={{ color: '#dc2626', flexShrink: 0, marginTop: '1px' }} />
                  <div>
                    {r.error && <p className="text-xs font-mono font-medium" style={{ color: '#dc2626' }}>{r.error}</p>}
                    {r.reason && <p className="text-xs font-medium mt-1 leading-relaxed" style={{ color: '#888' }}>{r.reason}</p>}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function ExecutionPanel({ result, code, onClose, onApplyEnhanced, showEnhanced = true }: Props) {
  const [tab, setTab]             = useState<'run' | 'enhanced'>('run')
  const [running, setRunning]     = useState(false)
  const [runResult, setRunResult] = useState<RunTestResponse | null>(null)
  const [copied, setCopied]       = useState(false)
  const [copiedEnhanced, setCopiedEnhanced] = useState(false)

  const lang      = result?.detected_language || result?.language || ''
  const isPython  = lang === 'python'
  const isJS      = ['javascript', 'js', 'typescript', 'ts', 'node'].includes(lang)
  const isJava    = lang === 'java'
  const hasCode   = !!code.trim()
  const isRunnable = isPython || isJS || isJava
  const canRun    = !!result && (isPython || isJS || isJava) && (isPython ? hasCode : !!result.executableTests)
  const hasEnhanced = showEnhanced && !!(result?.enhanced_code || (result?.improvements && result.improvements.length > 0))

  const langLabel = isPython ? 'Python' : isJS ? 'JavaScript/Node' : isJava ? 'Java' : lang
  const frameworkLabel = result?.framework || (isPython ? 'pytest' : isJS ? 'Jest' : isJava ? 'JUnit' : '')

  const handleRun = async () => {
    if (!result) return
    if (isPython && !hasCode) { toast.error('Paste your Python code in the editor first'); return }
    if (!isPython && !result.executableTests) { toast.error('No executable tests available'); return }
    setRunning(true)
    setRunResult(null)
    try {
      const res = await runTests(
        isPython ? code : result.executableTests,
        result.testCases,
        lang || 'python',
        undefined,
        result.executableTests,
      )
      setRunResult(res)
      res.failed === 0
        ? toast.success(`All ${res.passed} tests passed!`)
        : toast.error(`${res.failed} test${res.failed > 1 ? 's' : ''} failed — ${res.passed} passed`)
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Execution failed'
      toast.error(msg)
    } finally {
      setRunning(false)
    }
  }

  const handleCopyTestCode = () => {
    if (!result?.executableTests) return
    navigator.clipboard.writeText(result.executableTests)
    setCopied(true)
    toast.success('Test code copied')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopyEnhanced = () => {
    if (!result?.enhanced_code) return
    navigator.clipboard.writeText(result.enhanced_code)
    setCopiedEnhanced(true)
    toast.success('Enhanced code copied')
    setTimeout(() => setCopiedEnhanced(false), 2000)
  }

  return (
    <div className="flex flex-col h-full" style={{ background: '#FFFFFF' }}>

      {/* Header */}
      <div className="shrink-0 flex items-center justify-between" style={{ padding: '18px 20px', borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}>
            <Terminal size={16} style={{ color: '#7353F6' }} />
          </div>
          <div>
            <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '20px', color: '#231F20', letterSpacing: '0.06em', lineHeight: 1 }}>
              Test Runner
            </p>
            <p className="text-xs font-medium mt-1" style={{ color: '#888' }}>
              Run generated tests and review the improved version side by side.
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-2.5 rounded-xl" style={{ color: '#ABABAB' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#F4F4F6' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
        >
          <X size={20} />
        </button>
      </div>

      {/* Tab bar */}
      <div className="shrink-0 p-3" style={{ borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}>
        <div className="agentica-tab-group">
        <button
          onClick={() => setTab('run')}
          className={`agentica-tab-button flex items-center gap-2 ${tab === 'run' ? 'active' : ''}`}
        >
          <Play size={13} /> Run Tests
        </button>
        {hasEnhanced && (
          <button
            onClick={() => setTab('enhanced')}
            className={`agentica-tab-button flex items-center gap-2 ${tab === 'enhanced' ? 'active' : ''}`}
          >
            <Sparkles size={13} /> Enhanced Code
            {result?.improvements && result.improvements.length > 0 && (
              <span className="text-xs font-bold px-1.5 py-0.5 rounded-md"
                style={{ background: tab === 'enhanced' ? 'rgba(255,255,255,0.25)' : '#EBE4FF', color: tab === 'enhanced' ? '#fff' : '#7353F6' }}>
                {result.improvements.length}
              </span>
            )}
          </button>
        )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto" style={{ padding: '20px' }}>

        {/* ── RUN TAB ── */}
        {tab === 'run' && (
          <div className="space-y-5">

            {/* Language support notice */}
            {result && !isPython && !isJS && !isJava && lang && (
              <>
                <div className="rounded-2xl p-5" style={{ background: '#FFFBEB', border: '1.5px solid rgba(217,119,6,0.25)' }}>
                  <div className="flex items-start gap-3">
                    <AlertCircle size={18} style={{ color: '#d97706', flexShrink: 0, marginTop: '1px' }} />
                    <div>
                      <p className="text-sm font-bold mb-1" style={{ color: '#92400e' }}>Live execution supports Python, JS, and Java</p>
                      <p className="text-sm font-medium leading-relaxed mb-4" style={{ color: '#78350f' }}>
                        Detected: <strong>{lang}</strong>. Copy the test code and run it locally.
                      </p>
                      <button onClick={handleCopyTestCode} className="flex items-center gap-2 rounded-xl text-sm font-bold"
                        style={{ height: '38px', padding: '0 16px', background: '#FFFFFF', border: '1.5px solid rgba(217,119,6,0.3)', color: '#92400e' }}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? 'Copied!' : 'Copy Test Code'}
                      </button>
                    </div>
                  </div>
                </div>
                <p className="text-xs font-medium mt-3" style={{ color: '#888' }}>
                  Your detected stack and generated framework are ready to run here.
                </p>
              </>
            )}

            {/* Language badge */}
            {result && isRunnable && (
              <div className="rounded-2xl p-4" style={{ background: '#FAFAFA', border: '1px solid #EBEBEB' }}>
                <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold px-3 py-1.5 rounded-xl"
                  style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}>
                  {langLabel}
                </span>
                {frameworkLabel && (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-xl"
                    style={{ background: '#F4F4F6', color: '#888', border: '1px solid #EBEBEB' }}>
                    {frameworkLabel}
                  </span>
                )}
                <span className="text-xs font-semibold px-3 py-1.5 rounded-xl"
                  style={{ background: '#F0FDF4', color: '#16a34a', border: '1px solid rgba(22,163,74,0.2)' }}>
                  ⚡ Live Execution
                </span>
              </div>
              </div>
            )}

            {/* No code notice */}
            {result && isPython && !hasCode && (
              <div className="rounded-2xl p-5" style={{ background: '#EBE4FF', border: '1.5px solid rgba(115,83,246,0.2)' }}>
                <p className="text-sm font-bold mb-1" style={{ color: '#7353F6' }}>Paste your Python code</p>
                <p className="text-sm font-medium" style={{ color: '#5a3fc0' }}>
                  Type or paste your Python function in the editor on the left, then click Run Tests.
                </p>
              </div>
            )}

            {/* No result yet */}
            {!result && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}>
                  <Play size={26} style={{ color: '#7353F6' }} />
                </div>
                <p className="text-base font-bold mb-2" style={{ color: '#231F20' }}>Generate tests first</p>
                <p className="text-sm leading-relaxed max-w-xs" style={{ color: '#888' }}>
                  Click Generate Test Cases on the left, then come back here to run them.
                </p>
              </div>
            )}

            {/* Run button */}
            {isRunnable && (
              <button onClick={handleRun} disabled={!canRun || running}
                className="w-full flex items-center justify-center gap-3 rounded-2xl font-bold text-base transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  height: '56px',
                  background: canRun ? 'linear-gradient(135deg,#7353F6,#00C0FF)' : '#F4F4F6',
                  color: canRun ? '#fff' : '#ABABAB',
                  boxShadow: canRun ? '0 8px 32px rgba(115,83,246,0.35)' : 'none',
                }}
              >
                {running ? <><Loader2 size={20} className="animate-spin" /> Running Tests...</> : <><Play size={20} /> Run Tests</>}
              </button>
            )}

            {/* Results */}
            <AnimatePresence>
              {runResult && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">

                  {/* Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-2xl flex flex-col items-center gap-2 py-4" style={{ background: '#F0FDF4', border: '1.5px solid rgba(22,163,74,0.25)' }}>
                      <CheckCircle2 size={20} style={{ color: '#16a34a' }} />
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '32px', color: '#16a34a', lineHeight: 1 }}>{runResult.passed}</span>
                      <span className="text-xs font-bold" style={{ color: '#16a34a' }}>PASSED</span>
                    </div>
                    <div className="rounded-2xl flex flex-col items-center gap-2 py-4" style={{ background: '#FEF2F2', border: '1.5px solid rgba(220,38,38,0.25)' }}>
                      <XCircle size={20} style={{ color: '#dc2626' }} />
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '32px', color: '#dc2626', lineHeight: 1 }}>{runResult.failed}</span>
                      <span className="text-xs font-bold" style={{ color: '#dc2626' }}>FAILED</span>
                    </div>
                    <div className="rounded-2xl flex flex-col items-center gap-2 py-4" style={{ background: '#F4F4F6', border: '1.5px solid #EBEBEB' }}>
                      <ShieldCheck size={20} style={{ color: '#7353F6' }} />
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '32px', color: '#7353F6', lineHeight: 1 }}>{runResult.total}</span>
                      <span className="text-xs font-bold" style={{ color: '#7353F6' }}>TOTAL</span>
                    </div>
                  </div>

                  {/* Coverage */}
                  {runResult.coverage && (
                    <div className="rounded-2xl p-5" style={{ background: '#FAFAFA', border: '1px solid #EBEBEB' }}>
                      <div className="flex items-center gap-5">
                        <CoverageRing score={runResult.coverage.score} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold mb-2" style={{ color: '#231F20' }}>Coverage Analysis</p>
                          {runResult.coverage.missing.length > 0 ? (
                            <ul className="space-y-1">
                              {runResult.coverage.missing.map((m, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs font-medium" style={{ color: '#888' }}>
                                  <span style={{ color: '#d97706', flexShrink: 0 }}>⚠</span> {m}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm font-semibold" style={{ color: '#16a34a' }}>Full coverage achieved!</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Re-run */}
                  <button onClick={handleRun} disabled={running}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold"
                    style={{ height: '44px', background: '#F4F4F6', border: '1.5px solid #EBEBEB', color: '#555' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'}
                  >
                    <RotateCcw size={14} /> Re-run Tests
                  </button>

                  {/* Individual results */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>
                      Results ({runResult.total})
                    </p>
                    <div className="space-y-3">
                      {runResult.results.map((r, i) => <ResultRow key={i} r={r} index={i} />)}
                    </div>
                  </div>

                  {/* Prompt to view enhanced */}
                  {hasEnhanced && (
                    <button onClick={() => setTab('enhanced')}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold"
                      style={{ height: '44px', background: '#EBE4FF', border: '1.5px solid rgba(115,83,246,0.2)', color: '#7353F6' }}
                    >
                      <Sparkles size={14} /> View Enhanced Code
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ── ENHANCED TAB ── */}
        {tab === 'enhanced' && (
          <div className="space-y-5">

            {!hasEnhanced && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Sparkles size={32} style={{ color: '#ABABAB', marginBottom: '12px' }} />
                <p className="text-base font-bold mb-2" style={{ color: '#231F20' }}>No enhanced code available</p>
                <p className="text-sm" style={{ color: '#888' }}>Generate tests for a code snippet to see enhancement suggestions.</p>
              </div>
            )}

            {/* Improvements list */}
            {result?.improvements && result.improvements.length > 0 && (
              <div className="rounded-2xl overflow-hidden" style={{ border: '1.5px solid rgba(115,83,246,0.2)' }}>
                <div className="flex items-center gap-3 px-5 py-3" style={{ background: '#EBE4FF', borderBottom: '1px solid rgba(115,83,246,0.15)' }}>
                  <Lightbulb size={15} style={{ color: '#7353F6' }} />
                  <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '15px', color: '#7353F6', letterSpacing: '0.06em', flex: 1 }}>
                    Code Improvement Suggestions
                  </p>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ background: '#7353F6', color: '#fff' }}>
                    {result.improvements.length}
                  </span>
                </div>
                <div className="divide-y" style={{ background: '#FAFAFA' }}>
                  {result.improvements.map((imp, i) => (
                    <div key={i} className="flex items-start gap-3 px-5 py-3">
                      <span className="shrink-0 w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold mt-0.5"
                        style={{ background: '#EBE4FF', color: '#7353F6' }}>{i + 1}</span>
                      <p className="text-sm font-medium leading-relaxed" style={{ color: '#444' }}>{imp}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Side-by-side comparison */}
            {result?.enhanced_code && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '16px', color: '#231F20', letterSpacing: '0.06em' }}>
                    Code Comparison
                  </p>
                  <div className="flex gap-2">
                    <button onClick={handleCopyEnhanced}
                      className="flex items-center gap-1.5 rounded-xl text-xs font-bold"
                      style={{ height: '32px', padding: '0 12px', background: copiedEnhanced ? '#F0FDF4' : '#F4F4F6', color: copiedEnhanced ? '#16a34a' : '#555', border: `1px solid ${copiedEnhanced ? 'rgba(22,163,74,0.3)' : '#EBEBEB'}` }}
                    >
                      {copiedEnhanced ? <Check size={11} /> : <Copy size={11} />}
                      {copiedEnhanced ? 'Copied!' : 'Copy'}
                    </button>
                    {onApplyEnhanced && (
                      <button
                        onClick={() => { onApplyEnhanced(result.enhanced_code!); toast.success('Enhanced code applied to editor') }}
                        className="flex items-center gap-1.5 rounded-xl text-xs font-bold"
                        style={{ height: '32px', padding: '0 12px', background: '#16a34a', color: '#fff' }}
                      >
                        <Wrench size={11} /> Apply to Editor
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-bold mb-2" style={{ color: '#ABABAB' }}>Original</p>
                    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #EBEBEB' }}>
                      <CodeEditor value={code || result.executableTests} onChange={() => {}} language={result.language} height="300px" readOnly />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold mb-2" style={{ color: '#16a34a' }}>Enhanced</p>
                    <div className="rounded-xl overflow-hidden" style={{ border: '1.5px solid rgba(22,163,74,0.3)' }}>
                      <CodeEditor value={result.enhanced_code} onChange={() => {}} language={result.language} height="300px" readOnly />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
