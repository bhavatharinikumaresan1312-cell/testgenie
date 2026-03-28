import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, ChevronDown, Folder, FolderOpen, Search, X } from 'lucide-react'
import { buildTree, extColor, extLabel } from '../../lib/fileTree'
import type { TreeNode, ProjectFile } from '../../types'

interface Props {
  files: ProjectFile[]
  selectedPath: string | null
  onSelect: (file: ProjectFile) => void
}

function FileIcon({ ext }: { ext: string }) {
  return (
    <span
      className="inline-flex items-center justify-center w-5 h-5 rounded text-[9px] font-bold shrink-0"
      style={{ background: `${extColor(ext)}22`, color: extColor(ext), border: `1px solid ${extColor(ext)}40` }}
    >
      {extLabel(ext)}
    </span>
  )
}

function TreeItem({
  node, depth, selectedPath, onSelect, expandedDirs, toggleDir,
}: {
  node: TreeNode
  depth: number
  selectedPath: string | null
  onSelect: (file: ProjectFile) => void
  expandedDirs: Set<string>
  toggleDir: (path: string) => void
}) {
  const isExpanded = expandedDirs.has(node.path)
  const isSelected = node.type === 'file' && selectedPath === node.path
  const indent = depth * 14

  if (node.type === 'dir') {
    return (
      <div>
        <button
          onClick={() => toggleDir(node.path)}
          className="w-full flex items-center gap-2 py-1.5 px-2 rounded-lg text-sm transition-colors"
          style={{
            paddingLeft: `${8 + indent}px`,
            color: 'rgba(255,255,255,0.5)',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.8)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)' }}
        >
          <span className="shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }}>
            {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </span>
          {isExpanded
            ? <FolderOpen size={14} style={{ color: '#A88BFF' }} className="shrink-0" />
            : <Folder size={14} style={{ color: 'rgba(255,255,255,0.35)' }} className="shrink-0" />
          }
          <span className="truncate text-xs font-semibold">{node.name}</span>
        </button>
        <AnimatePresence>
          {isExpanded && node.children && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              {node.children.map(child => (
                <TreeItem
                  key={child.path}
                  node={child}
                  depth={depth + 1}
                  selectedPath={selectedPath}
                  onSelect={onSelect}
                  expandedDirs={expandedDirs}
                  toggleDir={toggleDir}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <button
      onClick={() => node.file && onSelect(node.file)}
      className="w-full flex items-center gap-2 py-1.5 px-2 rounded-lg text-xs transition-all duration-150 group"
      style={{
        paddingLeft: `${8 + indent}px`,
        background: isSelected ? 'rgba(115,83,246,0.2)' : 'transparent',
        borderLeft: isSelected ? '2px solid #7353F6' : '2px solid transparent',
        color: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
      }}
      onMouseEnter={e => { if (!isSelected) { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.8)' } }}
      onMouseLeave={e => { if (!isSelected) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)' } }}
    >
      <FileIcon ext={node.file?.extension ?? ''} />
      <span className="truncate font-mono">{node.name}</span>
      {node.file && node.file.functions.length > 0 && (
        <span className="ml-auto text-[10px] shrink-0 font-bold" style={{ color: '#A88BFF' }}>
          {node.file.functions.length}fn
        </span>
      )}
    </button>
  )
}

export default function FileExplorer({ files, selectedPath, onSelect }: Props) {
  const [search, setSearch] = useState('')
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(() => {
    const dirs = new Set<string>()
    files.forEach(f => {
      const parts = f.fileName.replace(/\\/g, '/').split('/')
      if (parts.length > 1) dirs.add(parts[0])
    })
    return dirs
  })

  const toggleDir = (path: string) =>
    setExpandedDirs(prev => {
      const next = new Set(prev)
      next.has(path) ? next.delete(path) : next.add(path)
      return next
    })

  const filtered = search.trim()
    ? files.filter(f => f.fileName.toLowerCase().includes(search.toLowerCase()))
    : null

  const tree = buildTree(files)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Search */}
      <div className="px-3 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <Search size={12} style={{ color: 'rgba(255,255,255,0.3)' }} className="shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter files..."
            className="flex-1 bg-transparent text-xs focus:outline-none font-medium"
            style={{ color: 'rgba(255,255,255,0.7)', fontFamily: "'Montserrat', sans-serif" }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ color: 'rgba(255,255,255,0.3)' }}>
              <X size={11} />
            </button>
          )}
        </div>
      </div>

      {/* Tree / filtered list */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {filtered ? (
          filtered.length === 0 ? (
            <p className="text-xs text-center py-6 font-medium" style={{ color: 'rgba(255,255,255,0.3)' }}>
              No files match "{search}"
            </p>
          ) : (
            <div className="space-y-0.5">
              {filtered.map(f => (
                <button
                  key={f.fileName}
                  onClick={() => onSelect(f)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-all font-medium"
                  style={{
                    background: selectedPath === f.fileName ? 'rgba(115,83,246,0.2)' : 'transparent',
                    color: selectedPath === f.fileName ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                    borderLeft: selectedPath === f.fileName ? '2px solid #7353F6' : '2px solid transparent',
                  }}
                >
                  <FileIcon ext={f.extension} />
                  <span className="truncate font-mono">{f.fileName}</span>
                </button>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-0.5">
            {tree.map(node => (
              <TreeItem
                key={node.path}
                node={node}
                depth={0}
                selectedPath={selectedPath}
                onSelect={onSelect}
                expandedDirs={expandedDirs}
                toggleDir={toggleDir}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div
        className="px-4 py-2.5 shrink-0 text-[10px] font-semibold"
        style={{ borderTop: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.3)' }}
      >
        {files.length} file{files.length !== 1 ? 's' : ''} · {files.reduce((a, f) => a + f.functions.length, 0)} functions
      </div>
    </div>
  )
}
