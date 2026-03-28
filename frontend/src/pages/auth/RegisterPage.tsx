import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, FlaskConical, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react'
import { useGoogleLogin } from '@react-oauth/google'
import { useAuth } from '../../context/AuthContext'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string ?? ''

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
      <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"/>
    </svg>
  )
}

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'Contains a number',     test: (p: string) => /\d/.test(p) },
]

export default function RegisterPage() {
  const { register, googleLogin, user, loading } = useAuth()
  const navigate = useNavigate()

  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [error,    setError]    = useState('')
  const [busy,     setBusy]     = useState(false)

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }) }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register(name, email, password)
      navigate('/dashboard', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setError('')
      setBusy(true)
      try {
        await googleLogin(tokenResponse.access_token)
        navigate('/dashboard', { replace: true })
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Google sign-up failed')
      } finally {
        setBusy(false)
      }
    },
    onError: () => setError('Google sign-up failed — please try again'),
  })

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #F4F4F6 0%, #EBE4FF 100%)', padding: '40px 20px' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full"
        style={{ maxWidth: '460px' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div
            className="flex items-center justify-center rounded-2xl"
            style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg,#7353F6,#00C0FF)', boxShadow: '0 8px 24px rgba(115,83,246,0.4)' }}
          >
            <FlaskConical size={24} className="text-white" />
          </div>
          <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '26px', color: '#231F20', letterSpacing: '0.08em' }}>
            TestGen AI
          </span>
        </div>

        {/* Card */}
        <div
          className="rounded-3xl"
          style={{ background: '#FFFFFF', border: '1px solid #EBEBEB', boxShadow: '0 8px 48px rgba(0,0,0,0.1)', padding: '40px' }}
        >
          <h1 className="mb-2" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '36px', color: '#231F20', letterSpacing: '0.06em' }}>
            Create Account
          </h1>
          <p className="text-base font-medium mb-8" style={{ color: '#888' }}>
            Start generating tests in seconds
          </p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 rounded-xl mb-6"
              style={{ padding: '14px 16px', background: '#FEF2F2', border: '1px solid rgba(220,38,38,0.2)' }}
            >
              <AlertCircle size={16} style={{ color: '#dc2626', flexShrink: 0 }} />
              <p className="text-sm font-medium" style={{ color: '#dc2626' }}>{error}</p>
            </motion.div>
          )}

          {GOOGLE_CLIENT_ID && (
            <>
              <button
                onClick={() => handleGoogleLogin()}
                disabled={busy || loading}
                className="w-full flex items-center justify-center gap-3 rounded-2xl font-semibold text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed mb-6"
                style={{ height: '52px', background: '#FFFFFF', border: '1.5px solid #EBEBEB', color: '#231F20' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7353F6'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(115,83,246,0.1)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EBEBEB'; (e.currentTarget as HTMLElement).style.boxShadow = 'none' }}
              >
                <GoogleIcon />
                Sign up with Google
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex-1 h-px" style={{ background: '#EBEBEB' }} />
                <span className="text-sm font-medium" style={{ color: '#ABABAB' }}>or register with email</span>
                <div className="flex-1 h-px" style={{ background: '#EBEBEB' }} />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold mb-2" style={{ color: '#231F20' }}>Full Name</label>
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Jane Smith" required minLength={2}
                className="w-full input-base"
                style={{ height: '52px', paddingLeft: '16px', paddingRight: '16px' }}
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2" style={{ color: '#231F20' }}>Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required
                className="w-full input-base"
                style={{ height: '52px', paddingLeft: '16px', paddingRight: '16px' }}
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2" style={{ color: '#231F20' }}>Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 characters" required minLength={8}
                  className="w-full input-base"
                  style={{ height: '52px', paddingLeft: '16px', paddingRight: '48px' }}
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: '#ABABAB' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#7353F6'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#ABABAB'}
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {password.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {PASSWORD_RULES.map(rule => (
                    <div key={rule.label} className="flex items-center gap-2">
                      <CheckCircle2 size={14} style={{ color: rule.test(password) ? '#16a34a' : '#D5D5D5', flexShrink: 0 }} />
                      <span className="text-xs font-medium" style={{ color: rule.test(password) ? '#16a34a' : '#ABABAB' }}>
                        {rule.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit" disabled={busy || loading}
              className="btn-gradient w-full flex items-center justify-center gap-3 rounded-2xl font-semibold text-base disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              style={{ height: '56px' }}
            >
              {busy || loading ? <Loader2 size={20} className="animate-spin" /> : null}
              {busy || loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm font-medium mt-8" style={{ color: '#888' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-bold transition-colors" style={{ color: '#7353F6' }}>
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
