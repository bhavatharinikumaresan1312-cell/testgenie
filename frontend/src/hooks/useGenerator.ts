import { useState, useCallback, useRef } from 'react'
import type { GenerateRequest, GenerateResponse, Language } from '../types'
import { generateTests } from '../services/api'
import { MOCK_RESPONSE } from '../services/mockData'
import { useAppStore } from '../store/appStore'
import { getProviderDisplayName } from '../lib/aiModels'

export function useGenerator() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GenerateResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const { addNotification, addHistory, settings } = useAppStore()

  const generate = useCallback(async (req: GenerateRequest, useMock?: boolean) => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)

    const shouldMock = useMock ?? settings.useMock

    if (shouldMock) {
      await new Promise((resolve) => setTimeout(resolve, 900))
      const data = MOCK_RESPONSE(req.language as Language)
      setResult(data)
      setLoading(false)
      addHistory({
        type: req.type,
        language: req.language,
        content_preview: req.content.slice(0, 120),
        test_count: data.summary.total,
        result: data,
      })
      addNotification({
        type: 'success',
        title: 'Tests generated successfully',
        message: `${data.summary.total} test cases generated (mock mode)`,
      })
      return
    }

    try {
      const data = await generateTests({ ...req, provider: settings.aiProvider })
      setResult(data)
      addHistory({
        type: req.type,
        language: req.language,
        content_preview: req.content.slice(0, 120),
        test_count: data.summary.total,
        result: data,
      })

      const providerLabel = getProviderDisplayName(
        settings.aiProvider,
        settings.selectedModel || settings.openaiModel,
      )
      const validationMsg = data.validation?.had_errors && data.validation?.corrected
        ? 'Issues detected and auto-fixed - tests generated from corrected input'
        : `${data.summary.total} test cases generated using ${providerLabel}`

      addNotification({
        type: data.validation?.had_errors ? 'info' : 'success',
        title: data.validation?.had_errors ? 'Issues fixed & tests generated' : 'Tests generated successfully',
        message: validationMsg,
      })
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === 'CanceledError') return
      type AxiosErr = { response?: { data?: { detail?: string } } }
      const detail = (e as AxiosErr)?.response?.data?.detail
      const msg = detail ?? (e instanceof Error ? e.message : 'Generation failed')
      setError(msg)
      addNotification({ type: 'error', title: 'Generation failed', message: msg })
    } finally {
      setLoading(false)
    }
  }, [settings, addNotification, addHistory])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { loading, result, error, generate, reset }
}
