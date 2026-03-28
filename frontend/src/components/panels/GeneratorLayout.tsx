import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, AlertCircle, RefreshCw, ChevronDown, Play, Zap, ScanSearch } from 'lucide-react'
import { toast } from 'sonner'
import { Kbd } from '../ui/index'
import OutputPanel from './OutputPanel'
import ExecutionPanel from './ExecutionPanel'
import { useGenerator } from '../../hooks/useGenerator'
import { useAppStore } from '../../store/appStore'
import { detectLanguage as detectLanguageApi } from '../../services/api'
import type { InputType, Language, ApiDetails, GenerateResponse } from '../../types'

export const LANGUAGES: { id: Language; label: string; framework: string; group: string }[] = [
  { id: 'auto',       label: 'Auto Detect',  framework: 'auto',             group: 'Smart' },
  { id: 'python',     label: 'Python',       framework: 'pytest',           group: 'Popular' },
  { id: 'javascript', label: 'JavaScript',   framework: 'Jest',             group: 'Popular' },
  { id: 'typescript', label: 'TypeScript',   framework: 'Jest (TS)',        group: 'Popular' },
  { id: 'java',       label: 'Java',         framework: 'JUnit 5',          group: 'Popular' },
  { id: 'node',       label: 'Node.js',      framework: 'Jest / Supertest', group: 'Popular' },
  { id: 'html',       label: 'HTML',         framework: 'DOM Testing',      group: 'Web' },
  { id: 'css',        label: 'CSS',          framework: 'Style Validation', group: 'Web' },
  { id: 'json',       label: 'JSON',         framework: 'Schema Validation',group: 'Web' },
  { id: 'cpp',        label: 'C++',          framework: 'Google Test',      group: 'Systems' },
  { id: 'csharp',     label: 'C#',           framework: 'NUnit',            group: 'Systems' },
  { id: 'go',         label: 'Go',           framework: 'testing',          group: 'Systems' },
  { id: 'ruby',       label: 'Ruby',         framework: 'RSpec',            group: 'Scripting' },
  { id: 'php',        label: 'PHP',          framework: 'PHPUnit',          group: 'Scripting' },
]

const LANG_META: Record<string, { label: string; framework: string }> = Object.fromEntries(
  LANGUAGES.map(l => [l.id, { label: l.label, framework: l.framework }])
)

interface DetectionState {
  language: string
  framework: string
  confidence: number
  scanning: boolean
}

interface Props {
  inputType: InputType
  title: string
  subtitle: string
  icon: React.ReactNode
  accentColor: string
  accentBg: string
  children: (props: {
    language: Language
    applyFix: string | null
    onFixApplied: () => void
    onGenerate: (content: string, apiDetails?: ApiDetails) => void
    loading: boolean
    onContentChange: (content: string) => void
  }) => React.ReactNode
  preloadResult?: GenerateResponse | null
  rerunInput?: { content: string; language: string } | null
  onRerunConsumed?: () => void
}

const ENHANCED_CODE_INPUT_TYPES: InputType[] = ['code']

export default function GeneratorLayout({
  inputType, title, subtitle, icon, accentColor, accentBg,
  children, preloadResult, rerunInput, onRerunConsumed,
}: Props) {
  const { loading, result, error, generate, reset } = useGenerator()
  const { lastInputs, setLastInput } = useAppStore()
  const [language, setLanguage]   = useState<Language>('auto')
  const [leftWidth, setLeftWidth] = useState(50)
  const [applyFix, setApplyFix]   = useState<string | null>(null)
  const [lastContent, setLastContent] = useState('')
  const [currentContent, setCurrentContent] = useState('')  // live editor content
  const [lastApiDetails, setLastApiDetails] = useState<ApiDetails | undefined>()
  const [showExecution, setShowExecution] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true)
  const [detection, setDetection] = useState<DetectionState>({ language: '', framework: '', confidence: 0, scanning: false })
  const dragging = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const errorShown = useRef<string | null>(null)
  const detectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => { if (preloadResult) reset() }, [preloadResult])

  useEffect(() => {
    if (!rerunInput) return
    setApplyFix(rerunInput.content)
    if (rerunInput.language as Language) setLanguage(rerunInput.language as Language)
    onRerunConsumed?.()
  }, [rerunInput])

  useEffect(() => {
    if (error && error !== errorShown.current) {
      errorShown.current = error
      toast.error('Generation failed', { description: error })
    }
  }, [error])

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024)
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Debounced auto-detect when language === 'auto'
  const handleContentChange = useCallback((content: string) => {
    setCurrentContent(content)  // always track live content
    if (language !== 'auto' || !content.trim() || content.trim().length < 20) return
    if (detectTimer.current) clearTimeout(detectTimer.current)
    setDetection(d => ({ ...d, scanning: true }))
    detectTimer.current = setTimeout(async () => {
      try {
        const res = await detectLanguageApi(content)
        setDetection({ language: res.language, framework: res.framework, confidence: res.confidence, scanning: false })
      } catch {
        setDetection(d => ({ ...d, scanning: false }))
      }
    }, 600)
  }, [language])

  const handleGenerate = (content: string, apiDetails?: ApiDetails) => {
    errorShown.current = null
    setLastContent(content)
    setCurrentContent(content)
    setLastApiDetails(apiDetails)
    setLastInput(inputType, content)
    generate({ type: inputType, content, language, apiDetails })
  }

  const handleRetry = () => {
    if (!lastContent) return
    toast.info('Retrying...')
    generate({ type: inputType, content: lastContent, language, apiDetails: lastApiDetails })
  }

  const onMouseDown = useCallback(() => {
    dragging.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    const onMove = (e: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      setLeftWidth(Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 28), 72))
    }
    const onUp = () => {
      dragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  // Resolved language for display (from result, detection, or selection)
  const activeResult = preloadResult ?? result
  const resolvedLang = activeResult?.detected_language || activeResult?.language || detection.language
  const resolvedFramework = activeResult?.framework || detection.framework
  const showDetectionBadge = language === 'auto' && (detection.scanning || !!detection.language || !!activeResult?.detected_language)
  const allowEnhanced = ENHANCED_CODE_INPUT_TYPES.includes(inputType)

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#F4F4F6' }}>

      {/* ── Header ── */}
      <header
        className="flex items-center justify-between shrink-0 flex-wrap gap-3"
        style={{ minHeight: '72px', padding: '14px 16px', background: '#FFFFFF', borderBottom: '1px solid #EBEBEB', boxShadow: '0 1px 12px rgba(0,0,0,0.06)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: accentBg, border: `1px solid ${accentColor}30` }}
          >
            <span style={{ color: accentColor }}>{icon}</span>
          </div>
          <div>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(20px, 4vw, 22px)', color: '#231F20', letterSpacing: '0.06em', lineHeight: 1 }}>
              {title}
            </h1>
            <p className="text-xs font-medium mt-0.5 hidden sm:block" style={{ color: '#999' }}>{subtitle}</p>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap w-full lg:w-auto">

          {/* Detection badge — shown when auto mode is active */}
          <AnimatePresence>
            {showDetectionBadge && (
              <motion.div
                initial={{ opacity: 0, x: 12, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 12, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 rounded-2xl px-4 py-2 min-h-[48px]"
                style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.25)' }}
              >
                {detection.scanning ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    >
                      <ScanSearch size={13} style={{ color: '#7353F6' }} />
                    </motion.div>
                    <span className="text-xs font-semibold" style={{ color: '#7353F6' }}>Analyzing...</span>
                  </>
                ) : resolvedLang ? (
                  <>
                    <Zap size={12} style={{ color: '#7353F6' }} />
                    <span className="text-xs font-bold" style={{ color: '#7353F6' }}>
                      Detected: {LANG_META[resolvedLang]?.label ?? resolvedLang}
                    </span>
                    <span className="text-xs font-medium" style={{ color: '#A88BFF' }}>
                      • {resolvedFramework || LANG_META[resolvedLang]?.framework}
                    </span>
                  </>
                ) : null}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Language dropdown */}
          <div className="flex items-center gap-2 flex-1 sm:flex-none min-w-[180px]">
            <span className="text-xs font-bold uppercase tracking-widest hidden sm:block" style={{ color: '#ABABAB' }}>Language</span>
            <div className="relative">
              <select
                value={language}
                onChange={e => {
                  setLanguage(e.target.value as Language)
                  setDetection({ language: '', framework: '', confidence: 0, scanning: false })
                }}
                className="appearance-none rounded-2xl text-sm font-semibold focus:outline-none cursor-pointer"
                style={{ height: '52px', padding: '0 40px 0 16px', background: '#F4F4F6', border: '1.5px solid #EBEBEB', color: '#231F20', minWidth: '180px', width: '100%' }}
              >
                {LANGUAGES.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.id === 'auto' ? '⚡ Auto Detect' : `${l.label} (${l.framework})`}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#ABABAB' }} />
            </div>
          </div>

          {/* Run Tests button */}
          <button
            onClick={() => setShowExecution(s => !s)}
            disabled={!result && !preloadResult}
            className="flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              minHeight: '52px', padding: '0 20px', minWidth: '132px',
              background: showExecution ? 'linear-gradient(135deg,#7353F6,#00C0FF)' : '#F4F4F6',
              color: showExecution ? '#fff' : '#555',
              border: showExecution ? 'none' : '1.5px solid #EBEBEB',
            }}
          >
            <Play size={14} />
            Run Tests
          </button>
        </div>
      </header>

      {/* ── Error banner ── */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0 overflow-hidden"
          >
            <div
              className="flex items-center justify-between px-8 py-3 text-sm"
              style={{ background: '#FEF2F2', borderBottom: '1px solid rgba(220,38,38,0.2)' }}
            >
              <div className="flex items-center gap-2 font-medium" style={{ color: '#dc2626' }}>
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRetry}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
                  style={{ background: '#FFFFFF', border: '1px solid rgba(220,38,38,0.3)', color: '#dc2626' }}
                >
                  <RefreshCw size={12} /> Retry
                </button>
                <button onClick={reset} className="text-xs px-2 font-medium" style={{ color: 'rgba(220,38,38,0.6)' }}>
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Split panels ── */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden relative flex-col lg:flex-row">

        {/* Input */}
        <div
          className="flex flex-col overflow-hidden min-w-0 shrink-0"
          style={{ width: isDesktop ? `${leftWidth}%` : '100%', borderRight: isDesktop ? '1px solid #EBEBEB' : 'none', borderBottom: isDesktop ? 'none' : '1px solid #EBEBEB', background: '#FFFFFF' }}
        >
          <div className="flex-1 overflow-y-auto min-h-0">
            {children({
              language,
              applyFix,
              onFixApplied: () => setApplyFix(null),
              onGenerate: handleGenerate,
              loading,
              onContentChange: handleContentChange,
            })}
          </div>

          {/* Generate button */}
          <div style={{ padding: '16px', borderTop: '1px solid #EBEBEB' }} className="shrink-0">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('generator:submit'))}
              disabled={loading}
            className="btn-gradient w-full flex items-center justify-center gap-3 rounded-[22px] font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
            style={{ minHeight: '60px', padding: '0 22px' }}
          >
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  {language === 'auto' && detection.scanning ? 'Detecting language...' : 'Generating...'}
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate Test Cases
                  <span className="ml-auto opacity-60 text-sm font-normal"><Kbd>⌘↵</Kbd></span>
                </>
              )}
            </button>
          </div>
        </div>

        <div onMouseDown={onMouseDown} className="panel-divider hidden lg:block" title="Drag to resize" />

        {/* Output */}
        <div className="flex flex-col overflow-hidden flex-1 min-w-0" style={{ background: '#FFFFFF' }}>
          <OutputPanel
            result={activeResult}
            loading={loading}
            onApplyFix={setApplyFix}
            userCode={currentContent || lastContent}
            showEnhanced={allowEnhanced}
          />
        </div>

        {/* Execution panel — full-screen overlay */}
        <AnimatePresence>
          {showExecution && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-stretch"
              style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
              onClick={() => setShowExecution(false)}
            >
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="ml-auto h-full overflow-hidden"
                style={{ width: 'min(520px, 100vw)', background: '#FFFFFF', boxShadow: '-8px 0 48px rgba(0,0,0,0.15)' }}
                onClick={e => e.stopPropagation()}
              >
                <ExecutionPanel
                  result={activeResult}
                  code={currentContent || lastContent}
                  onClose={() => setShowExecution(false)}
                  showEnhanced={allowEnhanced}
                  onApplyEnhanced={(enhanced) => {
                    setApplyFix(enhanced)
                    setShowExecution(false)
                    toast.success('Enhanced code applied to editor')
                  }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
