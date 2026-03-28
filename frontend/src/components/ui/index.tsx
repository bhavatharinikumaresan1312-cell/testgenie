import { cn } from '../../lib/utils'

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border', className)}
      style={{ background: '#EBE4FF', color: '#7353F6', borderColor: 'rgba(115,83,246,0.25)' }}
    >
      {children}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px', className)} style={{ background: '#EBEBEB' }} />
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd
      className="inline-flex items-center px-1.5 py-0.5 rounded-md text-xs font-mono"
      style={{ background: '#EBEBEB', border: '1px solid #D5D5D5', color: '#888' }}
    >
      {children}
    </kbd>
  )
}
