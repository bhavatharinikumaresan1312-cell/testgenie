import { motion } from 'framer-motion'
import { Play, RotateCcw, Sparkles, CheckCircle2, XCircle, AlertTriangle, Gauge } from 'lucide-react'

function Spinner({ duration = 0.8 }: { duration?: number }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration, ease: 'linear' }}
      className="w-4 h-4 rounded-full shrink-0"
      style={{ border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#fff' }}
    />
  )
}

export type DemoStage = 'idle' | 'typing' | 'analyzing' | 'generating' | 'done'

export interface DemoTestCase {
  id: string
  name: string
  category: 'positive' | 'negative' | 'edge' | 'boundary'
  description: string
  why?: string
  input?: unknown
  expected_output?: unknown
  assertions: string[]
}

export const CATEGORY_META: Record<
  DemoTestCase['category'],
  { color: string; bg: string; border: string; label: string }
> = {
  positive: { color: '#16a34a', bg: 'rgba(22,163,74,0.1)', border: 'rgba(22,163,74,0.24)', label: 'Positive' },
  negative: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.24)', label: 'Negative' },
  edge: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.24)', label: 'Edge' },
  boundary: { color: '#38bdf8', bg: 'rgba(56,189,248,0.1)', border: 'rgba(56,189,248,0.24)', label: 'Boundary' },
}

function CategoryIcon({ category }: { category: DemoTestCase['category'] }) {
  if (category === 'positive') return <CheckCircle2 size={11} />
  if (category === 'negative') return <XCircle size={11} />
  if (category === 'edge') return <AlertTriangle size={11} />
  return <Gauge size={11} />
}

const STATUS_STEPS: { key: DemoStage; label: string }[] = [
  { key: 'typing', label: 'Reading input...' },
  { key: 'analyzing', label: 'Analyzing...' },
  { key: 'generating', label: 'Generating tests...' },
  { key: 'done', label: 'Done!' },
]

export function StatusBar({ stage }: { stage: DemoStage }) {
  const activeIndex = STATUS_STEPS.findIndex((step) => step.key === stage)
  const active = STATUS_STEPS[activeIndex]
  if (!active) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex items-center gap-2.5 px-5 py-2.5 shrink-0"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(115,83,246,0.08)' }}
    >
      {stage === 'done'
        ? <Sparkles size={13} style={{ color: '#7353F6' }} className="shrink-0" />
        : (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
            className="w-3.5 h-3.5 rounded-full shrink-0"
            style={{ border: '2px solid rgba(115,83,246,0.3)', borderTopColor: '#7353F6' }}
          />
        )}
      <span className="text-xs font-bold" style={{ color: '#C4B5FD' }}>{active.label}</span>
      <div className="ml-auto flex items-center gap-1.5">
        {STATUS_STEPS.map((_, index) => (
          <motion.div
            key={index}
            animate={{ scale: activeIndex >= index ? 1 : 0.7, opacity: activeIndex >= index ? 1 : 0.3 }}
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: activeIndex >= index ? '#7353F6' : 'rgba(255,255,255,0.2)' }}
          />
        ))}
      </div>
    </motion.div>
  )
}

export function StageButton({
  stage,
  idleLabel,
  doneLabel,
  doneCount,
  accentColor,
}: {
  stage: DemoStage
  idleLabel: string
  doneLabel?: string
  doneCount?: number
  accentColor: string
}) {
  const isDone = stage === 'done'
  const isIdle = stage === 'idle'
  const label: Record<DemoStage, string> = {
    idle: idleLabel,
    typing: 'Reading input...',
    analyzing: 'Analyzing...',
    generating: 'Generating tests...',
    done: doneLabel ?? (doneCount != null ? `${doneCount} tests generated!` : 'Done!'),
  }

  return (
    <div
      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold"
      style={{
        background: isDone ? 'linear-gradient(135deg,rgba(16,185,129,0.2),rgba(16,185,129,0.1))' : `linear-gradient(135deg,${accentColor}18,${accentColor}08)`,
        border: `1px solid ${isDone ? 'rgba(16,185,129,0.3)' : `${accentColor}35`}`,
        color: isDone ? '#34d399' : accentColor,
      }}
    >
      {isIdle || isDone ? <Sparkles size={14} /> : <Spinner duration={stage === 'typing' ? 1 : stage === 'analyzing' ? 0.8 : 0.65} />}
      <span>{label[stage]}</span>
    </div>
  )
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

export function TestCard({ tc }: { tc: DemoTestCase; index: number }) {
  const meta = CATEGORY_META[tc.category]

  return (
    <motion.div
      initial={{ opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="rounded-2xl overflow-hidden"
      style={{ background: '#12121A', border: '1px solid rgba(115,83,246,0.18)', boxShadow: '0 14px 30px rgba(0,0,0,0.22)' }}
    >
      <div
        className="flex items-start justify-between gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(135deg, rgba(115,83,246,0.18) 0%, rgba(0,192,255,0.12) 100%)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div>
          <p className="text-[13px] font-bold tracking-wide" style={{ color: '#FFFFFF' }}>TEST CASE: {tc.name}</p>
          <p className="text-[11px] mt-1" style={{ color: '#CBD5E1' }}>{tc.description}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0" style={{ background: meta.bg, border: `1px solid ${meta.border}`, color: meta.color }}>
          <CategoryIcon category={tc.category} />
          {meta.label.toUpperCase()}
        </span>
      </div>

      <div className="px-4 py-4 space-y-4">
        <div className="grid grid-cols-1 gap-3">
          {[
            ['ID', tc.id],
            ['Type', tc.category.toUpperCase()],
            ['Function', tc.name],
            ['Description', tc.description],
            ['Why', tc.why || 'Keeps the live demo aligned with the generated requirement.'],
            ['Input', formatInline(tc.input)],
            ['Expected Output', formatInline(tc.expected_output)],
          ].map(([label, value]) => (
            <div key={`${tc.id}-${label}`}>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-1.5" style={{ color: '#A78BFA' }}>{label}</p>
              <div className="rounded-xl px-3 py-2.5 text-[11px] leading-relaxed" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', color: '#E2E8F0' }}>
                <span className={label === 'Function' || label === 'Input' || label === 'Expected Output' ? 'font-mono' : ''}>{value}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl p-3" style={{ background: '#0D0D14', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: '#FFFFFF' }}>Assertions</p>
          <div className="space-y-1.5">
            {tc.assertions.map((assertion, index) => (
              <div key={index} className="flex items-start gap-2 text-[11px]" style={{ color: '#E2E8F0' }}>
                <span style={{ color: '#22D3EE' }}>✓</span>
                <span>{assertion}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function SummaryPills({ tests }: { tests: DemoTestCase[] }) {
  const total = tests.length
  const positive = tests.filter((test) => test.category === 'positive').length
  const negative = tests.filter((test) => test.category === 'negative').length
  const edge = tests.filter((test) => test.category === 'edge').length
  const boundary = tests.filter((test) => test.category === 'boundary').length

  const pills = [
    { label: `${total} Total`, color: '#C4B5FD', bg: 'rgba(115,83,246,0.14)' },
    { label: `${positive} Positive`, color: '#34D399', bg: 'rgba(16,185,129,0.14)' },
    { label: `${negative} Negative`, color: '#F87171', bg: 'rgba(239,68,68,0.14)' },
    { label: `${edge} Edge`, color: '#FBBF24', bg: 'rgba(251,191,36,0.14)' },
    { label: `${boundary} Boundary`, color: '#38BDF8', bg: 'rgba(56,189,248,0.14)' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1.5 flex-wrap">
      {pills.map((pill) => (
        <span key={pill.label} className="text-[10px] font-bold px-2 py-1 rounded-lg" style={{ color: pill.color, background: pill.bg }}>
          {pill.label}
        </span>
      ))}
    </motion.div>
  )
}

export function PanelChrome({ filename, badge, badgeColor }: { filename: string; badge: string; badgeColor: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0d0d14' }}>
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
        </div>
        <span className="text-[11px] font-mono text-slate-500 ml-1">{filename}</span>
      </div>
      <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold" style={{ background: `${badgeColor}18`, color: badgeColor, border: `1px solid ${badgeColor}30` }}>
        {badge}
      </span>
    </div>
  )
}

export function DemoControls({ stage, onRun, onReset }: { stage: DemoStage; onRun: () => void; onReset: () => void }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {stage !== 'idle' && (
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 rounded-xl text-sm font-bold transition-all"
          style={{ minHeight: '42px', padding: '0 16px', background: '#FFFFFF', border: '1.5px solid #EBEBEB', color: '#555' }}
        >
          <RotateCcw size={12} />
          Reset
        </button>
      )}
      {stage === 'idle' && (
        <button onClick={onRun} className="btn-gradient flex items-center gap-2 rounded-xl font-bold text-sm" style={{ minHeight: '44px', padding: '0 18px' }}>
          <Play size={14} />
          Run Demo
        </button>
      )}
      {stage === 'done' && (
        <motion.button initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={onRun} className="btn-gradient flex items-center gap-2 rounded-xl font-bold text-sm" style={{ minHeight: '44px', padding: '0 18px' }}>
          <RotateCcw size={14} />
          Replay Demo
        </motion.button>
      )}
    </div>
  )
}
