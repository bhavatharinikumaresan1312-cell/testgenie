import { useCallback, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud, FolderOpen, X, FileCode, AlertCircle, Loader2, Folder } from 'lucide-react'
import { uploadProject } from '../../services/api'
import type { ParsedProject } from '../../types'

interface Props {
  onUploaded: (project: ParsedProject) => void
}

function dedup(prev: File[], next: File[]): File[] {
  const keys = new Set(prev.map(f => (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name))
  return [...prev, ...next.filter(f => {
    const key = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name
    return !keys.has(key)
  })]
}

export default function UploadZone({ onUploaded }: Props) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressLabel, setProgressLabel] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [staged, setStaged] = useState<File[]>([])
  const folderInputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onDrop = useCallback((accepted: File[]) => {
    setError(null)
    setStaged(prev => dedup(prev, accepted))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    noClick: true,
  })

  const handleFolderPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setError(null)
    setStaged(prev => dedup(prev, files))
    e.target.value = ''
  }

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setError(null)
    setStaged(prev => dedup(prev, files))
    e.target.value = ''
  }

  const removeFile = (key: string) =>
    setStaged(s => s.filter(f => ((f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name) !== key))

  const handleUpload = async () => {
    if (!staged.length) return
    setUploading(true)
    setError(null)
    setProgress(0)
    setProgressLabel('Uploading files...')
    try {
      const form = new FormData()
      staged.forEach(f => {
        const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name
        form.append('files', f, path)
      })
      setProgressLabel('Analyzing project structure...')
      const result = await uploadProject(staged, (pct) => {
        setProgress(pct)
        setProgressLabel(pct < 100 ? `Uploading... ${pct}%` : 'Analyzing project...')
      })
      onUploaded(result)
      setStaged([])
    } catch (e: unknown) {
      type AxiosErr = { response?: { data?: { detail?: string } } }
      const msg = (e as AxiosErr)?.response?.data?.detail ?? (e instanceof Error ? e.message : 'Upload failed')
      setError(msg)
    } finally {
      setUploading(false)
      setProgressLabel('')
    }
  }

  const folders = new Set<string>()
  staged.forEach(f => {
    const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || ''
    if (rel.includes('/')) folders.add(rel.split('/')[0])
  })

  return (
    <div className="space-y-4">
      {/* Hidden native inputs */}
      <input
        ref={folderInputRef}
        type="file"
        // @ts-expect-error webkitdirectory is non-standard
        webkitdirectory=""
        directory=""
        multiple
        className="hidden"
        onChange={handleFolderPick}
      />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".py,.js,.ts,.java,.json,.zip"
        className="hidden"
        onChange={handleFilePick}
      />

      {/* Drop zone */}
      <div
        {...getRootProps()}
        className="relative rounded-2xl border-2 border-dashed transition-all duration-200"
        style={{
          borderColor: isDragActive ? '#7353F6' : '#D5D5D5',
          background: isDragActive ? '#EBE4FF' : '#FAFAFA',
        }}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
          <motion.div
            animate={{ y: isDragActive ? -4 : 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: '#EBE4FF', border: '1px solid rgba(115,83,246,0.2)' }}
          >
            <UploadCloud size={24} style={{ color: '#7353F6' }} />
          </motion.div>

          <p className="text-base font-bold mb-1" style={{ color: '#231F20' }}>
            {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
          </p>
          <p className="text-sm font-medium mb-5" style={{ color: '#888' }}>
            or use the buttons below to pick files or an entire folder
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.25)' }}
            >
              <Folder size={15} />
              Upload Folder
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{ background: '#FFFFFF', color: '#888', border: '1.5px solid #EBEBEB' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'; (e.currentTarget as HTMLElement).style.color = '#7353F6' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.color = '#888' }}
            >
              <FileCode size={15} />
              Upload Files
            </button>
          </div>

          <p className="text-xs font-medium mt-4" style={{ color: '#ABABAB' }}>
            .py · .js · .ts · .java · .json · .zip — max 10 MB
          </p>
        </div>
      </div>

      {/* Staged files list */}
      <AnimatePresence>
        {staged.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid #EBEBEB', background: '#FFFFFF' }}
            >
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: '1px solid #EBEBEB', background: '#FAFAFA' }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold" style={{ color: '#231F20' }}>
                    {staged.length} file{staged.length !== 1 ? 's' : ''} ready
                  </span>
                  {folders.size > 0 && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-lg font-bold"
                      style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}
                    >
                      {folders.size} folder{folders.size !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setStaged([])}
                  className="text-xs font-semibold transition-colors"
                  style={{ color: '#ABABAB' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#dc2626'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#ABABAB'}
                >
                  Clear all
                </button>
              </div>
              <div className="max-h-52 overflow-y-auto p-2 space-y-0.5">
                {staged.map(f => {
                  const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name
                  return (
                    <div
                      key={rel}
                      className="flex items-center gap-3 px-3 py-2 rounded-xl group transition-colors"
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#F7F7F7'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                    >
                      <FileCode size={13} style={{ color: '#7353F6' }} className="shrink-0" />
                      <span className="text-xs flex-1 truncate font-mono" style={{ color: '#555' }} title={rel}>{rel}</span>
                      <span className="text-[10px] shrink-0 font-medium" style={{ color: '#ABABAB' }}>
                        {(f.size / 1024).toFixed(1)}KB
                      </span>
                      <button
                        onClick={() => removeFile(rel)}
                        className="opacity-0 group-hover:opacity-100 transition-all"
                        style={{ color: '#ABABAB' }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#dc2626'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#ABABAB'}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium"
            style={{ background: '#FEF2F2', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626' }}
          >
            <AlertCircle size={14} />
            {error}
            <button onClick={() => setError(null)} className="ml-auto" style={{ color: 'rgba(220,38,38,0.5)' }}>
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload button + progress */}
      {staged.length > 0 && (
        <div className="space-y-2">
          {uploading && (
            <div className="space-y-1.5">
              <div className="h-2 rounded-full overflow-hidden" style={{ background: '#EBEBEB' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg,#7353F6,#00C0FF)', width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-xs font-medium text-center" style={{ color: '#888' }}>{progressLabel}</p>
            </div>
          )}
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn-gradient w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading
              ? <><Loader2 size={16} className="animate-spin" />{progressLabel}</>
              : <><FolderOpen size={16} />Analyze & Upload ({staged.length} file{staged.length !== 1 ? 's' : ''})</>
            }
          </button>
        </div>
      )}
    </div>
  )
}
