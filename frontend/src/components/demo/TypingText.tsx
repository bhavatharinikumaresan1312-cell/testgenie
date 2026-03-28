import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// ── Hook ──────────────────────────────────────────────────────
export function useTyping(text: string, speed = 18) {
  const [typed, setTyped]     = useState('')
  const [running, setRunning] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }

  const start = (onDone?: () => void) => {
    clear()
    setTyped('')
    setRunning(true)
    text.split('').forEach((_, i) => {
      const t = setTimeout(() => {
        setTyped(text.slice(0, i + 1))
        if (i === text.length - 1) {
          setRunning(false)
          onDone?.()
        }
      }, i * speed)
      timers.current.push(t)
    })
  }

  const reset = () => { clear(); setTyped(''); setRunning(false) }

  useEffect(() => clear, [])

  return { typed, running, start, reset }
}

// ── Shared timer management for demo components ───────────────
export function useDemoTimers() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const schedule = useCallback((fn: () => void, delay: number) => {
    const id = setTimeout(fn, delay)
    timers.current.push(id)
    return id
  }, [])

  const clearAll = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  useEffect(() => clearAll, [])

  return { schedule, clearAll }
}

// ── Blinking cursor ───────────────────────────────────────────
export function Cursor() {
  return (
    <motion.span
      animate={{ opacity: [1, 0] }}
      transition={{ repeat: Infinity, duration: 0.55 }}
      className="inline-block w-[2px] h-[1em] bg-indigo-400 ml-0.5 align-middle rounded-sm"
    />
  )
}
