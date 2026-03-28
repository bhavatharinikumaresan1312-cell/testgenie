import CodeEditor from '../CodeEditor'
import type { Language } from '../../types'

interface Props {
  code: string
  onChange: (v: string) => void
  language: Language
}

const placeholders: Partial<Record<Language, string>> = {
  python: `def calculate_discount(price: float, discount: float) -> float:
    if price < 0 or discount < 0 or discount > 100:
        raise ValueError("Invalid input")
    return price * (1 - discount / 100)`,
  java: `public double calculateDiscount(double price, double discount) {
    if (price < 0 || discount < 0 || discount > 100)
        throw new IllegalArgumentException("Invalid input");
    return price * (1 - discount / 100);
}`,
  js: `function calculateDiscount(price, discount) {
  if (price < 0 || discount < 0 || discount > 100)
    throw new Error('Invalid input');
  return price * (1 - discount / 100);
}`,
}

export default function CodeTab({ code, onChange, language }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-400">
        Paste your function or class — the AI will analyze logic and generate comprehensive tests.
      </p>
      <CodeEditor
        value={code || placeholders[language] || placeholders.python || ''}
        onChange={onChange}
        language={language}
        height="300px"
      />
    </div>
  )
}
