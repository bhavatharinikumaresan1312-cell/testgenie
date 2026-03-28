import axios from 'axios'
import type { CompareResult, GenerateRequest, GenerateResponse, HistoryPage, ParsedProject, FileTestResult, RunTestResponse, TestCase } from '../types'

const api = axios.create({ baseURL: '/api' })

// Attach JWT token from localStorage on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('testgen_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const generateTests = (req: GenerateRequest & { provider?: string }) =>
  api.post<GenerateResponse>('/generate-tests', req).then(r => r.data)

export const runTests = (code: string, test_cases: TestCase[], language = 'python', mode?: string, executable_tests?: string) =>
  api.post<RunTestResponse>('/run-tests', { code, test_cases, language, mode, executable_tests }).then(r => r.data)

export const compareModels = (req: GenerateRequest) =>
  api.post<{ comparison: Record<string, CompareResult>; language: string }>('/compare-models', req).then(r => r.data)

export const listProviders = () =>
  api.get<Record<string, { label: string; badge: string; available: boolean }>>('/providers').then(r => r.data)

export const fetchHistory = (params: {
  page?: number
  limit?: number
  input_type?: string
  search?: string
} = {}) =>
  api.get<HistoryPage>('/history', { params }).then(r => r.data)

export const deleteHistoryEntry = (id: string) =>
  api.delete(`/history/${id}`)

export const checkHealth = () =>
  api.get('/health').then(r => r.data)

export const detectLanguage = (content: string) =>
  api.post<{ language: string; framework: string; confidence: number }>('/detect-language', { content }).then(r => r.data)

// ── Project upload ────────────────────────────────────────────
export const uploadProject = (files: File[], onProgress?: (pct: number) => void) => {
  const form = new FormData()
  files.forEach(f => form.append('files', f))
  return api.post<ParsedProject>('/upload-project', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100))
    },
  }).then(r => r.data)
}

// ── Generate tests for a single project file ─────────────────
export const generateFileTests = (payload: {
  fileName: string
  content: string
  functions: string[]
  classes: string[]
}) => api.post<GenerateResponse>('/generate-file-tests', payload).then(r => r.data)

// ── Generate tests for all project files ─────────────────────
export const generateAllFileTests = (files: {
  fileName: string
  content: string
  functions: string[]
  classes: string[]
}[]) => api.post<{ results: FileTestResult[] }>('/generate-all-tests', { files }).then(r => r.data.results)

// ── API Intelligence ──────────────────────────────────────────
export const analyzeApi = (payload: {
  method: string; url: string
  body?: Record<string, unknown>
  headers?: Record<string, string>
  language?: string
}) => api.post<import('../types').ApiAnalysis>('/analyze-api', payload).then(r => r.data)

export const getMockResponse = (payload: {
  method: string; url: string
  body?: Record<string, unknown>
  headers?: Record<string, string>
}) => api.post<import('../types').MockApiResponse>('/mock-api', payload).then(r => r.data)

export const generateUiTests = (
  file: File,
  language: string,
  framework: string,
  context: string,
  onProgress?: (pct: number) => void,
) => {
  const form = new FormData()
  form.append('file', file)
  form.append('language', language)
  form.append('framework', framework)
  form.append('context', context)
  return api.post<import('../types').UiTestResponse>('/generate-ui-tests', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => { if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100)) },
  }).then(r => r.data)
}
