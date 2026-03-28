import type { ProjectFile, TreeNode } from '../types'

/** Build a VS-Code-style tree from flat file list */
export function buildTree(files: ProjectFile[]): TreeNode[] {
  const root: TreeNode[] = []

  for (const file of files) {
    const parts = file.fileName.replace(/\\/g, '/').split('/')
    let nodes = root

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isLast = i === parts.length - 1
      const path = parts.slice(0, i + 1).join('/')

      if (isLast) {
        nodes.push({ name: part, path, type: 'file', file })
      } else {
        let dir = nodes.find(n => n.type === 'dir' && n.name === part)
        if (!dir) {
          dir = { name: part, path, type: 'dir', children: [] }
          nodes.push(dir)
        }
        nodes = dir.children!
      }
    }
  }

  // Sort: dirs first, then files, both alphabetically
  const sort = (nodes: TreeNode[]): TreeNode[] => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
      return a.name.localeCompare(b.name)
    })
    nodes.forEach(n => { if (n.children) n.children = sort(n.children) })
    return nodes
  }

  return sort(root)
}

const EXT_LANG: Record<string, string> = {
  '.py': 'python', '.js': 'javascript', '.ts': 'typescript',
  '.java': 'java', '.json': 'json', '.md': 'markdown',
}

export function extToMonaco(ext: string): string {
  return EXT_LANG[ext] ?? 'plaintext'
}

const EXT_COLOR: Record<string, string> = {
  '.py':   '#fbbf24',
  '.js':   '#f59e0b',
  '.ts':   '#38bdf8',
  '.java': '#f97316',
  '.json': '#a3e635',
  '.md':   '#94a3b8',
}

export function extColor(ext: string): string {
  return EXT_COLOR[ext] ?? '#94a3b8'
}

const EXT_LABEL: Record<string, string> = {
  '.py': 'PY', '.js': 'JS', '.ts': 'TS',
  '.java': 'JV', '.json': '{}', '.md': 'MD',
}

export function extLabel(ext: string): string {
  return EXT_LABEL[ext] ?? ext.replace('.', '').toUpperCase().slice(0, 2)
}
