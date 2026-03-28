import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Copy,
  Download,
  Check,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Gauge,
  FlaskConical,
  Wrench,
  AlertCircle,
  Info,
  ShieldCheck,
  Sparkles,
  Lightbulb,
} from 'lucide-react'
import { toast } from 'sonner'
import { Skeleton } from '../ui/index'
import CodeEditor from '../CodeEditor'
import DownloadModal from './DownloadModal'
import type { GenerateResponse, TestCase, ValidationInfo } from '../../types'
import { formatTestCasePreview } from '../../lib/testFormatter'

interface Props {
  result: GenerateResponse | null
  loading: boolean
  onApplyFix?: (corrected: string) => void
  userCode?: string
  showEnhanced?: boolean
}

const SUMMARY_ITEMS = [
  { key: 'total', label: 'Total', color: '#7353F6', bg: '#F2EEFF', border: 'rgba(115,83,246,0.2)' },
  { key: 'positive', label: 'Positive', color: '#16a34a', bg: '#F0FDF4', border: 'rgba(22,163,74,0.18)' },
  { key: 'negative', label: 'Negative', color: '#dc2626', bg: '#FEF2F2', border: 'rgba(220,38,38,0.18)' },
  { key: 'edge', label: 'Edge', color: '#d97706', bg: '#FFFBEB', border: 'rgba(217,119,6,0.2)' },
  { key: 'boundary', label: 'Boundary', color: '#0284c7', bg: '#EEF9FF', border: 'rgba(0,192,255,0.18)' },
] as const

const CATEGORY_META: Record<string, { color: string; bg: string; border: string; label: string }> = {
  positive: { color: '#16a34a', bg: '#F0FDF4', border: 'rgba(22,163,74,0.2)', label: 'Positive' },
  negative: { color: '#dc2626', bg: '#FEF2F2', border: 'rgba(220,38,38,0.2)', label: 'Negative' },
  edge: { color: '#d97706', bg: '#FFFBEB', border: 'rgba(217,119,6,0.2)', label: 'Edge' },
  boundary: { color: '#0284c7', bg: '#EEF9FF', border: 'rgba(0,192,255,0.18)', label: 'Boundary' },
}

function formatInline(value: unknown): string {
  if (value == null) return '-'
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function formatPretty(value: unknown): string {
  if (value == null) return '-'
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function CoverageRing({ score }: { score: number }) {
  const r = 28
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'

  return (
    <div className="relative w-16 h-16 shrink-0">
      <svg width="64" height="64" className="-rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#E5E7EB" strokeWidth="6" />
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '18px', color, lineHeight: 1 }}>{score}</span>
        <span className="text-[9px] font-bold" style={{ color: '#6B7280' }}>%</span>
      </div>
    </div>
  )
}

function ValidationBanner({ v, onApplyFix }: { v: ValidationInfo; onApplyFix?: (c: string) => void }) {
  const [showCorrected, setShowCorrected] = useState(false)
  const hasError = v.had_errors && v.error
  const hasFix = !!v.corrected

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="shrink-0 mx-6 mt-5 rounded-[24px] overflow-hidden"
      style={{ border: `1px solid ${hasError ? 'rgba(220,38,38,0.18)' : 'rgba(217,119,6,0.18)'}` }}
    >
      <div className="flex items-start gap-3 p-4" style={{ background: hasError ? '#FEF2F2' : '#FFFBEB' }}>
        <div className="shrink-0 mt-0.5">
          {hasError ? <AlertCircle size={18} style={{ color: '#dc2626' }} /> : <Info size={18} style={{ color: '#d97706' }} />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold mb-0.5" style={{ color: hasError ? '#dc2626' : '#b45309' }}>
            {hasFix ? 'Issues detected and auto-corrected before generation' : hasError ? 'Issue detected in your input' : 'Suggestion for better results'}
          </p>
          {v.error && <p className="text-sm font-medium" style={{ color: hasError ? '#b91c1c' : '#444' }}>{v.error}</p>}
          {v.fix && <p className="text-sm font-medium mt-2" style={{ color: '#555' }}><strong>Fix:</strong> {v.fix}</p>}
          {v.warnings.length > 0 && (
            <div className="mt-2 space-y-1">
              {v.warnings.map((warning, index) => (
                <div key={index} className="text-xs font-medium" style={{ color: '#6B7280' }}>
                  • {warning}
                </div>
              ))}
            </div>
          )}
        </div>
        {hasFix && (
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => setShowCorrected((state) => !state)} className="agentica-outline-btn px-3 py-1.5 rounded-xl text-xs font-bold">
              {showCorrected ? 'Hide Fix' : 'View Fix'}
            </button>
            {onApplyFix && v.corrected && (
              <button
                onClick={() => {
                  onApplyFix(v.corrected!)
                  toast.success('Fix applied to input')
                }}
                className="btn-gradient flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl"
              >
                <Wrench size={12} />
                Apply Fix
              </button>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCorrected && v.corrected && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div style={{ borderTop: '1px solid rgba(115,83,246,0.12)' }}>
              <div style={{ padding: '12px 16px', background: '#F2EEFF' }}>
                <span className="text-xs font-bold" style={{ color: '#7353F6' }}>Corrected Version</span>
              </div>
              <pre className="text-sm font-mono leading-relaxed overflow-x-auto" style={{ padding: '16px', background: '#FFFFFF', color: '#2C2C2C' }}>
                {v.corrected}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function TestCaseCard({ tc, index }: { tc: TestCase; index: number }) {
  const meta = CATEGORY_META[tc.category] ?? CATEGORY_META.edge
  const description = tc.description || tc.title || tc.name
  const why = tc.why || tc.expected_result || 'Verifies that the generated requirement is covered by the test suite.'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="rounded-[24px] overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FCFBFF 100%)',
        border: '1px solid rgba(115,83,246,0.14)',
        boxShadow: '0 14px 36px rgba(44,44,44,0.06)',
      }}
    >
      <div
        className="flex items-start justify-between gap-4 flex-wrap"
        style={{
          padding: '18px 22px',
          background: 'linear-gradient(135deg, rgba(115,83,246,0.1) 0%, rgba(0,192,255,0.08) 100%)',
          borderBottom: '1px solid rgba(115,83,246,0.1)',
        }}
      >
        <div>
          <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '22px', color: '#2C2C2C', letterSpacing: '0.07em', lineHeight: 1 }}>
            TEST CASE {index + 1}: {tc.title || tc.name}
          </p>
          <p className="text-xs font-semibold mt-2" style={{ color: '#555' }}>{description}</p>
        </div>
        <span
          className="inline-flex items-center gap-2 rounded-full text-xs font-bold"
          style={{ padding: '8px 14px', background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
        >
          {tc.category === 'positive' && <CheckCircle2 size={12} />}
          {tc.category === 'negative' && <XCircle size={12} />}
          {tc.category === 'edge' && <AlertTriangle size={12} />}
          {tc.category === 'boundary' && <Gauge size={12} />}
          {meta.label.toUpperCase()}
        </span>
      </div>

      <div style={{ padding: '22px' }} className="space-y-5">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {[
            ['ID', tc.id],
            ['Type', tc.category.toUpperCase()],
            ['Function', tc.name],
            ['Description', description],
            ['Why', why],
            ['Input', formatInline(tc.input)],
            ['Expected Output', formatInline(tc.expected_output)],
          ].map(([label, value]) => (
            <div key={`${tc.id}-${label}`} className={label === 'Description' || label === 'Why' || label === 'Input' || label === 'Expected Output' ? 'xl:col-span-2' : ''}>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: '#7353F6' }}>{label}</p>
              <div className="rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed overflow-x-auto" style={{ background: '#FFFFFF', border: '1px solid rgba(115,83,246,0.12)', color: '#2C2C2C' }}>
                <span className={label === 'Function' || label === 'Input' || label === 'Expected Output' ? 'font-mono text-[13px]' : ''}>{value}</span>
              </div>
            </div>
          ))}
        </div>

        {(tc.preconditions?.length || tc.steps?.length || tc.expected_result) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {tc.preconditions && tc.preconditions.length > 0 && (
              <div className="rounded-2xl p-4" style={{ background: '#FFFFFF', border: '1px solid rgba(115,83,246,0.12)' }}>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: '#7353F6' }}>Preconditions</p>
                <div className="space-y-2">
                  {tc.preconditions.map((item, itemIndex) => <div key={itemIndex} className="text-sm font-medium" style={{ color: '#444' }}>• {item}</div>)}
                </div>
              </div>
            )}
            {tc.steps && tc.steps.length > 0 && (
              <div className="rounded-2xl p-4" style={{ background: '#FFFFFF', border: '1px solid rgba(115,83,246,0.12)' }}>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: '#7353F6' }}>Steps</p>
                <div className="space-y-2">
                  {tc.steps.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-start gap-3 text-sm font-medium" style={{ color: '#444' }}>
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0" style={{ background: '#F2EEFF', color: '#7353F6' }}>
                        {itemIndex + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tc.expected_result && (
              <div className="rounded-2xl p-4" style={{ background: '#F7FCFF', border: '1px solid rgba(0,192,255,0.18)' }}>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: '#0088BF' }}>Expected Result</p>
                <p className="text-sm font-medium leading-relaxed" style={{ color: '#334155' }}>{tc.expected_result}</p>
              </div>
            )}
          </div>
        )}

        <div className="rounded-2xl p-4" style={{ background: '#2C2C2C', border: '1px solid rgba(115,83,246,0.18)' }}>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: '#FFFFFF' }}>Assertions</p>
          <div className="space-y-2">
            {(tc.assertions.length > 0 ? tc.assertions : ['No explicit assertions were returned for this test case.']).map((assertion, assertionIndex) => (
              <div key={assertionIndex} className="flex items-start gap-3 text-sm font-medium" style={{ color: '#F8FAFC' }}>
                <span style={{ color: '#00C0FF' }}>✓</span>
                <span>{assertion}</span>
              </div>
            ))}
          </div>
        </div>

        {(tc.input != null || tc.expected_output != null) && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {tc.input != null && (
              <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(115,83,246,0.14)' }}>
                <div style={{ padding: '12px 16px', background: '#F4F1FF', borderBottom: '1px solid rgba(115,83,246,0.1)' }}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: '#7353F6' }}>Input Payload</p>
                </div>
                <pre className="text-xs font-mono leading-relaxed overflow-x-auto" style={{ padding: '16px', background: '#FFFFFF', color: '#2C2C2C' }}>
                  {formatPretty(tc.input)}
                </pre>
              </div>
            )}
            {tc.expected_output != null && (
              <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(0,192,255,0.18)' }}>
                <div style={{ padding: '12px 16px', background: '#EEF9FF', borderBottom: '1px solid rgba(0,192,255,0.12)' }}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: '#0088BF' }}>Expected Payload</p>
                </div>
                <pre className="text-xs font-mono leading-relaxed overflow-x-auto" style={{ padding: '16px', background: '#FFFFFF', color: '#2C2C2C' }}>
                  {formatPretty(tc.expected_output)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function SkeletonOutput() {
  return (
    <div style={{ padding: '28px' }} className="space-y-5">
      <div className="flex gap-4 mb-8">
        {[...Array(5)].map((_, index) => <Skeleton key={index} className="h-20 w-28 rounded-2xl" />)}
      </div>
      {[...Array(4)].map((_, index) => <Skeleton key={index} className="h-56 rounded-[24px]" />)}
    </div>
  )
}

function hasFeature(code: string, suggestion: string): boolean {
  const source = code.toLowerCase()
  const hint = suggestion.toLowerCase()

  if (hint.includes('type annotation')) return /:\s*\w+|->\s*\w+/.test(source)
  if (hint.includes('docstring')) return /"""|'''/.test(source)
  if (hint.includes('input validation')) return /raise\s+\w+|throw\s+new\s+\w+|objects\.requirenonnull/.test(source)
  if (hint.includes('error handling')) return /try:|except\s|catch\s*\(/.test(source)
  if (hint.includes('logging')) return /logging|logger\.|console\.log/.test(source)
  return false
}

function EnhancedInsightsPanel({ result, onApplyFix, userCode }: { result: GenerateResponse; onApplyFix?: (c: string) => void; userCode?: string }) {
  const [copied, setCopied] = useState(false)
  const originalCode = userCode || ''
  const displayCode = result.enhanced_code || originalCode
  const improvements = result.improvements && result.improvements.length > 0
    ? result.improvements
    : [
        'Add type annotations to function parameters and return values.',
        'Add a docstring that explains behavior and expected inputs.',
        'Add input validation for empty, null, and incorrect types.',
        'Add error handling with descriptive exception messages.',
        'Consider structured logging for important execution paths.',
      ]

  const suggestionStatus = improvements.map((text) => ({
    text,
    originalHas: hasFeature(originalCode, text),
    enhancedHas: hasFeature(displayCode, text),
  }))

  const handleCopy = () => {
    if (!displayCode) return
    navigator.clipboard.writeText(displayCode)
    setCopied(true)
    toast.success('Enhanced code copied')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] overflow-hidden" style={{ border: '1px solid rgba(115,83,246,0.14)', boxShadow: '0 14px 30px rgba(44,44,44,0.05)' }}>
        <div className="flex items-center gap-3 px-5 py-4" style={{ background: 'linear-gradient(135deg, rgba(115,83,246,0.1) 0%, rgba(0,192,255,0.08) 100%)', borderBottom: '1px solid rgba(115,83,246,0.1)' }}>
          <Lightbulb size={16} style={{ color: '#7353F6' }} />
          <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '18px', color: '#2C2C2C', letterSpacing: '0.08em' }}>Code Improvement Suggestions</p>
        </div>
        <div className="divide-y" style={{ background: '#FFFFFF', borderColor: 'rgba(115,83,246,0.08)' }}>
          {suggestionStatus.map((item, index) => (
            <div key={index} className="px-5 py-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold mt-0.5" style={{ background: '#F2EEFF', color: '#7353F6' }}>
                  {index + 1}
                </span>
                <p className="text-sm font-medium leading-relaxed" style={{ color: '#444' }}>{item.text}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-2xl p-3" style={{ background: item.originalHas ? '#F0FDF4' : '#FEF2F2', border: `1px solid ${item.originalHas ? 'rgba(22,163,74,0.18)' : 'rgba(220,38,38,0.18)'}` }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: item.originalHas ? '#16a34a' : '#dc2626' }}>Your Code</p>
                  <p className="text-sm font-medium" style={{ color: item.originalHas ? '#166534' : '#991b1b' }}>
                    {item.originalHas ? 'Already present in the original code.' : 'Still missing in the original code.'}
                  </p>
                </div>
                <div className="rounded-2xl p-3" style={{ background: item.enhancedHas ? '#F0FDF4' : '#FFFBEB', border: `1px solid ${item.enhancedHas ? 'rgba(22,163,74,0.18)' : 'rgba(217,119,6,0.18)'}` }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: item.enhancedHas ? '#16a34a' : '#d97706' }}>Enhanced Code</p>
                  <p className="text-sm font-medium" style={{ color: item.enhancedHas ? '#166534' : '#92400e' }}>
                    {item.enhancedHas ? 'Included in the enhanced version.' : 'Not clearly detectable yet.'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '20px', color: '#2C2C2C', letterSpacing: '0.08em' }}>
            {result.enhanced_code ? 'Original vs Enhanced Code' : 'Your Code'}
          </p>
          <div className="flex gap-2">
            {displayCode && (
              <button onClick={handleCopy} className="agentica-outline-btn flex items-center gap-1.5 rounded-xl text-xs font-bold px-3 py-2">
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
            {onApplyFix && result.enhanced_code && (
              <button
                onClick={() => {
                  onApplyFix(result.enhanced_code!)
                  toast.success('Enhanced code applied to editor')
                }}
                className="btn-gradient flex items-center gap-1.5 rounded-xl text-xs font-bold px-3 py-2"
              >
                <Wrench size={12} />
                Apply to Editor
              </button>
            )}
          </div>
        </div>

        {result.enhanced_code ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="rounded-[24px] overflow-hidden" style={{ border: '1px solid rgba(115,83,246,0.12)' }}>
              <div style={{ padding: '12px 16px', background: '#FFFFFF', borderBottom: '1px solid rgba(115,83,246,0.08)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#7353F6' }}>Your Code</p>
              </div>
              <CodeEditor value={originalCode} onChange={() => {}} language={result.language} height="360px" readOnly />
            </div>
            <div className="rounded-[24px] overflow-hidden" style={{ border: '1px solid rgba(0,192,255,0.18)' }}>
              <div style={{ padding: '12px 16px', background: '#FFFFFF', borderBottom: '1px solid rgba(0,192,255,0.12)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#0088BF' }}>Enhanced Code</p>
              </div>
              <CodeEditor value={result.enhanced_code} onChange={() => {}} language={result.language} height="360px" readOnly />
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] overflow-hidden" style={{ border: '1px solid rgba(115,83,246,0.12)' }}>
            <CodeEditor value={originalCode} onChange={() => {}} language={result.language} height="360px" readOnly />
          </div>
        )}
      </div>
    </div>
  )
}

export default function OutputPanel({ result, loading, onApplyFix, userCode, showEnhanced = true }: Props) {
  const [view, setView] = useState<'cases' | 'code' | 'enhanced'>('cases')
  const [copied, setCopied] = useState(false)
  const [showDownloadModal, setShowDownloadModal] = useState(false)

  if (loading) return <SkeletonOutput />

  if (!result) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center h-full" style={{ padding: '48px', background: '#FFFFFF' }}>
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
          <div
            className="flex items-center justify-center mx-auto mb-8 rounded-[28px]"
            style={{ width: '88px', height: '88px', background: 'linear-gradient(135deg, rgba(115,83,246,0.12) 0%, rgba(0,192,255,0.12) 100%)', border: '1px solid rgba(115,83,246,0.14)' }}
          >
            <FlaskConical size={38} style={{ color: '#7353F6' }} />
          </div>
          <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '30px', color: '#2C2C2C', letterSpacing: '0.08em' }}>No tests generated yet</h3>
          <p className="text-base font-medium max-w-sm leading-relaxed mx-auto mt-3" style={{ color: '#5F5F6B' }}>
            Configure your input on the left and click <strong style={{ color: '#7353F6' }}>Generate Test Cases</strong> to view a structured Agentica-style test suite here.
          </p>
        </motion.div>
      </div>
    )
  }

  const previewText = formatTestCasePreview(result)
  const hasEnhanced = showEnhanced && !!(result.enhanced_code || (result.improvements && result.improvements.length > 0))

  const handleCopyCode = () => {
    navigator.clipboard.writeText(result.executableTests)
    setCopied(true)
    toast.success('Executable tests copied')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#FFFFFF' }}>
      {result.validation && <ValidationBanner v={result.validation} onApplyFix={onApplyFix} />}

      <div style={{ padding: '24px 28px', borderBottom: '1px solid rgba(115,83,246,0.08)', background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFAFC 100%)' }} className="shrink-0">
        <div className="flex gap-4 flex-wrap">
          {SUMMARY_ITEMS.map((item, index) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-[20px] px-5 py-4 min-w-[88px]"
              style={{ background: item.bg, border: `1px solid ${item.border}` }}
            >
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '30px', color: item.color, lineHeight: 1 }}>
                {result.summary[item.key]}
              </div>
              <div className="text-xs font-bold mt-1" style={{ color: item.color }}>{item.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {result.coverage && (
        <div className="shrink-0" style={{ padding: '16px 28px', borderBottom: '1px solid rgba(115,83,246,0.08)', background: '#FFFFFF' }}>
          <div className="rounded-[24px] p-4 flex items-center gap-4" style={{ background: '#FCFBFF', border: '1px solid rgba(115,83,246,0.12)' }}>
            <CoverageRing score={result.coverage.score} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck size={14} style={{ color: '#7353F6' }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#7353F6' }}>Coverage Analysis</span>
              </div>
              {result.coverage.missing.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.coverage.missing.map((item, index) => (
                    <span key={index} className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: '#FFFBEB', color: '#b45309', border: '1px solid rgba(217,119,6,0.16)' }}>
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs font-semibold" style={{ color: '#16a34a' }}>All major coverage categories are present.</span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between shrink-0 flex-wrap gap-4" style={{ padding: '18px 28px', borderBottom: '1px solid rgba(115,83,246,0.08)' }}>
        <div className="agentica-tab-group flex-1 min-w-[280px]">
          <button
            onClick={() => setView('cases')}
            className={`agentica-tab-button ${view === 'cases' ? 'active' : ''}`}
          >
            Test Cases
          </button>
          <button
            onClick={() => setView('code')}
            className={`agentica-tab-button ${view === 'code' ? 'active' : ''}`}
          >
            Executable Code
          </button>
          {hasEnhanced && (
            <button
              onClick={() => setView('enhanced')}
              className={`agentica-tab-button ${view === 'enhanced' ? 'active' : ''}`}
            >
              Enhanced Code
            </button>
          )}
        </div>

        <div className="flex gap-3 flex-wrap w-full sm:w-auto">
          <button onClick={handleCopyCode} className="agentica-outline-btn flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold px-5 py-3 min-h-[52px] min-w-[132px]">
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={() => setShowDownloadModal(true)} className="btn-gradient flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold px-5 py-3 min-h-[52px] min-w-[148px]">
            <Download size={15} />
            Download
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">
          {view === 'cases' && (
            <motion.div key="cases" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '24px 28px' }} className="space-y-5">
              <div className="rounded-[24px] overflow-hidden" style={{ border: '1px solid rgba(115,83,246,0.14)', boxShadow: '0 14px 30px rgba(44,44,44,0.05)' }}>
                <div className="flex items-center justify-between gap-3 flex-wrap" style={{ padding: '16px 18px', background: 'linear-gradient(135deg, rgba(115,83,246,0.1) 0%, rgba(0,192,255,0.08) 100%)', borderBottom: '1px solid rgba(115,83,246,0.12)' }}>
                  <div>
                    <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '18px', color: '#2C2C2C', letterSpacing: '0.08em', lineHeight: 1 }}>Generated Test Cases</p>
                    <p className="text-xs font-medium mt-1" style={{ color: '#555' }}>Structured preview with language, framework, counts, and full test metadata.</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(previewText)
                      toast.success('Preview copied')
                    }}
                    className="agentica-outline-btn flex items-center gap-2 rounded-xl text-sm font-semibold px-4 py-2"
                  >
                    <Copy size={14} />
                    Copy Preview
                  </button>
                </div>
                <pre className="text-sm font-mono leading-relaxed overflow-auto" style={{ padding: '20px', background: '#2C2C2C', color: '#F8FAFC', maxHeight: '360px', whiteSpace: 'pre-wrap' }}>
                  {previewText}
                </pre>
              </div>

              {result.testCases.map((testCase, index) => (
                <TestCaseCard key={testCase.id || `${testCase.name}-${index}`} tc={testCase} index={index} />
              ))}
            </motion.div>
          )}

          {view === 'code' && (
            <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '24px 28px' }} className="h-full">
              <div className="rounded-[24px] overflow-hidden h-full" style={{ border: '1px solid rgba(115,83,246,0.14)' }}>
                <CodeEditor value={result.executableTests} onChange={() => {}} language={result.language} height="calc(100vh - 280px)" readOnly />
              </div>
            </motion.div>
          )}

          {view === 'enhanced' && hasEnhanced && (
            <motion.div key="enhanced" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '24px 28px' }} className="space-y-6">
              <EnhancedInsightsPanel result={result} onApplyFix={onApplyFix} userCode={userCode} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showDownloadModal && <DownloadModal result={result} onClose={() => setShowDownloadModal(false)} />}
      </AnimatePresence>
    </div>
  )
}
