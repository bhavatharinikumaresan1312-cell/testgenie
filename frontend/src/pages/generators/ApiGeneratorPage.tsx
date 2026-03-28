import { useState, useEffect } from 'react'
import { Globe, Lightbulb, ChevronDown } from 'lucide-react'
import GeneratorLayout from '../../components/panels/GeneratorLayout'
import { useAppStore } from '../../store/appStore'
import type { ApiDetails, GenerateResponse } from '../../types'

const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const
const METHOD_COLOR: Record<string, string> = {
  GET: '#16a34a', POST: '#0284c7', PUT: '#d97706', DELETE: '#dc2626', PATCH: '#7c3aed',
}

const EXAMPLE: ApiDetails = {
  method: 'POST',
  url: 'https://api.example.com/users',
  headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer <token>' },
  body: { name: 'string', email: 'string', age: 'number' },
}

interface Props {
  preloadResult?: GenerateResponse | null
}

export default function ApiGeneratorPage({ preloadResult }: Props) {
  return (
    <GeneratorLayout
      inputType="api"
      title="API Generator"
      subtitle="Enter your REST endpoint — generate tests for all HTTP scenarios"
      icon={<Globe size={20} />}
      accentColor="#5CC9F5"
      accentBg="#E8F8FE"
      preloadResult={preloadResult}
    >
      {({ onGenerate, onContentChange }) => <ApiInput onGenerate={onGenerate} onContentChange={onContentChange} />}
    </GeneratorLayout>
  )
}

function ApiInput({ onGenerate, onContentChange }: { onGenerate: (content: string, apiDetails: ApiDetails) => void; onContentChange: (c: string) => void }) {
  const { lastInputs, setLastInput } = useAppStore()
  const [api, setApi]             = useState<ApiDetails>(EXAMPLE)
  const [headersText, setHeaders] = useState(JSON.stringify(EXAMPLE.headers, null, 2))
  const [bodyText, setBody]       = useState(JSON.stringify(EXAMPLE.body, null, 2))
  const [context, setContext]     = useState('')

  const parseJson = (text: string, field: 'headers' | 'body') => {
    try { setApi(a => ({ ...a, [field]: JSON.parse(text) })) } catch { /* keep */ }
  }

  const submit = () => {
    const content = `${api.method} ${api.url}`
    setLastInput('api', content)
    onGenerate(content, api)
  }

  useEffect(() => {
    window.addEventListener('generator:submit', submit as EventListener)
    return () => window.removeEventListener('generator:submit', submit as EventListener)
  }, [api])

  const labelClass = "block text-xs font-bold uppercase tracking-widest mb-2"
  const labelStyle = { color: '#ABABAB' }
  const taClass = "w-full textarea-base font-mono text-sm"

  return (
    <div className="space-y-5" style={{ padding: '20px 24px' }}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium" style={{ color: '#888' }}>
          Enter your REST API endpoint to generate comprehensive test cases.
        </p>
        <button
          onClick={() => {
            setApi(EXAMPLE)
            setHeaders(JSON.stringify(EXAMPLE.headers, null, 2))
            setBody(JSON.stringify(EXAMPLE.body, null, 2))
          }}
          className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl shrink-0"
          style={{ background: '#E8F8FE', color: '#5CC9F5', border: '1px solid rgba(92,201,245,0.3)' }}
        >
          <Lightbulb size={12} /> Example
        </button>
      </div>

      {/* Method + URL */}
      <div>
        <label className={labelClass} style={labelStyle}>Endpoint</label>
        <div className="flex gap-3">
          <div className="relative shrink-0">
            <select
              value={api.method}
              onChange={e => setApi(a => ({ ...a, method: e.target.value as ApiDetails['method'] }))}
              className="appearance-none input-base font-mono font-bold text-sm cursor-pointer"
              style={{ color: METHOD_COLOR[api.method], minWidth: '100px', paddingLeft: '14px', paddingRight: '32px' }}
            >
              {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#ABABAB' }} />
          </div>
          <input
            value={api.url}
            onChange={e => setApi(a => ({ ...a, url: e.target.value }))}
            placeholder="https://api.example.com/endpoint"
            className="flex-1 input-base font-mono text-sm"
          />
        </div>
      </div>

      {/* Headers */}
      <div>
        <label className={labelClass} style={labelStyle}>Headers (JSON)</label>
        <textarea
          value={headersText}
          onChange={e => { setHeaders(e.target.value); parseJson(e.target.value, 'headers') }}
          rows={3}
          className={taClass}
        />
      </div>

      {/* Body */}
      <div>
        <label className={labelClass} style={labelStyle}>Request Body Schema (JSON)</label>
        <textarea
          value={bodyText}
          onChange={e => { setBody(e.target.value); parseJson(e.target.value, 'body') }}
          rows={5}
          className={taClass}
        />
      </div>

      {/* Context */}
      <div>
        <label className={labelClass} style={labelStyle}>
          Additional Context <span className="normal-case font-normal">(optional)</span>
        </label>
        <textarea
          value={context}
          onChange={e => setContext(e.target.value)}
          rows={2}
          placeholder="Authentication requirements, rate limits, business rules..."
          className="w-full textarea-base text-sm"
        />
      </div>
    </div>
  )
}
