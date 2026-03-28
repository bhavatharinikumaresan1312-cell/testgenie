import { useState, createContext, useContext } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, History, Settings, ChevronLeft, ChevronRight, FlaskConical, FolderOpen, PlayCircle, Code2, Globe, FileText, BrainCircuit, ChevronDown, ImageIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

const SidebarCtx = createContext({ collapsed: false, setCollapsed: (_: boolean) => {} })
export const useSidebar = () => useContext(SidebarCtx)

const NAV = [
  { to: '/dashboard',           icon: LayoutDashboard, label: 'Dashboard',     badge: null,  sub: null },
  { to: '/generate',            icon: Code2,           label: 'Generators',    badge: null,  sub: [
    { to: '/generate/code',       icon: Code2,       label: 'Code',        color: '#7353F6' },
    { to: '/generate/api',        icon: Globe,       label: 'API',         color: '#5CC9F5' },
    { to: '/generate/user-story', icon: FileText,    label: 'User Story',  color: '#A88BFF' },
    { to: '/generate/pseudocode', icon: BrainCircuit,label: 'Pseudocode',  color: '#00C0FF' },
    { to: '/generate/ui',         icon: ImageIcon,   label: 'UI Screenshot', color: '#F59E0B' },
  ]},
  { to: '/project',             icon: FolderOpen,      label: 'Project Upload', badge: 'New', sub: null },
  { to: '/demo',                icon: PlayCircle,      label: 'Live Demo',      badge: null,  sub: null },
  { to: '/history',             icon: History,         label: 'History',        badge: null,  sub: null },
  { to: '/settings',            icon: Settings,        label: 'Settings',       badge: null,  sub: null },
]

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <SidebarCtx.Provider value={{ collapsed, setCollapsed }}>
      {children}
    </SidebarCtx.Provider>
  )
}

export default function Sidebar() {
  const { collapsed, setCollapsed } = useSidebar()
  const location = useLocation()
  const [generatorsOpen, setGeneratorsOpen] = useState(
    location.pathname.startsWith('/generate')
  )

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 288 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden md:flex flex-col h-screen sticky top-0 z-30 overflow-hidden shrink-0"
        style={{ background: '#2C2C2C', borderRight: '1px solid rgba(255,255,255,0.07)' }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-4 px-5 shrink-0"
          style={{ height: '72px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #7353F6, #00C0FF)', boxShadow: '0 4px 16px rgba(115,83,246,0.4)' }}
          >
            <FlaskConical size={20} className="text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
              >
                <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '22px', color: '#FFFFFF', letterSpacing: '0.08em', lineHeight: 1 }}>
                  TestGen AI
                </p>
                <p className="text-xs font-semibold mt-0.5" style={{ color: '#A88BFF' }}>Powered by GPT-4o</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {!collapsed && (
            <p className="text-[11px] font-bold uppercase tracking-widest px-5 mb-4" style={{ color: 'rgba(255,255,255,0.25)' }}>
              Menu
            </p>
          )}
          {NAV.map(({ to, icon: Icon, label, badge, sub }) => {
            const active = to === '/dashboard' ? location.pathname === '/dashboard' : location.pathname.startsWith(to)
            const open = sub ? generatorsOpen : false
            const setOpen = sub ? setGeneratorsOpen : () => {}

            if (sub) {
              return (
                <div key={to}>
                  <button
                    onClick={() => setOpen(o => !o)}
                    className={cn(
                      'relative flex items-center gap-4 rounded-xl text-sm font-semibold transition-all duration-200 w-full group',
                      active ? 'text-white' : 'text-white/50 hover:text-white/90'
                    )}
                    style={{
                      height: '48px',
                      paddingLeft: '20px',
                      paddingRight: '12px',
                      background: active ? 'rgba(115,83,246,0.15)' : 'transparent',
                      borderLeft: active ? '4px solid #7353F6' : '4px solid transparent',
                    }}
                    onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
                    onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                  >
                    <Icon size={19} className={cn('shrink-0', active ? 'text-[#A88BFF]' : 'text-white/40 group-hover:text-white/70')} />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 text-left whitespace-nowrap">
                          {label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {!collapsed && (
                      <ChevronDown size={14} style={{ color: 'rgba(255,255,255,0.3)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    )}
                  </button>

                  <AnimatePresence>
                    {open && !collapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="ml-4 mt-1 space-y-0.5 border-l" style={{ borderColor: 'rgba(255,255,255,0.08)', paddingLeft: '12px' }}>
                          {sub.map(s => {
                            const subActive = location.pathname === s.to
                            return (
                              <NavLink
                                key={s.to}
                                to={s.to}
                                className="flex items-center gap-3 rounded-xl text-xs font-semibold transition-all duration-200"
                                style={{
                                  height: '38px',
                                  padding: '0 12px',
                                  color: subActive ? '#fff' : 'rgba(255,255,255,0.45)',
                                  background: subActive ? 'rgba(115,83,246,0.2)' : 'transparent',
                                }}
                                onMouseEnter={e => { if (!subActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
                                onMouseLeave={e => { if (!subActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                              >
                                <s.icon size={14} style={{ color: subActive ? s.color : 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
                                {s.label}
                              </NavLink>
                            )
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            }

            return (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className={cn(
                  'relative flex items-center gap-4 rounded-xl text-sm font-semibold transition-all duration-200 group',
                  active ? 'text-white' : 'text-white/50 hover:text-white/90'
                )}
                style={{
                  height: '48px',
                  paddingLeft: active ? '17px' : '20px',
                  paddingRight: '20px',
                  background: active ? 'rgba(115,83,246,0.15)' : 'transparent',
                  borderLeft: active ? '4px solid #7353F6' : '4px solid transparent',
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <Icon size={19} className={cn('shrink-0 transition-colors', active ? 'text-[#A88BFF]' : 'text-white/40 group-hover:text-white/70')} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }} className="flex-1 whitespace-nowrap">
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {!collapsed && badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: 'linear-gradient(135deg,#7353F6,#00C0FF)', color: '#fff' }}>
                    {badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 pb-6" style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '20px' }}>
          {!collapsed && (
            <div className="px-4 py-3 rounded-xl mb-3" style={{ background: 'rgba(115,83,246,0.1)', border: '1px solid rgba(115,83,246,0.18)' }}>
              <p className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>Version</p>
              <p className="text-sm font-bold mt-0.5" style={{ color: '#A88BFF' }}>v1.0.0 — GPT-4o</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-4 w-full rounded-xl text-sm font-semibold transition-all duration-200"
            style={{ height: '44px', paddingLeft: '20px', paddingRight: '20px', color: 'rgba(255,255,255,0.35)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.color = '#fff' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.35)' }}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Collapse sidebar
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* ── Mobile Bottom Nav ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex"
        style={{ background: '#2C2C2C', borderTop: '1px solid rgba(255,255,255,0.08)', paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
      >
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = to === '/dashboard' ? location.pathname === '/dashboard' : location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to === '/generate' ? '/generate/code' : to}
              className={cn(
                'flex-1 flex flex-col items-center gap-1.5 py-3.5 text-xs font-semibold transition-colors',
                active ? 'text-[#A88BFF]' : 'text-white/40'
              )}
            >
              <Icon size={22} />
              <span>{label.split(' ')[0]}</span>
            </NavLink>
          )
        })}
      </nav>
    </>
  )
}
