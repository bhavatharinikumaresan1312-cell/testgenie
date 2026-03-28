import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Language } from '../types'

interface Props {
  value: Language
  onChange: (lang: Language) => void
}

const langs: { id: Language; label: string; color: string }[] = [
  { id: 'python', label: 'Python', color: 'text-yellow-400' },
  { id: 'java', label: 'Java', color: 'text-orange-400' },
  { id: 'js', label: 'JavaScript', color: 'text-sky-400' },
]

export default function LanguageSelector({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500 uppercase tracking-wider">Output:</span>
      <div className="flex gap-1 p-1 rounded-lg bg-white/5 border border-white/8">
        {langs.map(l => (
          <button
            key={l.id}
            onClick={() => onChange(l.id)}
            className={`relative px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              value === l.id ? l.color : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {value === l.id && (
              <motion.div
                layoutId="lang-bg"
                className="absolute inset-0 rounded-md bg-white/8"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }}
              />
            )}
            <span className="relative z-10">{l.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
