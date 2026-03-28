import { useState } from 'react'
import type { ApiDetails } from '../../types'

interface Props {
  apiDetails: ApiDetails
  onChange: (d: ApiDetails) => void
  description: string
  onDescriptionChange: (v: string) => void
}

const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const
const methodColor: Record<string, string> = {
  GET: 'text-emerald-400',
  POST: 'text-sky-400',
  PUT: 'text-amber-400',
  DELETE: 'text-red-400',
  PATCH: 'text-purple-400',
}

export default function ApiTab({ apiDetails, onChange, description, onDescriptionChange }: Props) {
  const [headersText, setHeadersText] = useState(JSON.stringify(apiDetails.headers, null, 2))
  const [bodyText, setBodyText] = useState(JSON.stringify(apiDetails.body, null, 2))
  const [headersError, setHeadersError] = useState('')
  const [bodyError, setBodyError] = useState('')

  const parseJSON = (text: string, field: 'headers' | 'body', setError: (e: string) => void) => {
    try {
      const parsed = JSON.parse(text)
      onChange({ ...apiDetails, [field]: parsed })
      setError('')
    } catch {
      setError('Invalid JSON')
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">Enter your API endpoint details to generate comprehensive test cases.</p>

      {/* Method + URL */}
      <div className="flex gap-2">
        <select
          value={apiDetails.method}
          onChange={e => onChange({ ...apiDetails, method: e.target.value as ApiDetails['method'] })}
          className={`px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-mono font-bold ${methodColor[apiDetails.method]} focus:outline-none focus:border-indigo-500/50`}
        >
          {METHODS.map(m => (
            <option key={m} value={m} className="bg-slate-900 text-white">{m}</option>
          ))}
        </select>
        <input
          type="text"
          value={apiDetails.url}
          onChange={e => onChange({ ...apiDetails, url: e.target.value })}
          placeholder="https://api.example.com/users"
          className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 font-mono"
        />
      </div>

      {/* Headers */}
      <div>
        <label className="text-xs text-slate-500 uppercase tracking-wider mb-1.5 block">
          Headers (JSON) {headersError && <span className="text-red-400 ml-2 normal-case">{headersError}</span>}
        </label>
        <textarea
          value={headersText}
          onChange={e => { setHeadersText(e.target.value); parseJSON(e.target.value, 'headers', setHeadersError) }}
          rows={3}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 resize-none"
          placeholder='{"Authorization": "Bearer <token>", "Content-Type": "application/json"}'
        />
      </div>

      {/* Body */}
      <div>
        <label className="text-xs text-slate-500 uppercase tracking-wider mb-1.5 block">
          Request Body Schema (JSON) {bodyError && <span className="text-red-400 ml-2 normal-case">{bodyError}</span>}
        </label>
        <textarea
          value={bodyText}
          onChange={e => { setBodyText(e.target.value); parseJSON(e.target.value, 'body', setBodyError) }}
          rows={5}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 resize-none"
          placeholder='{"name": "string", "email": "string", "age": "number"}'
        />
      </div>

      {/* Description */}
      <div>
        <label className="text-xs text-slate-500 uppercase tracking-wider mb-1.5 block">Additional Context (optional)</label>
        <textarea
          value={description}
          onChange={e => onDescriptionChange(e.target.value)}
          rows={2}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 resize-none"
          placeholder="Describe authentication requirements, business rules, or constraints..."
        />
      </div>
    </div>
  )
}
