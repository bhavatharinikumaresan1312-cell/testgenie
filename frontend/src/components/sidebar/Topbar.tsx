import { useState, useRef, useEffect } from 'react'
import { Bell, Search, LogOut, Settings as SettingsIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/appStore'
import { useAuth } from '../../context/AuthContext'
import NotificationDropdown from '../NotificationDropdown'

interface Props {
  title: string
  subtitle?: string
}

function UserMenu({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div
      ref={ref}
      className="absolute top-14 right-0 rounded-2xl overflow-hidden z-50"
      style={{ width: '220px', background: '#FFFFFF', border: '1px solid #EBEBEB', boxShadow: '0 12px 48px rgba(0,0,0,0.12)' }}
    >
      <div style={{ padding: '14px 18px', borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}>
        <p className="text-sm font-bold truncate" style={{ color: '#231F20' }}>{user?.name}</p>
        <p className="text-xs font-medium truncate mt-0.5" style={{ color: '#888' }}>{user?.email}</p>
      </div>
      <div style={{ padding: '6px' }}>
        <button
          onClick={() => { navigate('/settings'); onClose() }}
          className="w-full flex items-center gap-3 rounded-xl text-sm font-semibold transition-all"
          style={{ height: '38px', padding: '0 12px', color: '#231F20' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F4F4F6'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
        >
          <SettingsIcon size={14} style={{ color: '#888' }} />
          Settings
        </button>
        <button
          onClick={() => { logout(); onClose(); navigate('/') }}
          className="w-full flex items-center gap-3 rounded-xl text-sm font-semibold transition-all"
          style={{ height: '38px', padding: '0 12px', color: '#dc2626' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#FEF2F2'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </div>
  )
}

export default function Topbar({ title, subtitle }: Props) {
  const { notifications, setSearchOpen } = useAppStore()
  const { user } = useAuth()
  const [notifOpen,    setNotifOpen]    = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const bellRef = useRef<HTMLButtonElement>(null)
  const unread = notifications.filter(n => !n.read).length

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <header
      className="flex items-center justify-between shrink-0 sticky top-0 z-20 flex-wrap gap-3"
      style={{ minHeight: '72px', padding: '14px 16px', background: '#FFFFFF', borderBottom: '1px solid #EBEBEB', boxShadow: '0 1px 12px rgba(0,0,0,0.06)' }}
    >
      <div className="min-w-0">
        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(24px, 4vw, 30px)', color: '#231F20', letterSpacing: '0.06em', lineHeight: 1 }}>
          {title}
        </h1>
        {subtitle && <p className="text-sm font-medium mt-1 hidden sm:block" style={{ color: '#999' }}>{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
        <button
          onClick={() => setSearchOpen(true)}
          className="sm:hidden flex items-center justify-center rounded-xl transition-all duration-200"
          style={{ width: '46px', height: '46px', background: '#F4F4F6', border: '1.5px solid #EBEBEB', color: '#7353F6' }}
        >
          <Search size={18} />
        </button>
        <button
          onClick={() => setSearchOpen(true)}
          className="hidden md:flex items-center gap-3 rounded-xl transition-all duration-200"
          style={{ height: '44px', padding: '0 16px', background: '#F4F4F6', border: '1.5px solid #EBEBEB', color: '#999', minWidth: '220px' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'; (e.currentTarget as HTMLElement).style.color = '#7353F6' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.color = '#999' }}
        >
          <Search size={15} />
          <span className="text-sm font-medium flex-1 text-left">Search...</span>
          <kbd className="text-xs px-1.5 py-0.5 rounded-md font-mono" style={{ background: '#EBEBEB', border: '1px solid #D5D5D5', color: '#999' }}>⌘K</kbd>
        </button>

        <div>
          <button
            ref={bellRef}
            onClick={() => setNotifOpen(o => !o)}
            className="relative flex items-center justify-center rounded-xl transition-all duration-200"
            style={{ width: '46px', height: '46px', background: '#F4F4F6', border: '1.5px solid #EBEBEB' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'}
          >
            <Bell size={18} style={{ color: unread > 0 ? '#7353F6' : '#ABABAB' }} />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg,#7353F6,#00C0FF)' }}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          <NotificationDropdown open={notifOpen} onClose={() => setNotifOpen(false)} anchorRef={bellRef} />
        </div>

        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(o => !o)}
            className="flex items-center justify-center rounded-xl font-bold text-white transition-transform hover:scale-105 overflow-hidden"
            style={{ width: '46px', height: '46px', background: 'linear-gradient(135deg,#7353F6,#00C0FF)', boxShadow: '0 4px 16px rgba(115,83,246,0.35)' }}
            title={user?.name ?? 'Account'}
          >
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              : <span className="text-sm font-bold">{initials}</span>
            }
          </button>
          {userMenuOpen && <UserMenu onClose={() => setUserMenuOpen(false)} />}
        </div>
      </div>
    </header>
  )
}
