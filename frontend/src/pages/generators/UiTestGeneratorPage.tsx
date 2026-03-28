import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import {
  ImageIcon, Upload, X, Sparkles, Loader2, ChevronDown,
  Monitor, Smartphone, Layout, Eye, AlertCircle, Download,
} from 'lucide-react'
import { toast } from 'sonner'
import Topbar from '../../components/sidebar/Topbar'
import OutputPanel from '../../components/panels/OutputPanel'
import DownloadModal from '../../components/panels/DownloadModal'
import { generateUiTests } from '../../services/api'
import type { GenerateResponse, Language } from '../../types'

const LANGUAGES = [
  { id: 'python',     label: 'Python',     framework: 'pytest'           },
  { id: 'javascript', label: 'JavaScript', framework: 'Jest'             },
  { id: 'typescript', label: 'TypeScript', framework: 'Jest (TS)'        },
  { id: 'java',       label: 'Java',       framework: 'JUnit 5'          },
  { id: 'node',       label: 'Node.js',    framework: 'Jest / Supertest' },
]

const UI_EXAMPLES = [
  { label: 'Login Form',       icon: '🔐', desc: 'Email, password, submit button' },
  { label: 'Dashboard',        icon: '📊', desc: 'Charts, stats, navigation' },
  { label: 'Registration',     icon: '📝', desc: 'Multi-field signup form' },
  { label: 'E-commerce Cart',  icon: '🛒', desc: 'Product list, checkout flow' },
  { label: 'Search Results',   icon: '🔍', desc: 'Filters, pagination, cards' },
  { label: 'Settings Page',    icon: '⚙️', desc: 'Toggles, dropdowns, save' },
]

export default function UiTestGeneratorPage() {
  const [image, setImage]           = useState<File | null>(null)
  const [preview, setPreview]       = useState<string | null>(null)
  const [language, setLanguage]     = useState('python')
  const [context, setContext]       = useState('')
  const [loading, setLoading]       = useState(false)
  const [result, setResult]         = useState<GenerateResponse | null>(null)
  const [uiElements, setUiElements] = useState<string[]>([])
  const [pageDesc, setPageDesc]     = useState('')
  const [error, setError]           = useState<string | null>(null)
  const [showDownload, setShowDownload] = useState(false)
  const [uploadPct, setUploadPct]   = useState(0)
  const [usedFallback, setUsedFallback] = useState(false)

  const selectedLang = LANGUAGES.find(l => l.id === language) ?? LANGUAGES[0]

  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0]
    if (!file) return
    setImage(file)
    setResult(null)
    setUiElements([])
    setPageDesc('')
    setError(null)
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: files => {
      const err = files[0]?.errors[0]
      toast.error(err?.code === 'file-too-large' ? 'Image too large (max 10MB)' : 'Invalid file type — use PNG, JPG, or WebP')
    },
  })

  const handleGenerate = async () => {
    if (!image) { toast.error('Please upload a UI screenshot first'); return }
    setLoading(true)
    setError(null)
    setUploadPct(0)
    try {
      const data = await generateUiTests(image, language, selectedLang.framework, context, setUploadPct)
      // Map to GenerateResponse shape
      const mapped: GenerateResponse = {
        testCases:       data.testCases,
        executableTests: data.executableTests,
        language:        data.language as Language,
        framework:       data.framework,
        summary:         data.summary,
        coverage:        null,
        validation:      null,
      }
      setResult(mapped)
      setUiElements(data.ui_elements ?? [])
      setPageDesc(data.page_description ?? '')
      // Detect if fallback was used (no real vision analysis)
      setUsedFallback(!data.ui_elements?.length || data.page_description?.includes('Context:') || data.page_description === '')
      toast.success(`Generated ${data.summary.total} test cases from your UI screenshot`)
    } catch (e: unknown) {
      const detail = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail
        ?? (e instanceof Error ? e.message : 'Generation failed')
      // Fallback already handled server-side, this only fires on hard errors
      setError(detail)
      toast.error(detail)
    } finally {
      setLoading(false)
    }
  }

  const clearImage = () => {
    setImage(null)
    setPreview(null)
    setResult(null)
    setUiElements([])
    setPageDesc('')
    setError(null)
    setUsedFallback(false)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#F4F4F6' }}>
      <Topbar
        title="UI Screenshot Tests"
        subtitle="Upload a UI screenshot — AI detects elements and generates test cases"
      />

      <div className="flex flex-1 overflow-hidden">

        {/* ── Left panel: Upload + Config ── */}
        <div className="flex flex-col overflow-hidden shrink-0" style={{ width: '420px', borderRight: '1px solid #EBEBEB', background: '#FFFFFF' }}>
          <div className="flex-1 overflow-y-auto" style={{ padding: '28px 28px 0' }}>

            {/* Upload zone */}
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>
                UI Screenshot
              </p>

              {!preview ? (
                <div
                  {...getRootProps()}
                  className="relative rounded-2xl cursor-pointer transition-all duration-200"
                  style={{
                    border: `2px dashed ${isDragActive ? '#7353F6' : '#EBEBEB'}`,
                    background: isDragActive ? '#EBE4FF' : '#FAFAFA',
                    padding: '40px 24px',
                    textAlign: 'center',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'; (e.currentTarget as HTMLElement).style.background = '#F8F5FF' }}
                  onMouseLeave={e => { if (!isDragActive) { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.background = '#FAFAFA' } }}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}>
                      {isDragActive
                        ? <Upload size={28} style={{ color: '#7353F6' }} />
                        : <ImageIcon size={28} style={{ color: '#7353F6' }} />
                      }
                    </div>
                    <div>
                      <p className="text-base font-bold mb-1" style={{ color: '#231F20' }}>
                        {isDragActive ? 'Drop your screenshot here' : 'Drop screenshot or click to upload'}
                      </p>
                      <p className="text-sm font-medium" style={{ color: '#888' }}>
                        PNG, JPG, WebP · Max 10MB
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {[<Monitor size={14} />, <Smartphone size={14} />, <Layout size={14} />].map((icon, i) => (
                        <span key={i} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl"
                          style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}>
                          {icon} {['Desktop', 'Mobile', 'Any UI'][i]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden" style={{ border: '1.5px solid rgba(115,83,246,0.3)' }}>
                  <img src={preview} alt="UI Screenshot" className="w-full object-contain" style={{ maxHeight: '280px', background: '#F4F4F6' }} />
                  <div className="absolute inset-0 flex items-start justify-end p-3">
                    <button onClick={clearImage}
                      className="p-1.5 rounded-xl transition-all"
                      style={{ background: 'rgba(0,0,0,0.6)', color: '#fff' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(220,38,38,0.8)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.6)'}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-3" style={{ background: '#EBE4FF', borderTop: '1px solid rgba(115,83,246,0.2)' }}>
                    <ImageIcon size={14} style={{ color: '#7353F6' }} />
                    <span className="text-xs font-semibold truncate flex-1" style={{ color: '#7353F6' }}>{image?.name}</span>
                    <span className="text-xs font-medium" style={{ color: '#A88BFF' }}>
                      {image ? (image.size / 1024).toFixed(0) + ' KB' : ''}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Example hints */}
            {!preview && (
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>Works great with</p>
                <div className="grid grid-cols-2 gap-2">
                  {UI_EXAMPLES.map(ex => (
                    <div key={ex.label} className="rounded-xl p-3" style={{ background: '#F4F4F6', border: '1px solid #EBEBEB' }}>
                      <p className="text-sm font-bold" style={{ color: '#231F20' }}>{ex.icon} {ex.label}</p>
                      <p className="text-xs font-medium mt-0.5" style={{ color: '#888' }}>{ex.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Language selector */}
            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>
                Test Framework
              </label>
              <div className="relative">
                <select
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  className="w-full appearance-none rounded-2xl text-sm font-semibold focus:outline-none cursor-pointer"
                  style={{ height: '52px', padding: '0 40px 0 16px', background: '#F4F4F6', border: '1.5px solid #EBEBEB', color: '#231F20' }}
                >
                  {LANGUAGES.map(l => (
                    <option key={l.id} value={l.id}>{l.label} — {l.framework}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#ABABAB' }} />
              </div>
            </div>

            {/* Context input */}
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>
                Additional Context <span className="normal-case font-normal">(optional)</span>
              </label>
              <textarea
                value={context}
                onChange={e => setContext(e.target.value)}
                placeholder="e.g. This is a login page for a banking app. The email field must be a valid email. Password must be 8+ characters..."
                rows={4}
                className="w-full textarea-base text-sm"
              />
            </div>

            {/* Detected elements (after generation) */}
            {uiElements.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>
                  Detected UI Elements
                </p>
                <div className="flex flex-wrap gap-2">
                  {uiElements.map((el, i) => (
                    <span key={i} className="text-xs font-semibold px-3 py-1.5 rounded-xl"
                      style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}>
                      {el}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Fallback notice */}
            {result && usedFallback && (
              <div className="mb-4 flex items-start gap-3 rounded-xl p-4" style={{ background: '#FFFBEB', border: '1px solid rgba(217,119,6,0.25)' }}>
                <AlertCircle size={15} style={{ color: '#d97706', flexShrink: 0, marginTop: '1px' }} />
                <div>
                  <p className="text-xs font-bold mb-0.5" style={{ color: '#92400e' }}>Generated from context (AI Vision unavailable)</p>
                  <p className="text-xs font-medium leading-relaxed" style={{ color: '#78350f' }}>
                    OpenAI quota exceeded. Tests were generated from your context description. Add more detail in the context field for better results.
                  </p>
                </div>
              </div>
            )}

            {/* Page description */}
            {pageDesc && (
              <div className="mb-6 rounded-xl p-4" style={{ background: '#F0FDF4', border: '1px solid rgba(22,163,74,0.2)' }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#16a34a' }}>AI Analysis</p>
                <p className="text-sm font-medium leading-relaxed" style={{ color: '#166534' }}>{pageDesc}</p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-xl p-4" style={{ background: '#FEF2F2', border: '1px solid rgba(220,38,38,0.2)' }}>
                <AlertCircle size={16} style={{ color: '#dc2626', flexShrink: 0, marginTop: '1px' }} />
                <p className="text-sm font-medium" style={{ color: '#dc2626' }}>{error}</p>
              </div>
            )}
          </div>

          {/* Generate button */}
          <div style={{ padding: '20px 28px', borderTop: '1px solid #EBEBEB' }} className="shrink-0">
            {loading && uploadPct > 0 && uploadPct < 100 && (
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium" style={{ color: '#888' }}>Uploading...</span>
                  <span className="text-xs font-bold" style={{ color: '#7353F6' }}>{uploadPct}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#EBEBEB' }}>
                  <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(135deg,#7353F6,#00C0FF)', width: `${uploadPct}%` }} />
                </div>
              </div>
            )}
            <button
              onClick={handleGenerate}
              disabled={!image || loading}
              className="btn-gradient w-full flex items-center justify-center gap-3 rounded-[22px] font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              style={{ minHeight: '60px', padding: '0 22px' }}
            >
              {loading ? (
                <><Loader2 size={20} className="animate-spin" /> Analyzing UI...</>
              ) : (
                <><Sparkles size={20} /> Generate UI Tests</>
              )}
            </button>
          </div>
        </div>

        {/* ── Right panel: Results ── */}
        <div className="flex flex-col flex-1 overflow-hidden min-w-0" style={{ background: '#FFFFFF' }}>
          {!result && !loading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center" style={{ padding: '48px' }}>
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
                <div className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8"
                  style={{ background: 'linear-gradient(135deg,#EBE4FF,#E8F8FE)', border: '1px solid rgba(115,83,246,0.2)' }}>
                  <Eye size={40} style={{ color: '#7353F6' }} />
                </div>
                <h3 className="mb-3" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '32px', color: '#231F20', letterSpacing: '0.06em' }}>
                  Upload a UI Screenshot
                </h3>
                <p className="text-base font-medium max-w-sm leading-relaxed mx-auto mb-8" style={{ color: '#888' }}>
                  Take a screenshot of any web or mobile UI — login forms, dashboards, checkout flows — and get comprehensive test cases instantly.
                </p>
                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
                  {[
                    { icon: '📸', title: 'Upload Screenshot', desc: 'Any UI screenshot' },
                    { icon: '🤖', title: 'AI Analyzes', desc: 'GPT-4o Vision detects elements' },
                    { icon: '✅', title: 'Get Tests', desc: 'Download in any format' },
                  ].map((step, i) => (
                    <div key={i} className="rounded-2xl p-5 text-center" style={{ background: '#F4F4F6', border: '1px solid #EBEBEB' }}>
                      <div className="text-3xl mb-3">{step.icon}</div>
                      <p className="text-sm font-bold mb-1" style={{ color: '#231F20' }}>{step.title}</p>
                      <p className="text-xs font-medium" style={{ color: '#888' }}>{step.desc}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          ) : (
            <OutputPanel
              result={result}
              loading={loading}
              onApplyFix={() => {}}
              showEnhanced={false}
            />
          )}
        </div>
      </div>

      {/* Download modal */}
      <AnimatePresence>
        {showDownload && result && (
          <DownloadModal result={result} onClose={() => setShowDownload(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
