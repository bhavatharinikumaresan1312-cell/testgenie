import { useState, useEffect } from 'react'
import { Code2, Lightbulb } from 'lucide-react'
import CodeEditor from '../../components/CodeEditor'
import GeneratorLayout from '../../components/panels/GeneratorLayout'
import { useAppStore } from '../../store/appStore'
import type { GenerateResponse, Language } from '../../types'

const EXAMPLES: Partial<Record<Language, string>> = {
  python: `def calculate_discount(price: float, discount: float) -> float:
    if price < 0 or discount < 0 or discount > 100:
        raise ValueError("Invalid input")
    return price * (1 - discount / 100)`,
  java: `public double calculateDiscount(double price, double discount) {
    if (price < 0 || discount < 0 || discount > 100)
        throw new IllegalArgumentException("Invalid input");
    return price * (1 - discount / 100);
}`,
  javascript: `function calculateDiscount(price, discount) {
  if (price < 0 || discount < 0 || discount > 100)
    throw new Error('Invalid input');
  return price * (1 - discount / 100);
}`,
  js: `function calculateDiscount(price, discount) {
  if (price < 0 || discount < 0 || discount > 100)
    throw new Error('Invalid input');
  return price * (1 - discount / 100);
}`,
  typescript: `function calculateDiscount(price: number, discount: number): number {
  if (price < 0 || discount < 0 || discount > 100)
    throw new Error('Invalid input');
  return price * (1 - discount / 100);
}`,
  ts: `function calculateDiscount(price: number, discount: number): number {
  if (price < 0 || discount < 0 || discount > 100)
    throw new Error('Invalid input');
  return price * (1 - discount / 100);
}`,
  node: `function calculateDiscount(price, discount) {
  if (price < 0 || discount < 0 || discount > 100)
    throw new Error('Invalid input');
  return price * (1 - discount / 100);
}`,
  go: `func calculateDiscount(price, discount float64) (float64, error) {
    if price < 0 || discount < 0 || discount > 100 {
        return 0, errors.New("invalid input")
    }
    return price * (1 - discount/100), nil
}`,
  csharp: `public double CalculateDiscount(double price, double discount) {
    if (price < 0 || discount < 0 || discount > 100)
        throw new ArgumentException("Invalid input");
    return price * (1 - discount / 100);
}`,
  ruby: `def calculate_discount(price, discount)
  raise ArgumentError, 'Invalid input' if price < 0 || discount < 0 || discount > 100
  price * (1 - discount / 100.0)
end`,
  php: `function calculateDiscount(float $price, float $discount): float {
    if ($price < 0 || $discount < 0 || $discount > 100)
        throw new InvalidArgumentException('Invalid input');
    return $price * (1 - $discount / 100);
}`,
  cpp: `double calculateDiscount(double price, double discount) {
    if (price < 0 || discount < 0 || discount > 100)
        throw std::invalid_argument("Invalid input");
    return price * (1 - discount / 100);
}`,
}

const DEFAULT_EXAMPLE = EXAMPLES.python!

function getExample(language: Language): string {
  return EXAMPLES[language] ?? EXAMPLES[language.split('-')[0] as Language] ?? DEFAULT_EXAMPLE
}

interface Props {
  preloadResult?: GenerateResponse | null
  rerunInput?: { content: string; language: string } | null
  onRerunConsumed?: () => void
}

export default function CodeGeneratorPage({ preloadResult, rerunInput, onRerunConsumed }: Props) {
  return (
    <GeneratorLayout
      inputType="code"
      title="Code Generator"
      subtitle="Paste a function or class — get comprehensive unit tests instantly"
      icon={<Code2 size={20} />}
      accentColor="#7353F6"
      accentBg="#EBE4FF"
      preloadResult={preloadResult}
      rerunInput={rerunInput}
      onRerunConsumed={onRerunConsumed}
    >
      {({ language, applyFix, onFixApplied, onGenerate, loading, onContentChange }) => (
        <CodeInput
          language={language}
          applyFix={applyFix}
          onFixApplied={onFixApplied}
          onGenerate={onGenerate}
          onContentChange={onContentChange}
          loading={loading}
        />
      )}
    </GeneratorLayout>
  )
}

function CodeInput({ language, applyFix, onFixApplied, onGenerate, onContentChange, loading }: {
  language: Language
  applyFix: string | null
  onFixApplied: () => void
  onGenerate: (content: string) => void
  onContentChange: (content: string) => void
  loading: boolean
}) {
  const { lastInputs, setLastInput } = useAppStore()
  const [code, setCode] = useState(lastInputs['code'] ?? '')

  const example = getExample(language)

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
    const value = code.trim() ? code : example
    setLastInput('code', value)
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
  }, [code, language])

  return (
    <div className="flex flex-col gap-4 h-full" style={{ padding: '20px 24px' }}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium" style={{ color: '#888' }}>
          Paste your function or class — AI analyzes logic and generates comprehensive tests.
        </p>
        <button
          onClick={() => { setCode(example); onContentChange(example) }}
          className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl shrink-0"
          style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(115,83,246,0.2)' }}
        >
          <Lightbulb size={12} /> Example
        </button>
      </div>
      <div className="flex-1" style={{ minHeight: '400px' }}>
        <CodeEditor
          value={code || example}
          onChange={handleChange}
          language={
            language === 'ts' ? 'typescript' :
            language === 'js' ? 'javascript' :
            language === 'auto' ? 'python' :
            language
          }
          height="100%"
        />
      </div>
    </div>
  )
}
