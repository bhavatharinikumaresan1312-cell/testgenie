import { useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, CheckCircle2, XCircle, Info, Check, Trash2, X } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { timeAgo } from '../lib/utils'

const TYPE_ICON = {
  success: <CheckCircle2 size={14} style={{ color: '#16a34a' }} />,
  error:   <XCircle size={14} style={{ color: '#dc2626' }} />,
  info:    <Info size={14} style={{ color: '#5CC9F5' }} />,
}
const TYPE_BG = {
  success: '#F0FDF4',
  error:   '#FEF2F2',
  info:    '#E8F8FE',
}
const TYPE_BORDER = {
  success: 'rgba(22,163,74,0.2)',
  error:   'rgba(220,38,38,0.2)',
  info:    'rgba(92,201,245,0.25)',
}

interface Props {
  open: boolean
  onClose: () => void
  anchorRef: React.RefObject<HTMLButtonElement | null>
}

export default function NotificationDropdown({ open, onClose, anchorRef }: Props) {
  const { notifications, markAllRead, clearNotifications } = useAppStore()
  const ref = useRef<HTMLDivElement>(null)
  const unread = notifications.filter((n) => !n.read).length

  // Calculate position directly — no state needed, avoids flash at 0,0
  const getPos = () => {
    if (!anchorRef.current) return { top: 80, right: 16 }
    const rect = anchorRef.current.getBoundingClientRect()
    return { top: rect.bottom + 8, right: window.innerWidth - rect.right }
  }

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (
        ref.current && !ref.current.contains(e.target as Node) &&
        anchorRef.current && !anchorRef.current.contains(e.target as Node)
      ) onClose()
    }
    setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  const pos = getPos()

  const dropdown = (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.95, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="fixed w-80 rounded-2xl overflow-hidden"
          style={{
            top: pos.top,
            right: pos.right,
            zIndex: 9999,
            background: '#FFFFFF',
            border: '1px solid #EBEBEB',
            boxShadow: '0 16px 60px rgba(0,0,0,0.15)',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold" style={{ color: '#231F20', fontFamily: "'Montserrat', sans-serif" }}>
                Notifications
              </span>
              {unread > 0 && (
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-bold"
                  style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}
                >
                  {unread}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all"
                  style={{ color: '#7353F6' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#EBE4FF'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                  title="Mark all read"
                >
                  <Check size={12} />
                  All read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  onClick={clearNotifications}
                  className="p-1.5 rounded-lg transition-all"
                  style={{ color: '#ABABAB' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#dc2626' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#ABABAB' }}
                  title="Clear all"
                >
                  <Trash2 size={13} />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg transition-all"
                style={{ color: '#ABABAB' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F7F7F7'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <X size={13} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
                >
                  <Bell size={20} style={{ color: '#A88BFF' }} />
                </div>
                <p className="text-sm font-bold" style={{ color: '#231F20' }}>No notifications yet</p>
                <p className="text-xs font-medium mt-1" style={{ color: '#888' }}>Activity will appear here</p>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3 px-3 py-3 rounded-xl transition-colors"
                    style={{
                      background: n.read ? 'transparent' : TYPE_BG[n.type as keyof typeof TYPE_BG],
                      border: `1px solid ${n.read ? 'transparent' : TYPE_BORDER[n.type as keyof typeof TYPE_BORDER]}`,
                    }}
                  >
                    <div className="mt-0.5 shrink-0">{TYPE_ICON[n.type as keyof typeof TYPE_ICON]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold leading-snug" style={{ color: n.read ? '#888' : '#231F20' }}>
                        {n.title}
                      </p>
                      <p className="text-xs font-medium mt-0.5 leading-relaxed" style={{ color: '#888' }}>{n.message}</p>
                      <p className="text-[10px] mt-1 font-medium" style={{ color: '#ABABAB' }}>{timeAgo(n.createdAt)}</p>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: '#7353F6' }} />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return createPortal(dropdown, document.body)
}
