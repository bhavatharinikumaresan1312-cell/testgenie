export type AIProvider = 'openai' | 'grok' | 'claude'

export interface AIModelOption {
  provider: AIProvider
  model: string
  label: string
  family: string
  badge: string
  description: string
}

export const AI_MODEL_OPTIONS: AIModelOption[] = [
  {
    provider: 'openai',
    model: 'gpt-4o',
    label: 'GPT-4o',
    family: 'OpenAI',
    badge: 'Balanced',
    description: 'Strong general-purpose reasoning and generation.',
  },
  {
    provider: 'grok',
    model: 'grok-2-latest',
    label: 'Grok',
    family: 'xAI',
    badge: 'Fast',
    description: 'Good for quick iterations and broad exploratory output.',
  },
  {
    provider: 'claude',
    model: 'claude-3-5-sonnet-latest',
    label: 'Claude',
    family: 'Anthropic',
    badge: 'Detailed',
    description: 'Great for long-form structured output and careful phrasing.',
  },
]

export function getModelOption(provider: string, model?: string): AIModelOption {
  return (
    AI_MODEL_OPTIONS.find((option) => option.provider === provider && (!model || option.model === model))
    ?? AI_MODEL_OPTIONS.find((option) => option.provider === provider)
    ?? AI_MODEL_OPTIONS[0]
  )
}

export function getModelOptionByValue(value: string): AIModelOption {
  return (
    AI_MODEL_OPTIONS.find((option) => option.model === value || option.provider === value || option.label === value)
    ?? AI_MODEL_OPTIONS[0]
  )
}

export function getProviderDisplayName(provider: string, model?: string): string {
  const option = getModelOption(provider, model)
  return option.label
}
