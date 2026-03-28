import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { FolderOpen, Sparkles, AlertCircle, RotateCcw, Info, Files } from 'lucide-react'
import Topbar from '../components/sidebar/Topbar'
import UploadZone from '../components/project/UploadZone'
import FileExplorer from '../components/project/FileExplorer'
import CodeEditor from '../components/CodeEditor'
import ProjectOutputPanel from '../components/project/ProjectOutputPanel'
import { generateFileTests } from '../services/api'
import { extToMonaco } from '../lib/fileTree'
import { useAppStore } from '../store/appStore'
import type { ParsedProject, ProjectFile, GenerateResponse } from '../types'

type Stage = 'upload' | 'explore'

export default function ProjectPage() {
  const { addNotification, addHistory } = useAppStore()
  const [stage, setStage] = useState<Stage>('upload')
  const [project, setProject] = useState<ParsedProject | null>(null)
  const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null)
  const [result, setResult] = useState<GenerateResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUploaded = useCallback((parsed: ParsedProject) => {
    setProject(parsed)
    setResult(null)
    setError(null)
    setStage('explore')
    const first = parsed.files[0] ?? null
    setSelectedFile(first)
    toast.success('Project analyzed', {
      description: `${parsed.summary.totalFiles} files · ${parsed.summary.totalFunctions} functions · ${parsed.summary.totalClasses} classes`,
    })
    if (parsed.skipped.length > 0) {
      toast.info(`${parsed.skipped.length} file${parsed.skipped.length > 1 ? 's' : ''} skipped`)
    }
  }, [])

  const handleSelectFile = (file: ProjectFile) => {
    setSelectedFile(file)
    setResult(null)
    setError(null)
  }

  const handleGenerate = async () => {
    if (!project) return
    setLoading(true)
    setError(null)

    const target = selectedFile ?? project.files[0]
    if (!target) { toast.error('No files to generate tests for'); setLoading(false); return }
    if (!selectedFile) setSelectedFile(target)

    try {
      const data = await generateFileTests({
        fileName: target.fileName,
        content: target.content,
        functions: target.functions,
        classes: target.classes,
      })
      setResult(data)
      addNotification({ type: 'success', title: 'Tests generated', message: `${data.summary.total} test cases for ${target.fileName}` })
      addHistory({ type: 'code', language: data.language, content_preview: target.fileName, test_count: data.summary.total, result: data })
      toast.success(`${data.summary.total} tests generated for ${target.fileName}`)
    } catch (e: unknown) {
      type AxiosErr = { response?: { data?: { detail?: string } } }
      const msg = (e as AxiosErr)?.response?.data?.detail ?? (e instanceof Error ? e.message : 'Generation failed')
      setError(msg)
      addNotification({ type: 'error', title: 'Generation failed', message: msg })
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setStage('upload')
    setProject(null)
    setSelectedFile(null)
    setResult(null)
    setError(null)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Project Upload" subtitle="Upload files and generate tests instantly" />

      {stage === 'upload' ? (
        <div className="flex-1 overflow-y-auto" style={{ background: '#F4F4F6' }}>
          <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 40px' }} className="space-y-8">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-3">
                <div
                  className="flex items-center justify-center rounded-2xl"
                  style={{ width: '56px', height: '56px', background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
                >
                  <FolderOpen size={24} style={{ color: '#7353F6' }} />
                </div>
                <div>
                  <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '28px', color: '#231F20', letterSpacing: '0.06em' }}>
                    Upload Project
                  </h2>
                  <p className="text-base font-medium mt-1" style={{ color: '#888' }}>Upload files — then click Generate Tests.</p>
                </div>
              </div>
            </motion.div>

            <div
              className="flex items-start gap-3 px-4 py-3 rounded-2xl text-sm"
              style={{ background: '#E8F8FE', border: '1px solid rgba(92,201,245,0.3)' }}
            >
              <Info size={15} className="mt-0.5 shrink-0" style={{ color: '#5CC9F5' }} />
              <div>
                <p className="font-bold" style={{ color: '#0284c7' }}>How it works</p>
                <p className="text-xs mt-0.5 font-medium" style={{ color: '#0284c7', opacity: 0.8 }}>
                  Upload your files → click <strong>Generate Tests</strong> → tests are generated for the first file automatically.
                  You can also click any file in the explorer to switch focus.
                </p>
              </div>
            </div>

            <UploadZone onUploaded={handleUploaded} />
          </div>
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">

          {/* Left: File Explorer */}
          <div
            className="w-72 shrink-0 flex flex-col overflow-hidden"
            style={{ borderRight: '1px solid #EBEBEB', background: '#2C2C2C' }}
          >
            <div
              className="flex items-center justify-between shrink-0"
              style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center gap-2">
                <Files size={13} style={{ color: 'rgba(255,255,255,0.4)' }} />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.5)' }}>Explorer</span>
              </div>
              <button
                onClick={handleReset}
                className="transition-colors"
                style={{ color: 'rgba(255,255,255,0.3)' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#A88BFF'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.3)'}
                title="Upload new project"
              >
                <RotateCcw size={13} />
              </button>
            </div>
            {project && (
              <FileExplorer
                files={project.files}
                selectedPath={selectedFile?.fileName ?? null}
                onSelect={handleSelectFile}
              />
            )}
          </div>

          {/* Center: Code Editor */}
          <div
            className="flex flex-col flex-1 overflow-hidden min-w-0"
            style={{ borderRight: '1px solid #EBEBEB', background: '#FFFFFF' }}
          >
            {/* Editor header */}
            <div
              className="flex items-center justify-between shrink-0"
              style={{ padding: '16px 24px', borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}
            >
              <div className="flex items-center gap-2 min-w-0">
                {selectedFile ? (
                  <>
                    <span className="text-xs font-mono font-semibold truncate" style={{ color: '#231F20' }}>{selectedFile.fileName}</span>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-lg font-mono shrink-0"
                      style={{ background: '#EBEBEB', color: '#888', border: '1px solid #D5D5D5' }}
                    >
                      {selectedFile.lineCount} lines
                    </span>
                    {selectedFile.functions.length > 0 && (
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-lg font-mono shrink-0"
                        style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}
                      >
                        {selectedFile.functions.length} fn
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-xs font-medium" style={{ color: '#888' }}>
                    {project?.files[0]?.fileName ?? 'No files'}
                  </span>
                )}
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !project}
                className="btn-gradient flex items-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                style={{ height: '52px', padding: '0 28px', minWidth: '168px' }}
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <Sparkles size={14} />
                )}
                {loading ? 'Generating...' : 'Generate Tests'}
              </button>
            </div>

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="shrink-0 overflow-hidden"
                >
                  <div
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium"
                    style={{ background: '#FEF2F2', borderBottom: '1px solid rgba(220,38,38,0.2)', color: '#dc2626' }}
                  >
                    <AlertCircle size={14} />
                    {error}
                    <button onClick={() => setError(null)} className="ml-auto text-xs font-semibold" style={{ color: 'rgba(220,38,38,0.6)' }}>
                      Dismiss
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Monaco Editor */}
            <div className="flex-1 overflow-hidden">
              {selectedFile ? (
                <CodeEditor
                  value={selectedFile.content}
                  onChange={() => {}}
                  language={extToMonaco(selectedFile.extension)}
                  height="100%"
                  readOnly
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <div
                    className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
                    style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
                  >
                    <FolderOpen size={26} style={{ color: '#7353F6' }} />
                  </div>
                  <p className="text-base font-bold mb-1" style={{ color: '#231F20' }}>Click Generate Tests</p>
                  <p className="text-sm font-medium" style={{ color: '#888' }}>Or click a file in the explorer to preview it first</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Test Output */}
          <div className="w-[420px] shrink-0 flex flex-col overflow-hidden" style={{ background: '#FFFFFF' }}>
            <div
              className="px-5 py-3 shrink-0"
              style={{ borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}
            >
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#888' }}>Test Output</span>
            </div>
            <ProjectOutputPanel
              result={result}
              loading={loading}
              fileName={selectedFile?.fileName}
            />
          </div>
        </div>
      )}

      {/* Status bar */}
      {stage === 'explore' && project && (
        <div
          className="shrink-0 flex items-center gap-4 px-6 py-2 text-xs font-medium"
          style={{ borderTop: '1px solid #EBEBEB', background: '#FAFAFA', color: '#888' }}
        >
          <span>{project.summary.totalFiles} files</span>
          <span style={{ color: '#D5D5D5' }}>·</span>
          <span>{project.summary.totalFunctions} functions</span>
          <span style={{ color: '#D5D5D5' }}>·</span>
          <span>{project.summary.totalClasses} classes</span>
          {project.summary.skippedFiles > 0 && (
            <><span style={{ color: '#D5D5D5' }}>·</span><span style={{ color: '#d97706' }}>{project.summary.skippedFiles} skipped</span></>
          )}
          {selectedFile && (
            <><span style={{ color: '#D5D5D5' }}>·</span>
            <span style={{ color: '#7353F6' }}>
              Generating for: {selectedFile.fileName}
            </span></>
          )}
        </div>
      )}
    </div>
  )
}
