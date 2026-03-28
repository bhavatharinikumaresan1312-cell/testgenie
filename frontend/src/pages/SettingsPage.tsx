import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Save, Eye, EyeOff, RotateCcw, KeyRound, CheckCircle2, Sparkles } from 'lucide-react'
import Topbar from '../components/sidebar/Topbar'
import { Divider } from '../components/ui/index'
import { useAppStore } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/authApi'
import type { Language } from '../types'
import { AI_MODEL_OPTIONS, getModelOptionByValue } from '../lib/aiModels'

const SECTION = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
  <div
    className="rounded-[28px] overflow-hidden"
    style={{
      background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%)',
      border: '1px solid rgba(115,83,246,0.14)',
      boxShadow: '0 18px 48px rgba(44,44,44,0.08)',
    }}
  >
    <div
      style={{
        padding: '24px 32px',
        borderBottom: '1px solid rgba(115,83,246,0.1)',
        background: 'linear-gradient(135deg, rgba(115,83,246,0.08) 0%, rgba(0,192,255,0.06) 100%)',
      }}
    >
      <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '24px', color: '#2C2C2C', letterSpacing: '0.08em' }}>{title}</h3>
      {desc && <p className="text-sm md:text-base font-medium mt-1" style={{ color: '#555' }}>{desc}</p>}
    </div>
    <div style={{ padding: '28px 32px' }} className="space-y-6">{children}</div>
  </div>
)

const Field = ({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-8 flex-wrap">
    <div className="flex-1 min-w-[220px]">
      <p className="text-base font-bold" style={{ color: '#2C2C2C' }}>{label}</p>
      {desc && <p className="text-sm font-medium mt-1 leading-relaxed" style={{ color: '#5F5F6B' }}>{desc}</p>}
    </div>
    <div className="shrink-0 max-w-full">{children}</div>
  </div>
)

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="relative w-12 h-7 rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7353F6]/40"
    style={{ background: checked ? 'linear-gradient(135deg,#7353F6,#00C0FF)' : '#D7D8E0' }}
  >
    <span
      className="absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200"
      style={{ transform: checked ? 'translateX(23px)' : 'translateX(2px)' }}
    />
  </button>
)

const selectClass = 'agentica-select min-w-[240px]'

export default function SettingsPage() {
  const { settings, updateSettings } = useAppStore()
  const { user, token } = useAuth()
  const [showKey, setShowKey] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)

  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [pwBusy, setPwBusy] = useState(false)

  const hasPassword = user?.has_password ?? false
  const isGoogleOnly = user?.provider === 'google' && !hasPassword

  const selectedOption = useMemo(
    () => getModelOptionByValue(settings.selectedModel || settings.openaiModel || settings.aiProvider),
    [settings.selectedModel, settings.openaiModel, settings.aiProvider],
  )

  const pwRules = [
    { label: 'At least 8 characters', ok: newPw.length >= 8 },
    { label: 'Contains a number', ok: /\d/.test(newPw) },
    { label: 'Passwords match', ok: newPw === confirmPw && confirmPw.length > 0 },
  ]
  const pwValid = pwRules.every((rule) => rule.ok) && (hasPassword ? currentPw.length > 0 : true)

  const handleModelChange = (value: string) => {
    const option = getModelOptionByValue(value)
    updateSettings({
      aiProvider: option.provider,
      selectedModel: option.model,
      openaiModel: option.model,
    })
  }

  const handleSetPassword = async () => {
    if (!pwValid || !token) return
    setPwBusy(true)
    try {
      await authApi.setPassword(token, newPw, hasPassword ? currentPw : undefined)
      toast.success(hasPassword ? 'Password updated successfully' : 'Password set - you can now log in with email too')
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to update password')
    } finally {
      setPwBusy(false)
    }
  }

  const handleSave = () => {
    setSaved(true)
    toast.success('Settings saved', { description: 'Your preferences have been updated.' })
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    updateSettings({
      useMock: false,
      defaultLanguage: 'python',
      maxTestCases: 10,
      editorFontSize: 13,
      aiProvider: 'openai',
      selectedModel: 'gpt-4o',
      openaiModel: 'gpt-4o',
    })
    toast.info('Settings reset to defaults')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Settings" subtitle="Configure your workspace and AI preferences" />

      <div className="flex-1 overflow-y-auto pb-24 md:pb-10" style={{ background: 'linear-gradient(180deg, #F6F4FF 0%, #F4F4F6 42%, #EEF9FF 100%)' }}>
        <div style={{ maxWidth: '980px', margin: '0 auto', padding: '40px' }} className="space-y-6">
          <SECTION title="AI Engine" desc="Choose the model family used for generation and keep demo mode available for quick checks.">
            <Field label="OpenAI API Key" desc="Stored in backend .env - required for real OpenAI generation.">
              <div className="flex items-center gap-2 max-w-full">
                <div className="relative max-w-full">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-proj-••••••••"
                    className="w-72 max-w-full pl-4 pr-10 rounded-2xl text-sm font-mono focus:outline-none transition-all input-base"
                  />
                  <button
                    onClick={() => setShowKey((state) => !state)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#8B8C95' }}
                  >
                    {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </Field>

            <Divider />

            <Field label="AI Model" desc="Select GPT-4o, Grok, or Claude. The backend request provider is updated automatically.">
              <div className="space-y-3">
                <select
                  value={selectedOption.model}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className={selectClass}
                >
                  {AI_MODEL_OPTIONS.map((option) => (
                    <option key={option.model} value={option.model}>
                      {option.label} · {option.family}
                    </option>
                  ))}
                </select>
                <div
                  className="rounded-2xl p-4 max-w-[360px]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(115,83,246,0.08) 0%, rgba(0,192,255,0.08) 100%)',
                    border: '1px solid rgba(115,83,246,0.16)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles size={14} style={{ color: '#7353F6' }} />
                    <span className="text-sm font-bold" style={{ color: '#2C2C2C' }}>{selectedOption.label}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#FFFFFF', color: '#7353F6' }}>
                      {selectedOption.badge}
                    </span>
                  </div>
                  <p className="text-sm font-medium leading-relaxed" style={{ color: '#555' }}>{selectedOption.description}</p>
                </div>
              </div>
            </Field>

            <Divider />

            <Field label="Use Mock Data" desc="Return instant demo responses without calling an external model provider.">
              <Toggle checked={settings.useMock} onChange={(value) => updateSettings({ useMock: value })} />
            </Field>
          </SECTION>

          <SECTION title="Output" desc="Default settings for generated test suites and downloadable artifacts.">
            <Field label="Default Language" desc="Framework used when generating tests.">
              <select
                value={settings.defaultLanguage}
                onChange={(e) => updateSettings({ defaultLanguage: e.target.value as Language })}
                className={selectClass}
              >
                <option value="python">Python (Pytest)</option>
                <option value="java">Java (JUnit 5)</option>
                <option value="js">JavaScript (Jest)</option>
              </select>
            </Field>

            <Divider />

            <Field label="Max Test Cases" desc="Maximum number of test cases to generate per request (3-30).">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={3}
                  max={30}
                  value={settings.maxTestCases}
                  onChange={(e) => updateSettings({ maxTestCases: Number(e.target.value) })}
                  className="w-36"
                  style={{ accentColor: '#7353F6' }}
                />
                <span className="text-sm font-bold w-6 text-center" style={{ color: '#7353F6' }}>{settings.maxTestCases}</span>
              </div>
            </Field>
          </SECTION>

          <SECTION title="Editor" desc="Code editor preferences for readability and accessibility.">
            <Field label="Font Size" desc="Editor font size in pixels (10-20).">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={10}
                  max={20}
                  value={settings.editorFontSize}
                  onChange={(e) => updateSettings({ editorFontSize: Number(e.target.value) })}
                  className="w-36"
                  style={{ accentColor: '#7353F6' }}
                />
                <span className="text-sm font-bold w-10 text-center" style={{ color: '#7353F6' }}>{settings.editorFontSize}px</span>
              </div>
            </Field>
          </SECTION>

          <SECTION title="Password & Security" desc={isGoogleOnly ? 'Set a password to also log in with email and password.' : 'Change your account password.'}>
            {isGoogleOnly && (
              <div className="flex items-center gap-3 rounded-2xl p-4" style={{ background: '#F2EEFF', border: '1px solid rgba(115,83,246,0.18)' }}>
                <KeyRound size={16} style={{ color: '#7353F6', flexShrink: 0 }} />
                <p className="text-sm font-medium" style={{ color: '#4A3AA2' }}>
                  Your account uses <strong>Google Sign-In</strong>. Set a password below to also log in with email and password.
                </p>
              </div>
            )}

            {hasPassword && (
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: '#2C2C2C' }}>Current Password</label>
                <div className="relative" style={{ maxWidth: '360px' }}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full input-base"
                    style={{ height: '48px', paddingRight: '44px' }}
                  />
                  <button type="button" onClick={() => setShowPw((state) => !state)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#8B8C95' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold mb-2" style={{ color: '#2C2C2C' }}>{hasPassword ? 'New Password' : 'Password'}</label>
              <div className="relative" style={{ maxWidth: '360px' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full input-base"
                  style={{ height: '48px', paddingRight: '44px' }}
                />
                <button type="button" onClick={() => setShowPw((state) => !state)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#8B8C95' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2" style={{ color: '#2C2C2C' }}>Confirm Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Repeat password"
                className="input-base"
                style={{ height: '48px', maxWidth: '360px', display: 'block' }}
              />
            </div>

            {newPw.length > 0 && (
              <div className="space-y-1.5">
                {pwRules.map((rule) => (
                  <div key={rule.label} className="flex items-center gap-2">
                    <CheckCircle2 size={14} style={{ color: rule.ok ? '#16a34a' : '#C6C8D1', flexShrink: 0 }} />
                    <span className="text-xs font-medium" style={{ color: rule.ok ? '#166534' : '#8B8C95' }}>{rule.label}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleSetPassword}
              disabled={!pwValid || pwBusy}
              className="btn-gradient flex items-center gap-2 rounded-2xl font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              style={{ height: '48px', padding: '0 28px' }}
            >
              <KeyRound size={15} />
              {pwBusy ? 'Saving...' : hasPassword ? 'Update Password' : 'Set Password'}
            </button>
          </SECTION>

          <div className="flex items-center gap-4 pt-2 flex-wrap">
            <button
              onClick={handleSave}
              className="btn-gradient flex items-center gap-2 rounded-2xl font-semibold text-base"
              style={{ height: '52px', padding: '0 32px' }}
            >
              <Save size={17} />
              {saved ? 'Saved!' : 'Save Settings'}
            </button>
            <button
              onClick={handleReset}
              className="agentica-outline-btn flex items-center gap-2 rounded-2xl text-base font-semibold transition-all"
              style={{ height: '52px', padding: '0 28px' }}
            >
              <RotateCcw size={16} />
              Reset Defaults
            </button>
          </div>

          <div
            className="rounded-[24px] p-5"
            style={{
              background: '#FFFFFF',
              border: '1px solid rgba(115,83,246,0.12)',
              boxShadow: '0 12px 30px rgba(44,44,44,0.05)',
            }}
          >
            <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#7353F6' }}>Active Configuration</p>
            <pre className="text-xs font-mono leading-relaxed overflow-x-auto" style={{ color: '#4F5160' }}>
              {JSON.stringify({
                ...settings,
                selectedModel: settings.selectedModel || settings.openaiModel,
                openaiApiKey: apiKey ? '••••••••' : 'not set',
              }, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
