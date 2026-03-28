export interface ApiDetails {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  url: string
  headers: Record<string, string>
  body: Record<string, unknown>
}

export type InputType = 'code' | 'api' | 'user_story' | 'pseudocode'
export type Language =
  | 'python' | 'javascript' | 'typescript' | 'java'
  | 'node' | 'html' | 'css' | 'json'
  | 'cpp' | 'csharp' | 'go' | 'ruby' | 'php'
  | 'auto'  // triggers server-side auto-detection
  | 'js' | 'ts' // legacy aliases

export interface GenerateRequest {
  type: InputType
  content: string
  language: Language
  apiDetails?: ApiDetails
}

export interface TestCase {
  id: string
  name: string
  category: 'positive' | 'negative' | 'edge' | 'boundary'
  description: string
  why?: string | null
  input?: unknown
  expected_output?: unknown
  assertions: string[]
  // Professional QA fields
  title?: string | null
  preconditions?: string[]
  steps?: string[]
  expected_result?: string | null
}

export interface CoverageScore {
  score: number
  covered: string[]
  missing: string[]
}

export interface TestRunResult {
  name: string
  status: 'pass' | 'fail' | 'error'
  input?: unknown
  expected?: unknown
  actual?: unknown
  error?: string | null
  reason?: string | null
}

export interface RunTestResponse {
  passed: number
  failed: number
  total: number
  results: TestRunResult[]
  coverage?: CoverageScore | null
  intelligence?: IntelligenceReport | null
}

// ── Intelligence Engine types ─────────────────────────────────

export interface FailurePattern {
  label: string
  count: number
  examples: string[]
}

export interface BugReport {
  root_cause: string
  patterns: FailurePattern[]
  fix_suggestion: string
  dominant_exception?: string | null
  affected_inputs: string[]
}

export interface FixSuggestion {
  test_name: string
  issue: string
  fix_code: string
  bug_category: string
}

export interface MissingScenario {
  description: string
  recommended_input: string
}

export interface CoverageReport {
  score: number
  grade: string
  covered_dimensions: string[]
  missing_scenarios: MissingScenario[]
  score_breakdown: Record<string, number>
  summary: string
}

export interface SecurityFinding {
  vulnerability: string
  payload: string
  risk: string
  fix: string
}

export interface IntelligenceReport {
  bug_report?: BugReport | null
  fix_suggestions: FixSuggestion[]
  coverage_report?: CoverageReport | null
  security_findings: SecurityFinding[]
  mode_summary?: string | null
  injected_test_count: number
}

export interface ValidationInfo {
  had_errors: boolean
  error?: string | null
  error_detail?: string | null
  fix?: string | null
  corrected?: string | null
  warnings: string[]
}

export interface GenerateResponse {
  testCases: TestCase[]
  executableTests: string
  language: Language
  framework: string
  detected_language?: string | null
  summary: {
    total: number
    positive: number
    negative: number
    edge: number
    boundary: number
  }
  coverage?: CoverageScore | null
  validation?: ValidationInfo | null
  enhanced_code?: string | null
  improvements?: string[]
}

export interface HistoryEntry {
  id: string
  type: InputType
  language: Language
  content_preview: string
  input_content: string | null
  output_result: GenerateResponse | null
  test_count: number
  created_at: string
}

export interface HistoryPage {
  items: HistoryEntry[]
  total: number
  page: number
  pages: number
}

// ── Project Upload ────────────────────────────────────────────
export interface ProjectFile {
  fileName: string
  extension: string
  size: number
  lineCount: number
  functions: string[]
  classes: string[]
  content: string
}

export interface SkippedFile {
  name: string
  reason: string
}

export interface ProjectSummary {
  totalFiles: number
  skippedFiles: number
  totalFunctions: number
  totalClasses: number
}

export interface ParsedProject {
  files: ProjectFile[]
  skipped: SkippedFile[]
  summary: ProjectSummary
}

// Tree node for file explorer
export interface TreeNode {
  name: string
  path: string          // full path e.g. "src/utils/helper.py"
  type: 'file' | 'dir'
  children?: TreeNode[]
  file?: ProjectFile    // only for type==='file'
}

// Per-file result from bulk generation
export interface FileTestResult {
  fileName: string
  result: GenerateResponse | null
  error: string | null
}

// ── API Intelligence ──────────────────────────────────────────
export interface ApiErrorCase {
  statusCode: number
  scenario: string
  requestBody: Record<string, unknown>
  response: Record<string, unknown>
}

export interface ApiAnalysis {
  successResponse: { statusCode: number; body: Record<string, unknown> }
  errorCases: ApiErrorCase[]
  testCases: TestCase[]
  executableTests: string
  language: Language
  summary: { total: number; positive: number; negative: number; edge: number; boundary: number }
}

export interface MockApiResponse {
  statusCode: number
  body: Record<string, unknown>
  headers: Record<string, string>
}

export interface CompareResult {
  provider: string
  label: string
  badge: string
  available: boolean
  elapsed_ms: number
  test_count: number
  result: GenerateResponse | null
  error: string | null
}

export interface UiTestResponse {
  testCases: TestCase[]
  executableTests: string
  language: string
  framework: string
  summary: { total: number; positive: number; negative: number; edge: number; boundary: number }
  ui_elements: string[]
  page_description: string
}
