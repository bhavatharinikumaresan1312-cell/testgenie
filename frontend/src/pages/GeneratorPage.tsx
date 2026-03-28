import { useState, useRef, useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import Topbar from '../components/sidebar/Topbar'
import InputPanel from '../components/panels/InputPanel'
import OutputPanel from '../components/panels/OutputPanel'
import { useGenerator } from '../hooks/useGenerator'
import { useAppStore } from '../store/appStore'
import type { InputType, Language, ApiDetails, GenerateRequest, GenerateResponse } from '../types'

// Map URL param → InputType
function resolveTab(param: string | null): InputType {
  if (param === 'api')  return 'api'
  if (param === 'user') return 'user_story'
  return 'code'
}

interface Props {
  preloadResult?: GenerateResponse | null
  rerunInput?: { type: string; content: string; language: string } | null
  onRerunConsumed?: () => void
}

export default function GeneratorPage({ preloadResult, rerunInput, onRerunConsumed }: Props) {
  const { loading, result, error, generate, reset } = useGenerator()
  const { settings } = useAppStore()
  const [searchParams] = useSearchParams()
  const initialTab = resolveTab(searchParams.get('type'))
  const [language, setLanguage] = useState<Language>(settings.defaultLanguage)
  const [leftWidth, setLeftWidth] = useState(50)
  const [lastReq, setLastReq] = useState<GenerateRequest | null>(null)
  const [applyFix, setApplyFix] = useState<string | null>(null)
  const dragging = useRef<boolean>(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const errorShown = useRef<string | null>(null)

  useEffect(() => { if (preloadResult) reset() }, [preloadResult])

  // Apply re-run input from history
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

  const handleGenerate = (type: InputType, content: string, lang: Language, apiDetails?: ApiDetails) => {
    errorShown.current = null
    const req: GenerateRequest = { type, content, language: lang, apiDetails }
    setLastReq(req)
    generate(req)
  }

  const handleRetry = () => {
    if (!lastReq) return
    toast.info('Retrying...')
    generate(lastReq)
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

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#F4F4F6' }}>
      <Topbar title="Generate Tests" subtitle="AI-powered test case generation from code, APIs, and user stories" />

      {/* Error banner */}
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
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                  style={{ background: '#FFFFFF', border: '1px solid rgba(220,38,38,0.3)', color: '#dc2626' }}
                >
                  <RefreshCw size={12} />
                  Retry
                </button>
                <button onClick={reset} className="text-xs px-2 font-medium transition-colors" style={{ color: 'rgba(220,38,38,0.6)' }}>
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Split panels */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden">
        <div
          className="flex flex-col overflow-hidden min-w-0 shrink-0"
          style={{ width: `${leftWidth}%`, borderRight: '1px solid #EBEBEB', background: '#FFFFFF' }}
        >
          <InputPanel
            onGenerate={handleGenerate}
            loading={loading}
            language={language}
            onLanguageChange={setLanguage}
            initialTab={initialTab}
            applyFix={applyFix}
            onFixApplied={() => setApplyFix(null)}
          />
        </div>

        <div onMouseDown={onMouseDown} className="panel-divider hidden md:block" title="Drag to resize panels" />

        <div className="flex flex-col overflow-hidden flex-1 min-w-0" style={{ background: '#FFFFFF' }}>
          <OutputPanel
            result={preloadResult ?? result}
            loading={loading}
            onApplyFix={(corrected) => setApplyFix(corrected)}
          />
        </div>
      </div>
    </div>
  )
}
