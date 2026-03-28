import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  History, Search, X, Code2, Globe, FileText, BrainCircuit, AlertCircle,
  ChevronDown, ChevronUp, Loader2, Trash2, RotateCcw, Copy,
  Check, ChevronLeft, ChevronRight, Eye,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import Topbar from '../components/sidebar/Topbar'
import { Skeleton } from '../components/ui/index'
import { fetchHistory, deleteHistoryEntry } from '../services/api'
import { useAppStore } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../lib/utils'
import type { GenerateResponse, HistoryEntry, InputType } from '../types'

const TYPE_META: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string; label: string }> = {
  code:       { icon: <Code2 size={14} />,        color: '#7353F6', bg: '#EBE4FF', border: 'rgba(115,83,246,0.25)', label: 'Code'       },
  api:        { icon: <Globe size={14} />,        color: '#5CC9F5', bg: '#E8F8FE', border: 'rgba(92,201,245,0.3)',  label: 'API'        },
  user_story: { icon: <FileText size={14} />,     color: '#A88BFF', bg: '#EBE4FF', border: 'rgba(168,139,255,0.3)', label: 'User Story' },
  pseudocode: { icon: <BrainCircuit size={14} />, color: '#00C0FF', bg: '#E8F8FE', border: 'rgba(0,192,255,0.3)',  label: 'Pseudocode' },
}
const LANG_LABEL: Record<string, string> = { python: 'Python', java: 'Java', js: 'JavaScript' }
const FILTERS: { value: string; label: string }[] = [
  { value: '',           label: 'All Types'   },
  { value: 'code',       label: 'Code'        },
  { value: 'api',        label: 'API'         },
  { value: 'user_story', label: 'User Story'  },
  { value: 'pseudocode', label: 'Pseudocode'  },
]

interface Props {
  onLoadResult?: (result: GenerateResponse) => void
  onRerun?: (type: InputType, content: string, language: string) => void
}

// ── Skeleton row ──────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div className="rounded-2xl flex items-center gap-6" style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', padding: '20px 28px' }}>
      <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32 rounded-lg" />
        <Skeleton className="h-4 w-64 rounded-lg" />
      </div>
      <Skeleton className="h-9 w-24 rounded-xl shrink-0" />
    </div>
  )
}

// ── Detail modal ──────────────────────────────────────────────
function DetailModal({ entry, onClose, onRerun }: {
  entry: HistoryEntry
  onClose: () => void
  onRerun: () => void
}) {
  const meta = TYPE_META[entry.type] ?? TYPE_META.code
  const [showOutput, setShowOutput] = useState(true)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (!entry.output_result?.executableTests) return
    navigator.clipboard.writeText(entry.output_result.executableTests)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)', padding: '24px' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="w-full rounded-3xl overflow-hidden flex flex-col"
        style={{ maxWidth: '800px', maxHeight: '88vh', background: '#FFFFFF', boxShadow: '0 32px 96px rgba(0,0,0,0.22)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between shrink-0" style={{ padding: '24px 28px', borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}>
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl"
              style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
            >
              {meta.icon} {meta.label}
            </span>
            <span className="text-sm font-medium" style={{ color: '#888' }}>
              {LANG_LABEL[entry.language]} · {entry.test_count} tests · {timeAgo(entry.created_at)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onRerun}
              className="flex items-center gap-2 rounded-xl text-sm font-bold transition-all"
              style={{ background: 'linear-gradient(135deg,#7353F6,#00C0FF)', color: '#fff', height: '38px', padding: '0 16px' }}
            >
              <RotateCcw size={13} /> Re-run
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl transition-all"
              style={{ color: '#ABABAB' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F4F4F6'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto" style={{ padding: '24px 28px' }}>
          {/* Input */}
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>Input</p>
          <pre
            className="text-sm font-mono leading-relaxed rounded-2xl overflow-x-auto mb-6"
            style={{ padding: '16px 20px', background: '#F4F4F6', border: '1px solid #EBEBEB', color: '#231F20', whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '200px', overflowY: 'auto' }}
          >
            {entry.input_content || entry.content_preview}
          </pre>

          {/* Test cases */}
          {entry.output_result && (
            <>
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setShowOutput(s => !s)}
                  className="flex items-center gap-2 text-sm font-bold transition-colors"
                  style={{ color: '#7353F6' }}
                >
                  {showOutput ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  {showOutput ? 'Hide' : 'Show'} Test Cases ({entry.test_count})
                </button>
                {entry.output_result.executableTests && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 rounded-xl text-xs font-bold transition-all"
                    style={{ background: copied ? '#F0FDF4' : '#F4F4F6', color: copied ? '#16a34a' : '#888', height: '34px', padding: '0 14px', border: `1px solid ${copied ? 'rgba(22,163,74,0.3)' : '#EBEBEB'}` }}
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? 'Copied!' : 'Copy Code'}
                  </button>
                )}
              </div>

              <AnimatePresence>
                {showOutput && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden space-y-3"
                  >
                    {entry.output_result.testCases.map((tc, i) => (
                      <div key={i} className="rounded-2xl" style={{ padding: '14px 18px', background: '#FAFAFA', border: '1px solid #EBEBEB' }}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className="text-xs font-bold px-2 py-0.5 rounded-lg capitalize"
                            style={{
                              background: tc.category === 'positive' ? '#F0FDF4' : tc.category === 'negative' ? '#FEF2F2' : '#FFFBEB',
                              color: tc.category === 'positive' ? '#16a34a' : tc.category === 'negative' ? '#dc2626' : '#d97706',
                            }}
                          >
                            {tc.category}
                          </span>
                          <span className="text-sm font-mono font-medium truncate" style={{ color: '#231F20' }}>{tc.name}</span>
                        </div>
                        <p className="text-sm" style={{ color: '#666' }}>{tc.description}</p>
                      </div>
                    ))}

                    {entry.output_result.executableTests && (
                      <div className="mt-4">
                        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#ABABAB' }}>Executable Code</p>
                        <pre
                          className="text-xs font-mono leading-relaxed rounded-2xl overflow-x-auto"
                          style={{ padding: '16px', background: '#1E1E2E', color: '#CDD6F4', maxHeight: '280px', overflowY: 'auto' }}
                        >
                          {entry.output_result.executableTests}
                        </pre>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Main page ─────────────────────────────────────────────────
export default function HistoryPage({ onLoadResult, onRerun }: Props) {
  const [entries, setEntries]   = useState<HistoryEntry[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('')
  const [page, setPage]         = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal]       = useState(0)
  const [selected, setSelected] = useState<HistoryEntry | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navigate = useNavigate()
  const LIMIT = 10

  const { history: localHistory, deleteHistory: deleteLocalHistory } = useAppStore()
  const { user } = useAuth()

  const load = useCallback((p: number, s: string, f: string) => {
    setLoading(true)
    setError(null)
    fetchHistory({ page: p, limit: LIMIT, search: s || undefined, input_type: f || undefined })
      .then(data => {
        const items = data?.items ?? []
        if (items.length === 0 && p === 1 && !s && !f) {
          // DB empty — fall back to local store (mock mode)
          const local: HistoryEntry[] = localHistory.map(h => ({
            id: h.id,
            type: h.type,
            language: h.language,
            content_preview: h.content_preview,
            input_content: h.content_preview,
            output_result: h.result,
            test_count: h.test_count,
            created_at: h.created_at,
          }))
          setEntries(local)
          setTotalPages(1)
          setTotal(local.length)
        } else {
          setEntries(items)
          setTotalPages(data?.pages ?? 1)
          setTotal(data?.total ?? 0)
        }
      })
      .catch(() => {
        // On any error (401, network) fall back to local store
        const local: HistoryEntry[] = localHistory.map(h => ({
          id: h.id,
          type: h.type,
          language: h.language,
          content_preview: h.content_preview,
          input_content: h.content_preview,
          output_result: h.result,
          test_count: h.test_count,
          created_at: h.created_at,
        }))
        setEntries(local)
        setTotalPages(1)
        setTotal(local.length)
      })
      .finally(() => setLoading(false))
  }, [localHistory])

  // Initial load
  useEffect(() => {
    setEntries([])
    setSelected(null)
    setPage(1)
    if (!user) {
      setLoading(false)
      return
    }
    load(1, '', '')
  }, [load, user?.id])

  // Debounced search
  const handleSearch = (val: string) => {
    setSearch(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setPage(1)
      load(1, val, filter)
    }, 300)
  }

  const handleFilter = (val: string) => {
    setFilter(val)
    setPage(1)
    load(1, search, val)
  }

  const handlePage = (p: number) => {
    setPage(p)
    load(p, search, filter)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeleting(id)
    try {
      await deleteHistoryEntry(id)
    } catch {
      // If DB delete fails, it may be a local-only entry
    }
    deleteLocalHistory(id)
    setEntries(prev => prev.filter(h => h.id !== id))
    setTotal(t => Math.max(0, t - 1))
    toast.success('Entry deleted')
    if (selected?.id === id) setSelected(null)
    setDeleting(null)
  }

  const handleRerun = (entry: HistoryEntry) => {
    setSelected(null)
    if (onRerun) {
      onRerun(entry.type, entry.input_content || entry.content_preview, entry.language)
    }
    const param = entry.type === 'api' ? 'api' : entry.type === 'user_story' ? 'user' : 'code'
    navigate(`/generator?type=${param}`)
    toast.success('Input loaded — ready to re-run')
  }

  const handleLoad = (result: GenerateResponse) => {
    if (onLoadResult) {
      onLoadResult(result)
      navigate('/generator')
      toast.success('Loaded into generator')
    }
    setSelected(null)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="History" subtitle="Your previously generated test suites" />

      <div className="flex-1 overflow-y-auto pb-24 md:pb-10" style={{ background: '#F4F4F6' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }} className="space-y-6">

          {/* ── Toolbar ── */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div
              className="flex-1 flex items-center gap-3 rounded-2xl"
              style={{ background: '#FFFFFF', border: '1.5px solid #EBEBEB', height: '52px', padding: '0 20px' }}
            >
              <Search size={17} style={{ color: '#ABABAB' }} className="shrink-0" />
              <input
                value={search}
                onChange={e => handleSearch(e.target.value)}
                placeholder="Search by content, type, or language..."
                className="flex-1 bg-transparent text-sm font-medium focus:outline-none"
                style={{ color: '#231F20' }}
              />
              {search && (
                <button onClick={() => handleSearch('')} style={{ color: '#ABABAB' }}>
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Filter */}
            <div className="relative shrink-0">
              <select
                value={filter}
                onChange={e => handleFilter(e.target.value)}
                className="appearance-none h-full rounded-2xl text-sm font-semibold focus:outline-none cursor-pointer"
                style={{ height: '52px', padding: '0 44px 0 20px', background: '#FFFFFF', border: '1.5px solid #EBEBEB', color: filter ? '#7353F6' : '#888', minWidth: '160px' }}
              >
                {FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#ABABAB' }} />
            </div>
          </div>

          {/* ── Stats ── */}
          {!loading && total > 0 && (
            <div className="flex items-center gap-4 text-sm font-medium" style={{ color: '#888' }}>
              <span style={{ color: '#7353F6', fontWeight: 700 }}>{total}</span> entries
              {filter && <><span>·</span><span>filtered by <strong style={{ color: '#7353F6' }}>{FILTERS.find(f => f.value === filter)?.label}</strong></span></>}
              {search && <><span>·</span><span>matching <strong style={{ color: '#7353F6' }}>"{search}"</strong></span></>}
            </div>
          )}

          {/* ── Loading skeletons ── */}
          {loading && (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}
            </div>
          )}

          {/* ── Error ── */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <AlertCircle size={28} className="mb-3" style={{ color: '#dc2626' }} />
              <p className="text-base font-bold" style={{ color: '#231F20' }}>Failed to load history</p>
              <p className="text-sm mt-1 mb-6" style={{ color: '#888' }}>{error}</p>
              <button
                onClick={() => load(page, search, filter)}
                className="btn-gradient rounded-2xl font-semibold text-sm"
                style={{ height: '44px', padding: '0 24px' }}
              >
                Try Again
              </button>
            </div>
          )}

          {/* ── Empty state ── */}
          {!loading && !error && entries.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <div
                className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
                style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
              >
                <History size={32} style={{ color: '#7353F6' }} />
              </div>
              <h3 className="mb-3" style={{ color: '#231F20', fontFamily: "'Bebas Neue', sans-serif", fontSize: '32px', letterSpacing: '0.06em' }}>
                {search || filter ? 'No matching results' : 'No history yet'}
              </h3>
              <p className="text-base mb-8 max-w-sm leading-relaxed" style={{ color: '#888' }}>
                {search || filter
                  ? 'Try adjusting your search or filter.'
                  : 'Generated test suites will appear here automatically after each run.'}
              </p>
              {!search && !filter && (
                <button
                  onClick={() => navigate('/generator')}
                  className="btn-gradient rounded-2xl font-semibold text-base"
                  style={{ height: '52px', padding: '0 32px' }}
                >
                  Generate Your First Tests
                </button>
              )}
              {(search || filter) && (
                <button
                  onClick={() => { handleSearch(''); handleFilter('') }}
                  className="text-sm font-semibold transition-colors"
                  style={{ color: '#7353F6' }}
                >
                  Clear filters
                </button>
              )}
            </motion.div>
          )}

          {/* ── List ── */}
          {!loading && !error && entries.length > 0 && (
            <div className="space-y-3">
              <AnimatePresence>
                {entries.map((entry, i) => {
                  const meta = TYPE_META[entry.type] ?? TYPE_META.code
                  const isDeleting = deleting === entry.id
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: isDeleting ? 0 : 1, x: isDeleting ? 40 : 0, y: 0 }}
                      exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.2 }}
                      className="group rounded-2xl flex items-center gap-5 cursor-pointer transition-all duration-200"
                      style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', padding: '20px 24px' }}
                      onClick={() => setSelected(entry)}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(115,83,246,0.3)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 24px rgba(115,83,246,0.08)' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)' }}
                    >
                      {/* Type icon */}
                      <div
                        className="rounded-2xl flex items-center justify-center shrink-0"
                        style={{ width: '52px', height: '52px', background: meta.bg, border: `1px solid ${meta.border}` }}
                      >
                        <span style={{ color: meta.color }}>{meta.icon}</span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span
                            className="text-xs font-bold px-2.5 py-1 rounded-lg"
                            style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}
                          >
                            {meta.label}
                          </span>
                          <span className="text-xs font-semibold" style={{ color: '#ABABAB' }}>{LANG_LABEL[entry.language]}</span>
                          <span style={{ color: '#D5D5D5' }}>·</span>
                          <span className="text-xs font-semibold" style={{ color: '#ABABAB' }}>{entry.test_count} tests</span>
                          <span style={{ color: '#D5D5D5' }}>·</span>
                          <span className="text-xs font-semibold" style={{ color: '#ABABAB' }}>{timeAgo(entry.created_at)}</span>
                        </div>
                        <p className="text-sm font-medium truncate" style={{ color: '#231F20' }}>{entry.content_preview}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={e => { e.stopPropagation(); handleRerun(entry) }}
                          className="flex items-center gap-1.5 rounded-xl text-xs font-bold transition-all"
                          style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)', height: '36px', padding: '0 14px' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#DDD4FF'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#EBE4FF'}
                          title="Re-run this test"
                        >
                          <RotateCcw size={12} /> Re-run
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); setSelected(entry) }}
                          className="flex items-center gap-1.5 rounded-xl text-xs font-bold transition-all"
                          style={{ background: '#F4F4F6', color: '#555', border: '1px solid #EBEBEB', height: '36px', padding: '0 14px' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#EBEBEB'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = '#F4F4F6'}
                          title="View details"
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          onClick={e => handleDelete(entry.id, e)}
                          className="p-2 rounded-xl transition-all"
                          style={{ color: '#ABABAB' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#dc2626' }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#ABABAB' }}
                          title="Delete"
                        >
                          {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}

          {/* ── Pagination ── */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => handlePage(page - 1)}
                disabled={page === 1}
                className="flex items-center gap-1.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ height: '40px', padding: '0 16px', background: '#FFFFFF', border: '1.5px solid #EBEBEB', color: '#555' }}
              >
                <ChevronLeft size={15} /> Prev
              </button>

              {[...Array(totalPages)].map((_, i) => {
                const p = i + 1
                if (totalPages > 7 && Math.abs(p - page) > 2 && p !== 1 && p !== totalPages) {
                  if (p === 2 || p === totalPages - 1) return <span key={p} style={{ color: '#ABABAB' }}>…</span>
                  return null
                }
                return (
                  <button
                    key={p}
                    onClick={() => handlePage(p)}
                    className="rounded-xl text-sm font-bold transition-all"
                    style={{
                      width: '40px', height: '40px',
                      background: p === page ? 'linear-gradient(135deg,#7353F6,#00C0FF)' : '#FFFFFF',
                      color: p === page ? '#fff' : '#555',
                      border: p === page ? 'none' : '1.5px solid #EBEBEB',
                    }}
                  >
                    {p}
                  </button>
                )
              })}

              <button
                onClick={() => handlePage(page + 1)}
                disabled={page === totalPages}
                className="flex items-center gap-1.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ height: '40px', padding: '0 16px', background: '#FFFFFF', border: '1.5px solid #EBEBEB', color: '#555' }}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          )}

        </div>
      </div>

      {/* ── Detail modal ── */}
      <AnimatePresence>
        {selected && (
          <DetailModal
            entry={selected}
            onClose={() => setSelected(null)}
            onRerun={() => handleRerun(selected)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
