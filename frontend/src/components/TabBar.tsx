import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

interface Props {
  tabs: { id: string; label: string; icon: React.ReactNode }[]
  active: string
  onChange: (id: string) => void
}

export default function TabBar({ tabs, active, onChange }: Props) {
  return (
    <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/8 w-fit">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
            active === tab.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'
          )}
        >
          {active === tab.id && (
            <motion.div
              layoutId="tab-bg"
              className="absolute inset-0 rounded-lg bg-indigo-500/20 border border-indigo-500/30"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
            />
          )}
          <span className="relative z-10">{tab.icon}</span>
          <span className="relative z-10">{tab.label}</span>
        </button>
      ))}
    </div>
  )
}
