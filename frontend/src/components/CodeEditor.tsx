import Editor from '@monaco-editor/react'

interface Props {
  value: string
  onChange: (val: string) => void
  language?: string
  height?: string
  readOnly?: boolean
}

export default function CodeEditor({ value, onChange, language = 'python', height = '100%', readOnly = false }: Props) {
  // Normalise language to Monaco-supported identifiers
  const monacoLang = (
    language === 'js'   ? 'javascript' :
    language === 'ts'   ? 'typescript' :
    language === 'node' ? 'javascript' :
    language === 'auto' ? 'python' :
    language === 'cpp'  ? 'cpp' :
    language === 'csharp' ? 'csharp' :
    language
  )

  return (
    <div className="rounded-xl overflow-hidden border border-white/8 h-full">
      <Editor
        height={height}
        language={monacoLang}
        value={value ?? ''}
        onChange={v => onChange(v ?? '')}
        theme="vs-dark"
        options={{
          fontSize: 12.5,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          fontLigatures: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          padding: { top: 14, bottom: 14 },
          readOnly,
          lineNumbers: 'on',
          renderLineHighlight: readOnly ? 'none' : 'line',
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 },
          lineDecorationsWidth: 8,
          glyphMargin: false,
          folding: true,
          wordWrap: 'off',
        }}
      />
    </div>
  )
}
