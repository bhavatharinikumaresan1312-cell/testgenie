import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useTyping, useDemoTimers, Cursor } from './TypingText'
import type { DemoStage, DemoTestCase } from './DemoCard'
import { DemoControls, PanelChrome, StatusBar, StageButton, SummaryPills, TestCard } from './DemoCard'

const CODE = `def add(a: int, b: int) -> int:
    """Return the sum of two integers."""
    if not isinstance(a, (int, float)):
        raise TypeError("a must be numeric")
    if not isinstance(b, (int, float)):
        raise TypeError("b must be numeric")
    return a + b`

const EXECUTABLE = `import pytest

def test_add_positive_integers():
    assert add(2, 3) == 5

def test_add_negative_numbers():
    assert add(-4, -6) == -10

def test_add_zero_values():
    assert add(0, 0) == 0

def test_add_large_numbers():
    assert add(999999, 1) == 1000000

def test_add_invalid_type_raises():
    with pytest.raises(TypeError):
        add("two", 3)

def test_add_float_inputs():
    assert add(1.5, 2.5) == 4.0`

const TESTS: DemoTestCase[] = [
  {
    id: 'tc_001', name: 'test_add_positive_integers', category: 'positive',
    description: 'Verify add() returns correct sum for two positive integers.',
    assertions: ['Returns 5 for add(2, 3)', 'Return type is int', 'No exception raised'],
  },
  {
    id: 'tc_002', name: 'test_add_negative_numbers', category: 'positive',
    description: 'Verify add() handles two negative numbers correctly.',
    assertions: ['Returns -10 for add(-4, -6)', 'Negative arithmetic is correct'],
  },
  {
    id: 'tc_003', name: 'test_add_invalid_type_raises', category: 'negative',
    description: 'Verify TypeError is raised when a non-numeric argument is passed.',
    assertions: ['TypeError is raised', 'Error message is descriptive'],
  },
  {
    id: 'tc_004', name: 'test_add_none_raises', category: 'negative',
    description: 'Verify TypeError is raised when None is passed as an argument.',
    assertions: ['TypeError raised for None input', 'Both arguments validated'],
  },
  {
    id: 'tc_005', name: 'test_add_zero_values', category: 'edge',
    description: 'Verify add(0, 0) returns 0 — identity element for addition.',
    assertions: ['Returns 0 for add(0, 0)', 'Zero edge case handled'],
  },
  {
    id: 'tc_006', name: 'test_add_large_numbers', category: 'boundary',
    description: 'Verify add() handles large integer values without overflow.',
    assertions: ['Returns 1000000 for add(999999, 1)', 'No integer overflow'],
  },
]

export default function CodeDemo() {
  const [stage, setStage]         = useState<DemoStage>('idle')
  const [visible, setVisible]     = useState<DemoTestCase[]>([])
  const [outputTab, setOutputTab] = useState<'cases' | 'code'>('cases')
  const { schedule, clearAll }    = useDemoTimers()
  const { typed, running, start, reset: resetTyping } = useTyping(CODE, 14)

  const run = () => {
    clearAll()
    setVisible([])
    setOutputTab('cases')
    setStage('typing')

    start(() => {
      setStage('analyzing')
      schedule(() => {
        setStage('generating')
        TESTS.forEach((tc, i) => {
          schedule(() => {
            setVisible(prev => [...prev, tc])
            if (i === TESTS.length - 1) setStage('done')
          }, i * 380)
        })
      }, 900)
    })
  }

  const reset = () => {
    clearAll()
    resetTyping()
    setStage('idle')
    setVisible([])
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Input</p>
          <p className="text-sm text-slate-300 font-mono mt-0.5">Python function → test suite</p>
        </div>
        <DemoControls stage={stage} onRun={run} onReset={reset} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* LEFT — code input */}
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', minHeight: 420 }}>
          <PanelChrome filename="add_function.py" badge="Python" badgeColor="#fbbf24" />

          <div className="flex-1 p-5 overflow-auto" style={{ background: '#0d1117' }}>
            <pre className="text-sm font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
              {typed || (stage === 'idle' ? <span className="text-slate-600">{'// Click Run Demo to start...'}</span> : '')}
              {running && <Cursor />}
            </pre>
          </div>

          <div className="px-4 py-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <StageButton stage={stage} idleLabel="Generate Test Cases" doneCount={TESTS.length} accentColor="#818cf8" />
          </div>
        </div>

        {/* RIGHT — output */}
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)', minHeight: 420 }}>
          <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: '#0d0d14' }}>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Test Output</span>
            <AnimatePresence>{stage === 'done' && <SummaryPills tests={visible} />}</AnimatePresence>
          </div>

          <AnimatePresence><StatusBar stage={stage} /></AnimatePresence>

          {stage === 'done' && (
            <div className="flex gap-1 p-1 mx-4 mt-3 rounded-xl shrink-0" style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.07)' }}>
              {(['cases', 'code'] as const).map(v => (
                <button key={v} onClick={() => setOutputTab(v)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                  style={{
                    color: outputTab === v ? '#fff' : 'rgba(148,163,184,0.5)',
                    background: outputTab === v ? 'rgba(99,102,241,0.2)' : 'transparent',
                    border: outputTab === v ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                  }}>
                  {v === 'cases' ? '📋 Test Cases' : '💻 Code'}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              {outputTab === 'cases' ? (
                <motion.div key="cases" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  {stage === 'idle' && (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                        style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                        <Sparkles size={20} className="text-indigo-400/40" />
                      </div>
                      <p className="text-xs text-slate-600">Test cases will appear here</p>
                    </div>
                  )}
                  {stage !== 'idle' && visible.length === 0 && (
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4 }}
                      className="flex items-center justify-center py-16 text-xs text-slate-600">
                      Waiting for analysis...
                    </motion.div>
                  )}
                  {visible.map((tc, i) => <TestCard key={tc.id} tc={tc} index={i} />)}
                </motion.div>
              ) : (
                <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="rounded-xl overflow-hidden" style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center gap-2 px-4 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-red-500/50" />
                        <div className="w-2 h-2 rounded-full bg-amber-500/50" />
                        <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-600 ml-1">test_add_function.py</span>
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
