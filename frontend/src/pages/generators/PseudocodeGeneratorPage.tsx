import { useState, useEffect } from 'react'
import { BrainCircuit, Lightbulb } from 'lucide-react'
import GeneratorLayout from '../../components/panels/GeneratorLayout'
import { useAppStore } from '../../store/appStore'
import type { GenerateResponse } from '../../types'

const EXAMPLE = `FUNCTION findLargestNumber(numbers):
  IF numbers is empty THEN
    RAISE ValueError("List cannot be empty")
  END IF

  SET largest = numbers[0]

  FOR each number IN numbers DO
    IF number > largest THEN
      SET largest = number
    END IF
  END FOR

  RETURN largest
END FUNCTION`

interface Props {
  preloadResult?: GenerateResponse | null
}

export default function PseudocodeGeneratorPage({ preloadResult }: Props) {
  return (
    <GeneratorLayout
      inputType="pseudocode"
      title="Pseudocode Generator"
      subtitle="Convert algorithm logic into structured test cases"
      icon={<BrainCircuit size={20} />}
      accentColor="#00C0FF"
      accentBg="#E8F8FE"
      preloadResult={preloadResult}
    >
      {({ applyFix, onFixApplied, onGenerate, onContentChange }) => (
        <PseudocodeInput applyFix={applyFix} onFixApplied={onFixApplied} onGenerate={onGenerate} onContentChange={onContentChange} />
      )}
    </GeneratorLayout>
  )
}

function PseudocodeInput({ applyFix, onFixApplied, onGenerate, onContentChange }: {
  applyFix: string | null
  onFixApplied: () => void
  onGenerate: (content: string) => void
  onContentChange: (content: string) => void
}) {
  const { lastInputs, setLastInput } = useAppStore()
  const [code, setCode] = useState(lastInputs['pseudocode'] ?? '')

  const handleChange = (val: string) => {
    setCode(val)
    onContentChange(val)
  }

  useEffect(() => {
    if (!applyFix) return
    setCode(applyFix)
    onFixApplied()
  }, [applyFix])

  const submit = () => {
    const value = code || EXAMPLE
    setLastInput('pseudocode', value)
    onGenerate(value)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit() }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('generator:submit', submit as EventListener)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('generator:submit', submit as EventListener)
    }
  }, [code])

  return (
    <div className="flex flex-col gap-4 h-full" style={{ padding: '20px 24px' }}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium" style={{ color: '#888' }}>
          Describe your algorithm in pseudocode — AI converts it into structured test cases.
        </p>
        <button
          onClick={() => setCode(EXAMPLE)}
          className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-2xl shrink-0 transition-all"
          style={{ background: '#E8F8FE', color: '#0284c7', border: '1px solid rgba(0,192,255,0.3)' }}
        >
          <Lightbulb size={12} /> Example
        </button>
      </div>
      <textarea
        value={code}
        onChange={e => handleChange(e.target.value)}
        placeholder={EXAMPLE}
        className="flex-1 textarea-base font-mono text-sm leading-relaxed"
        style={{ minHeight: '400px', resize: 'none' }}
        spellCheck={false}
      />
    </div>
  )
}
