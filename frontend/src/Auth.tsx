import { useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'

import {
  Activity,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react'

type AuthMode = 'signup' | 'signin'

interface AuthProps {
  initialMode?: AuthMode
}

export default function Auth({ initialMode = 'signup' }: AuthProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleGoogleSignIn() {
    setError('')
    setMessage('')
    setGoogleLoading(true)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account'
        }
      }
    })

    if (error) {
      setError(error.message)
      setGoogleLoading(false)
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    setError('')
    setMessage('')

    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim()
            },
            emailRedirectTo: window.location.origin
          }
        })

        if (error) throw error

        setMessage(
          'Your HEELING account has been created successfully. Check your Gmail inbox and open the verification link to activate your account.'
        )
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

        if (error) throw error

        setMessage('Successfully signed in to HEELING.')
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-md">

        <button
          onClick={() => window.location.href = '/'}
          className="flex items-center gap-2 text-slate-500 hover:text-teal-700 mb-8"
        >
          <ArrowLeft size={18} />
          Back to home
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">

          <div className="flex justify-center mb-6">
            <div className="bg-blue-600 text-white p-3 rounded-2xl">
              <Activity size={30} />
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-teal-700">
              HEELING
            </h1>

            <p className="text-slate-500 mt-2">
              Healthcare, Connected.
            </p>
          </div>

          <div className="grid grid-cols-2 bg-slate-100 rounded-xl p-1 mb-7">

            <button
              type="button"
              onClick={() => {
                setMode('signup')
                setError('')
                setMessage('')
              }}
              className={`py-3 rounded-lg font-semibold text-sm ${
                mode === 'signup'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Create account
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signin')
                setError('')
                setMessage('')
              }}
              className={`py-3 rounded-lg font-semibold text-sm ${
                mode === 'signin'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Sign in
            </button>

          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="w-full flex items-center justify-center gap-3 border border-slate-200 hover:bg-slate-50 disabled:opacity-60 py-3.5 rounded-xl font-semibold text-slate-700 transition"
          >
            <span className="font-bold text-xl text-teal-700">G</span>
            {googleLoading
              ? 'Connecting to Google...'
              : 'Continue with Google'
            }
          </button>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium">
              OR CONTINUE WITH EMAIL
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Full name
                </label>

                <div className="flex items-center border border-slate-200 rounded-xl px-4">
                  <User size={18} className="text-slate-400" />

                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full p-3 outline-none bg-transparent"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold mb-2">
                Email address
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <Mail size={18} className="text-slate-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full p-3 outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <div className="flex items-center border border-slate-200 rounded-xl px-4">
                <Lock size={18} className="text-slate-400" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete={
                    mode === 'signup'
                      ? 'new-password'
                      : 'current-password'
                  }
                  required
                  className="w-full p-3 outline-none bg-transparent"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400"
                  aria-label="Toggle password visibility"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Confirm password
                </label>

                <div className="flex items-center border border-slate-200 rounded-xl px-4">
                  <ShieldCheck size={18} className="text-slate-400" />

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter your password again"
                    autoComplete="new-password"
                    required
                    className="w-full p-3 outline-none bg-transparent"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm space-y-3">
                <p className="font-semibold">Success!</p>
                <p>{message}</p>
                {mode === 'signup' && (
                  <a
                    href="https://mail.google.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white"
                  >
                    Open Gmail
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-4 rounded-xl font-semibold transition"
            >
              {loading
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create my HEELING account'
                  : 'Sign in to HEELING'
              }
            </button>

          </form>

          <p className="text-center text-xs text-slate-400 mt-7 leading-relaxed">
            By continuing, you agree to use HEELING responsibly
            and protect your account credentials.
          </p>

        </div>

        <p className="text-center text-slate-400 text-sm mt-6">
          © 2026 HEELING. Healthcare, Connected.
        </p>

      </div>

    </div>
  )
}
