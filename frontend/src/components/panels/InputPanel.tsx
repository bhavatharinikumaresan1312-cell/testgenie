import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Code2, Globe, FileText, Sparkles, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { Kbd } from '../ui/index'
import CodeEditor from '../CodeEditor'
import type { InputType, Language, ApiDetails } from '../../types'

interface Props {
  onGenerate: (type: InputType, content: string, language: Language, apiDetails?: ApiDetails) => void
  loading: boolean
  language: Language
  onLanguageChange: (l: Language) => void
  initialTab?: InputType
  applyFix?: string | null
  onFixApplied?: () => void
}

const TABS: { id: InputType; label: string; icon: React.ReactNode }[] = [
  { id: 'code',       label: 'Code',       icon: <Code2 size={16} /> },
  { id: 'api',        label: 'API',        icon: <Globe size={16} /> },
  { id: 'user_story', label: 'User Story', icon: <FileText size={16} /> },
]

const LANGS: { id: Language; label: string }[] = [
  { id: 'python', label: 'Python' },
  { id: 'java',   label: 'Java'   },
  { id: 'js',     label: 'JS'     },
]

const CODE_PLACEHOLDER: Partial<Record<Language, string>> = {
  python: `def calculate_discount(price: float, discount: float) -> float:\n    """Calculate discounted price.\n    \n    Args:\n        price: Original price (must be >= 0)\n        discount: Discount percentage (0-100)\n    \n    Returns:\n        Discounted price\n    """\n    if price < 0 or discount < 0 or discount > 100:\n        raise ValueError("Invalid input")\n    return price * (1 - discount / 100)`,
  java: `public double calculateDiscount(double price, double discount) {\n    if (price < 0 || discount < 0 || discount > 100)\n        throw new IllegalArgumentException("Invalid input");\n    return price * (1 - discount / 100);\n}`,
  js: `function calculateDiscount(price, discount) {\n  if (price < 0 || discount < 0 || discount > 100)\n    throw new Error('Invalid input');\n  return price * (1 - discount / 100);\n}`,
}

const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const
const METHOD_COLOR: Record<string, string> = {
  GET: '#16a34a', POST: '#0284c7', PUT: '#d97706', DELETE: '#dc2626', PATCH: '#7c3aed',
}

export default function InputPanel({ onGenerate, loading, language, onLanguageChange, initialTab = 'code', applyFix, onFixApplied }: Props) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<InputType>(initialTab)
  const [code, setCode] = useState('')
  const [story, setStory] = useState('')
  const [api, setApi] = useState<ApiDetails>({
    method: 'POST', url: 'https://api.example.com/users',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer <token>' },
    body: { name: 'string', email: 'string', age: 'number' },
  })
  const [headersText, setHeadersText] = useState(JSON.stringify(api.headers, null, 2))
  const [bodyText, setBodyText]       = useState(JSON.stringify(api.body, null, 2))

  // Keep tab in sync if URL param changes
  useEffect(() => { setTab(initialTab) }, [initialTab])

  // Apply fix from OutputPanel → replace current input content
  useEffect(() => {
    if (!applyFix) return
    if (tab === 'code') setCode(applyFix)
    else if (tab === 'user_story') setStory(applyFix)
    onFixApplied?.()
  }, [applyFix])

  // Sync tab → URL when user switches manually
  const handleTabChange = (newTab: InputType) => {
    setTab(newTab)
    const param = newTab === 'api' ? 'api' : newTab === 'user_story' ? 'user' : 'code'
    navigate(`/generator?type=${param}`, { replace: true })
  }

  const handleGenerate = () => {
    const content = tab === 'code' ? code : tab === 'user_story' ? story : `${api.method} ${api.url}`
    if (!content.trim() && tab !== 'api') { toast.error('Please enter some content first'); return }
    onGenerate(tab, content, language, tab === 'api' ? api : undefined)
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); handleGenerate() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [tab, code, story, api, language])

  const parseJson = (text: string, field: 'headers' | 'body') => {
    try { setApi(a => ({ ...a, [field]: JSON.parse(text) })) } catch { /* keep */ }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#FFFFFF' }}>

      {/* ── Header ── */}
      <div style={{ padding: '20px 16px 18px', borderBottom: '1px solid #EBEBEB' }} className="shrink-0 space-y-5 md:px-7">
        {/* Input type tabs */}
        <div
          className="flex gap-1.5 p-1.5 rounded-2xl"
          style={{ background: '#F4F4F6', border: '1.5px solid #EBEBEB' }}
        >
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => handleTabChange(t.id)}
              className="relative flex-1 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{ height: '44px', color: tab === t.id ? '#FFFFFF' : '#888' }}
            >
              {tab === t.id && (
                <motion.div
                  layoutId="input-tab-bg"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #7353F6, #00C0FF)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{t.icon}</span>
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Language selector */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#ABABAB' }}>Language</span>
          <div
            className="flex gap-1 p-1 rounded-xl flex-wrap"
            style={{ background: '#F4F4F6', border: '1.5px solid #EBEBEB' }}
          >
            {LANGS.map(l => (
              <button
                key={l.id}
                onClick={() => onLanguageChange(l.id)}
                className="relative rounded-lg text-sm font-semibold transition-all duration-200"
                style={{ minHeight: '40px', padding: '0 16px', color: language === l.id ? '#7353F6' : '#888' }}
              >
                {language === l.id && (
                  <motion.div
                    layoutId="lang-tab-bg"
                    className="absolute inset-0 rounded-lg"
                    style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.25)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{l.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="h-full flex flex-col"
          >
            {/* CODE TAB */}
            {tab === 'code' && (
              <div className="flex-1 flex flex-col gap-5 min-h-0" style={{ padding: '20px 16px' }}>
                <p className="text-base leading-relaxed" style={{ color: '#888' }}>
                  Paste your function or class — AI will analyze logic, detect edge cases, and generate comprehensive tests.
                </p>
                <div className="flex-1" style={{ minHeight: '500px' }}>
                  <CodeEditor
                    value={code || CODE_PLACEHOLDER[language] || CODE_PLACEHOLDER.python || ''}
                    onChange={setCode}
                    language={language}
                    height="100%"
                  />
                </div>
              </div>
            )}

            {/* API TAB */}
            {tab === 'api' && (
              <div style={{ padding: '20px 16px' }} className="space-y-6">
                <p className="text-base leading-relaxed" style={{ color: '#888' }}>
                  Enter your REST API endpoint — AI will generate tests for all HTTP scenarios, status codes, and edge cases.
                </p>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>Endpoint</label>
                  <div className="flex gap-3 flex-col sm:flex-row">
                    <div className="relative shrink-0">
                      <select
                        value={api.method}
                        onChange={e => setApi(a => ({ ...a, method: e.target.value as ApiDetails['method'] }))}
                        className="appearance-none input-base font-mono font-bold text-sm cursor-pointer"
                        style={{ color: METHOD_COLOR[api.method], minWidth: '100px', paddingLeft: '16px', paddingRight: '36px' }}
                      >
                        {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#ABABAB' }} />
                    </div>
                    <input
                      value={api.url}
                      onChange={e => setApi(a => ({ ...a, url: e.target.value }))}
                      placeholder="https://api.example.com/endpoint"
                      className="flex-1 input-base font-mono text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>Headers (JSON)</label>
                  <textarea
                    value={headersText}
                    onChange={e => { setHeadersText(e.target.value); parseJson(e.target.value, 'headers') }}
                    rows={4}
                    className="w-full textarea-base font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>Request Body Schema (JSON)</label>
                  <textarea
                    value={bodyText}
                    onChange={e => { setBodyText(e.target.value); parseJson(e.target.value, 'body') }}
                    rows={6}
                    className="w-full textarea-base font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>
                    Additional Context <span className="normal-case font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={story}
                    onChange={e => setStory(e.target.value)}
                    rows={3}
                    placeholder="Authentication requirements, rate limits, business rules..."
                    className="w-full textarea-base text-sm"
                  />
                </div>
              </div>
            )}

            {/* USER STORY TAB */}
            {tab === 'user_story' && (
              <div className="flex-1 flex flex-col gap-5 min-h-0" style={{ padding: '20px 16px' }}>
                <p className="text-base leading-relaxed" style={{ color: '#888' }}>
                  Paste a user story or requirement — AI extracts acceptance criteria and generates a complete test suite.
                </p>
                <textarea
                  value={story}
                  onChange={e => setStory(e.target.value)}
                  placeholder={`As a registered user, I want to reset my password so that I can regain access to my account.\n\nAcceptance Criteria:\n- User enters their email address to request a reset\n- System sends a reset link to the email if it exists\n- Reset link expires after 24 hours\n- New password must be at least 8 characters with a number\n- User is redirected to login after successful reset`}
                  className="flex-1 textarea-base text-sm leading-relaxed"
                  style={{ minHeight: '500px' }}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Generate Button ── */}
      <div style={{ padding: '16px', borderTop: '1px solid #EBEBEB' }} className="shrink-0 md:px-7">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-gradient w-full flex items-center justify-center gap-3 rounded-2xl font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
          style={{ minHeight: '56px' }}
        >
          {loading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
              Generating Test Cases...
            </>
          ) : (
            <>
              <Sparkles size={19} />
              Generate Test Cases
              <span className="ml-auto opacity-60 text-sm font-normal"><Kbd>⌘↵</Kbd></span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
