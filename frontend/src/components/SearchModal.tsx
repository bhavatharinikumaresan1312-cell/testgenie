import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Clock, Code2, Globe, FileText, ArrowRight, Hash } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/appStore'

const TYPE_ICON: Record<string, React.ReactNode> = {
  code:       <Code2 size={14} style={{ color: '#7353F6' }} />,
  api:        <Globe size={14} style={{ color: '#5CC9F5' }} />,
  user_story: <FileText size={14} style={{ color: '#A88BFF' }} />,
}

const QUICK_ACTIONS = [
  { label: 'Generate Tests',  path: '/generator', icon: <Hash size={14} style={{ color: '#7353F6' }} /> },
  { label: 'View History',    path: '/history',   icon: <Clock size={14} style={{ color: '#888' }} /> },
  { label: 'Open Settings',   path: '/settings',  icon: <Hash size={14} style={{ color: '#888' }} /> },
]

export default function SearchModal() {
  const { searchOpen, setSearchOpen, history } = useAppStore()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setSearchOpen])

  useEffect(() => {
    if (searchOpen) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [searchOpen])

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return history.filter(
      (h) =>
        h.content_preview.toLowerCase().includes(q) ||
        h.type.toLowerCase().includes(q) ||
        h.language.toLowerCase().includes(q)
    )
  }, [query, history])

  const handleSelect = (path: string) => {
    navigate(path)
    setSearchOpen(false)
  }

  return (
    <AnimatePresence>
      {searchOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed top-[15%] left-1/2 -translate-x-1/2 z-50 w-full max-w-xl"
          >
            <div
              className="rounded-2xl overflow-hidden shadow-2xl"
              style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', boxShadow: '0 24px 80px rgba(0,0,0,0.2)' }}
            >
              {/* Input */}
              <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid #EBEBEB' }}>
                <Search size={18} style={{ color: '#ABABAB' }} className="shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search history, test cases, commands..."
                  className="flex-1 bg-transparent text-base font-medium focus:outline-none"
                  style={{ color: '#231F20', fontFamily: "'Montserrat', sans-serif" }}
                />
                {query && (
                  <button onClick={() => setQuery('')} style={{ color: '#ABABAB' }} className="hover:text-[#231F20] transition-colors">
                    <X size={15} />
                  </button>
                )}
                <kbd
                  className="text-xs px-2 py-1 rounded-lg font-mono shrink-0"
                  style={{ background: '#EBEBEB', border: '1px solid #D5D5D5', color: '#888' }}
                >
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-80 overflow-y-auto">
                {!query.trim() ? (
                  <div className="p-3">
                    <p className="text-xs font-bold uppercase tracking-wider px-3 mb-2" style={{ color: '#ABABAB' }}>Quick Actions</p>
                    {QUICK_ACTIONS.map((a) => (
                      <button
                        key={a.path}
                        onClick={() => handleSelect(a.path)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left group"
                        style={{ color: '#231F20' }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F7F7F7'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                      >
                        {a.icon}
                        <span className="flex-1">{a.label}</span>
                        <ArrowRight size={13} style={{ color: '#D5D5D5' }} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                ) : results.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Search size={28} className="mb-3" style={{ color: '#EBEBEB' }} />
                    <p className="text-sm font-bold" style={{ color: '#231F20' }}>No results for "{query}"</p>
                    <p className="text-xs font-medium mt-1" style={{ color: '#888' }}>Try searching by type, language, or content</p>
                  </div>
                ) : (
                  <div className="p-3">
                    <p className="text-xs font-bold uppercase tracking-wider px-3 mb-2" style={{ color: '#ABABAB' }}>
                      History — {results.length} result{results.length !== 1 ? 's' : ''}
                    </p>
                    {results.map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => handleSelect('/history')}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left group"
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F7F7F7'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
                        >
                          {TYPE_ICON[entry.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: '#231F20' }}>{entry.content_preview}</p>
                          <p className="text-xs font-medium mt-0.5" style={{ color: '#888' }}>
                            {entry.test_count} tests · {entry.language}
                          </p>
                        </div>
                        <ArrowRight size={13} style={{ color: '#D5D5D5' }} className="shrink-0 group-hover:translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                className="flex items-center gap-4 px-5 py-3 text-xs font-medium"
                style={{ borderTop: '1px solid #EBEBEB', background: '#FAFAFA', color: '#888' }}
              >
                <span className="flex items-center gap-1.5"><kbd className="font-mono">↑↓</kbd> navigate</span>
                <span className="flex items-center gap-1.5"><kbd className="font-mono">↵</kbd> select</span>
                <span className="flex items-center gap-1.5"><kbd className="font-mono">ESC</kbd> close</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
