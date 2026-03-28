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
} from 'lucide-react'
import { toast } from 'sonner'
import { Skeleton } from '../ui/index'
import CodeEditor from '../CodeEditor'
import { downloadFile, getFileName } from '../../lib/utils'
import { formatTestCasePreview } from '../../lib/testFormatter'
import type { GenerateResponse, TestCase } from '../../types'

interface Props {
  result: GenerateResponse | null
  loading: boolean
  fileName?: string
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

function TestCaseCard({ tc, index }: { tc: TestCase; index: number }) {
  const meta = CATEGORY_META[tc.category] ?? CATEGORY_META.edge
  const description = tc.description || tc.title || tc.name
  const why = tc.why || tc.expected_result || 'Covers important behavior in the uploaded file.'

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

        {tc.assertions.length > 0 && (
          <div className="rounded-2xl p-4" style={{ background: '#2C2C2C', border: '1px solid rgba(115,83,246,0.18)' }}>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: '#FFFFFF' }}>Assertions</p>
            <div className="space-y-2">
              {tc.assertions.map((assertion, assertionIndex) => (
                <div key={assertionIndex} className="flex items-start gap-3 text-sm font-medium" style={{ color: '#F8FAFC' }}>
                  <span style={{ color: '#00C0FF' }}>✓</span>
                  <span>{assertion}</span>
                </div>
              ))}
            </div>
          </div>
        )}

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

export default function ProjectOutputPanel({ result, loading, fileName }: Props) {
  const [view, setView] = useState<'cases' | 'code'>('cases')
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (!result) return
    navigator.clipboard.writeText(result.executableTests)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!result) return
    const name = fileName
      ? fileName.replace(/\.[^.]+$/, '') + '_test' + (result.language === 'python' ? '.py' : result.language === 'java' ? '.java' : '.test.js')
      : getFileName(result.language)
    downloadFile(result.executableTests, name)
    toast.success(`Downloaded ${name}`)
  }

  if (loading) {
    return (
      <div className="p-6 space-y-4" style={{ background: '#FFFFFF' }}>
        <div className="flex gap-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-24 rounded-2xl" />)}
        </div>
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 rounded-[24px]" />)}
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center" style={{ background: '#FFFFFF' }}>
        <div
          className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
          style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
        >
          <FlaskConical size={28} style={{ color: '#A88BFF' }} />
        </div>
        <p className="mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '18px', color: '#231F20', letterSpacing: '0.06em' }}>
          No tests generated
        </p>
        <p className="text-sm font-medium max-w-xs leading-relaxed" style={{ color: '#888' }}>
          Select a file from the explorer and click <strong style={{ color: '#7353F6' }}>Generate Tests</strong>
        </p>
      </div>
    )
  }

  const previewText = formatTestCasePreview(result)

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#FFFFFF' }}>
      <div className="px-5 py-4 shrink-0" style={{ borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}>
        {fileName && (
          <p className="text-xs font-mono font-medium mb-3 truncate" style={{ color: '#888' }}>
            Tests for: <span style={{ color: '#7353F6' }}>{fileName}</span>
          </p>
        )}
        <div className="flex gap-2 flex-wrap">
          {SUMMARY_ITEMS.map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl min-w-[72px]"
              style={{ background: item.bg, border: `1px solid ${item.border}` }}
            >
              <span className="text-2xl font-bold leading-none" style={{ color: item.color, fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.04em' }}>
                {result.summary[item.key]}
              </span>
              <span className="text-[10px] font-bold" style={{ color: item.color, opacity: 0.8 }}>{item.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex items-start justify-between px-5 py-4 shrink-0 flex-wrap gap-4" style={{ borderBottom: '1px solid #EBEBEB' }}>
        <div className="agentica-tab-group flex-1 min-w-[240px]">
          {(['cases', 'code'] as const).map((value) => (
            <button
              key={value}
              onClick={() => setView(value)}
              className={`agentica-tab-button ${view === value ? 'active' : ''}`}
            >
              {value === 'cases' ? 'Test Cases' : 'Executable Code'}
            </button>
          ))}
        </div>

        <div className="flex gap-3 flex-wrap w-full sm:w-auto">
          <button
            onClick={handleCopy}
            className="agentica-outline-btn flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all min-h-[52px] min-w-[136px]"
            style={{ color: copied ? '#16a34a' : undefined }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
          <button onClick={handleDownload} className="btn-gradient flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold min-h-[52px] min-w-[148px]">
            <Download size={15} />
            Download
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">
          {view === 'cases' ? (
            <motion.div key="cases" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-4 space-y-4">
              <div className="rounded-[24px] overflow-hidden" style={{ border: '1px solid rgba(115,83,246,0.14)', boxShadow: '0 14px 30px rgba(44,44,44,0.05)' }}>
                <div className="flex items-center justify-between gap-3 flex-wrap" style={{ padding: '16px 18px', background: 'linear-gradient(135deg, rgba(115,83,246,0.1) 0%, rgba(0,192,255,0.08) 100%)', borderBottom: '1px solid rgba(115,83,246,0.12)' }}>
                  <div>
                    <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '18px', color: '#2C2C2C', letterSpacing: '0.08em', lineHeight: 1 }}>Generated Test Cases</p>
                    <p className="text-xs font-medium mt-1" style={{ color: '#555' }}>Detailed preview for the uploaded file.</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(previewText)
                      toast.success('Preview copied')
                    }}
                    className="agentica-outline-btn flex items-center gap-2 rounded-xl text-sm font-semibold px-4 py-2.5"
                  >
                    <Copy size={14} />
                    Copy Preview
                  </button>
                </div>
                <pre className="text-sm font-mono leading-relaxed overflow-auto" style={{ padding: '20px', background: '#2C2C2C', color: '#F8FAFC', maxHeight: '320px', whiteSpace: 'pre-wrap' }}>
                  {previewText}
                </pre>
              </div>

              {result.testCases.map((testCase, index) => (
                <TestCaseCard key={testCase.id || `${testCase.name}-${index}`} tc={testCase} index={index} />
              ))}
            </motion.div>
          ) : (
            <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-4 h-full">
              <CodeEditor value={result.executableTests} onChange={() => {}} language={result.language} height="calc(100vh - 320px)" readOnly />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
