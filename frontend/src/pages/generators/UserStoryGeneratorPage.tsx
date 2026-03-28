import { useState, useEffect } from 'react'
import { FileText, Lightbulb } from 'lucide-react'
import GeneratorLayout from '../../components/panels/GeneratorLayout'
import { useAppStore } from '../../store/appStore'
import type { GenerateResponse } from '../../types'

const EXAMPLE = `As a registered user, I want to reset my password so that I can regain access to my account.

Acceptance Criteria:
- User can request a password reset by entering their email address
- System sends a reset link to the provided email if it exists
- Reset link expires after 24 hours
- User can set a new password using the reset link
- New password must be at least 8 characters and contain a number
- User is redirected to login page after successful password reset`

interface Props {
  preloadResult?: GenerateResponse | null
}

export default function UserStoryGeneratorPage({ preloadResult }: Props) {
  return (
    <GeneratorLayout
      inputType="user_story"
      title="User Story Generator"
      subtitle="Convert acceptance criteria into executable test suites"
      icon={<FileText size={20} />}
      accentColor="#A88BFF"
      accentBg="#EBE4FF"
      preloadResult={preloadResult}
    >
      {({ applyFix, onFixApplied, onGenerate, onContentChange }) => (
        <StoryInput applyFix={applyFix} onFixApplied={onFixApplied} onGenerate={onGenerate} onContentChange={onContentChange} />
      )}
    </GeneratorLayout>
  )
}

function StoryInput({ applyFix, onFixApplied, onGenerate, onContentChange }: {
  applyFix: string | null
  onFixApplied: () => void
  onGenerate: (content: string) => void
  onContentChange: (content: string) => void
}) {
  const { lastInputs, setLastInput } = useAppStore()
  const [story, setStory] = useState(lastInputs['user_story'] ?? '')

  const handleChange = (val: string) => {
    setStory(val)
    onContentChange(val)
  }

  useEffect(() => {
    if (!applyFix) return
    setStory(applyFix)
    onFixApplied()
  }, [applyFix])

  const submit = () => {
    const value = story || EXAMPLE
    setLastInput('user_story', value)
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
  }, [story])

  return (
    <div className="flex flex-col gap-4 h-full" style={{ padding: '20px 24px' }}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium" style={{ color: '#888' }}>
          Paste a user story or requirements — AI extracts acceptance criteria and generates tests.
        </p>
        <button
          onClick={() => setStory(EXAMPLE)}
          className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-2xl shrink-0 transition-all"
          style={{ background: '#EBE4FF', color: '#7353F6', border: '1px solid rgba(168,139,255,0.3)' }}
        >
          <Lightbulb size={12} /> Example
        </button>
      </div>
      <textarea
        value={story}
        onChange={e => handleChange(e.target.value)}
        placeholder={EXAMPLE}
        className="flex-1 textarea-base text-sm leading-relaxed"
        style={{ minHeight: '400px', resize: 'none' }}
      />
    </div>
  )
}
