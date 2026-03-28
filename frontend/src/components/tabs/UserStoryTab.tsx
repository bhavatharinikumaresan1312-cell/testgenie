interface Props {
  value: string
  onChange: (v: string) => void
}

const PLACEHOLDER = `As a registered user, I want to be able to reset my password so that I can regain access to my account if I forget it.

Acceptance Criteria:
- User can request a password reset by entering their email address
- System sends a reset link to the provided email if it exists in the database
- Reset link expires after 24 hours
- User can set a new password using the reset link
- New password must be at least 8 characters and contain a number
- User is redirected to login page after successful password reset`

export default function UserStoryTab({ value, onChange }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-400">
        Paste a user story or requirement — the AI will extract acceptance criteria and generate test cases.
      </p>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={12}
        placeholder={PLACEHOLDER}
        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 resize-none leading-relaxed font-sans"
      />
    </div>
  )
}
