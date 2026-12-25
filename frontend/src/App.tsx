import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Auth from './Auth'
import { supabase } from './lib/supabase'

import {
  Activity,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  Stethoscope,
  Building2,
  Users,
  MessageCircle,
  LogOut,
  UserCircle2,
  LayoutDashboard
} from 'lucide-react'

function App() {
  const [authMode, setAuthMode] = useState<'signup' | 'signin' | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [signOutError, setSignOutError] = useState('')

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return

      if (error) {
        setSignOutError(error.message)
      }

      setSession(data.session)
      setCheckingSession(false)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return

      setSession(nextSession)
      setAuthMode(null)
      setCheckingSession(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function handleSignOut() {
    setSignOutError('')

    const { error } = await supabase.auth.signOut()

    if (error) {
      setSignOutError(error.message)
      return
    }

    setSession(null)
    setAuthMode(null)
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="bg-blue-600 text-white p-3 rounded-2xl inline-flex mb-4">
            <Activity size={28} />
          </div>
          <p className="text-slate-500 font-medium">Loading HEELING...</p>
        </div>
      </div>
    )
  }

  if (session) {
    const user = session.user
    const displayName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split('@')[0] ||
      'Member'

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="bg-white border-b border-slate-100 px-5 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-2 rounded-xl">
                <Activity size={23} />
              </div>
              <span className="text-2xl font-bold tracking-tight text-blue-700">
                HEELING
              </span>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogOut size={17} />
              Sign out
            </button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-5 py-10">
          <div className="bg-gradient-to-r from-blue-700 to-blue-500 rounded-3xl p-7 md:p-10 text-white shadow-lg">
            <div className="flex items-center gap-2 text-blue-100 text-sm font-medium mb-4">
              <ShieldCheck size={17} />
              Your account is signed in
            </div>

            <h1 className="text-3xl md:text-4xl font-bold">
              Welcome to HEELING, {displayName}.
            </h1>

            <p className="text-blue-100 mt-3 max-w-2xl leading-relaxed">
              Your connected healthcare experience starts here. This is your
              personal dashboard, and we'll build it out step by step.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 bg-white/15 rounded-xl px-4 py-3 text-sm">
              <UserCircle2 size={18} />
              {user.email}
            </div>
          </div>

          {signOutError && (
            <div className="mt-5 bg-red-50 text-red-700 border border-red-100 rounded-xl p-4 text-sm">
              {signOutError}
            </div>
          )}

          <section className="mt-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-100 text-blue-700 p-2.5 rounded-xl">
                <LayoutDashboard size={21} />
              </div>
              <div>
                <h2 className="text-xl font-bold">Your dashboard</h2>
                <p className="text-slate-500 text-sm">
                  Your HEELING services will appear here.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: UserCircle2,
                  title: 'Personal profile',
                  text: 'Manage your personal identity and account information.'
                },
                {
                  icon: HeartPulse,
                  title: 'Health wallet',
                  text: 'A future home for your health-related information.'
                },
                {
                  icon: Stethoscope,
                  title: 'Find healthcare',
                  text: 'Discover healthcare professionals and services.'
                },
                {
                  icon: Building2,
                  title: 'Organisations',
                  text: 'Explore hospitals, clinics and healthcare organisations.'
                },
                {
                  icon: MessageCircle,
                  title: 'Messages',
                  text: 'Your future space for connected conversations.'
                },
                {
                  icon: ShieldCheck,
                  title: 'Trust & verification',
                  text: 'Learn how identity and professional verification will work.'
                }
              ].map((item) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.title}
                    className="bg-white border border-slate-200 rounded-2xl p-6"
                  >
                    <div className="bg-blue-50 text-blue-600 w-11 h-11 rounded-xl flex items-center justify-center mb-4">
                      <Icon size={22} />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          <p className="text-center text-slate-400 text-xs mt-12">
            HEELING is under development. Dashboard services will be activated
            as each feature is built and tested.
          </p>
        </main>
      </div>
    )
  }

  if (authMode !== null) {
    return (
      <Auth
        key={authMode}
        initialMode={authMode}
      />
    )
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <Activity size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-blue-700">
            HEELING
          </span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setAuthMode('signin')}
            className="text-sm font-semibold text-slate-700"
          >
            Sign in
          </button>
          <button
            onClick={() => setAuthMode('signup')}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
          >
            Get started
          </button>
        </div>
      </header>

      <main>
        <section className="px-6 py-24 text-center bg-gradient-to-b from-blue-50 to-white">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
            <ShieldCheck size={16} />
            Healthcare, Connected.
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight max-w-4xl mx-auto">
            Healthcare is better
            <span className="block text-blue-600">
              when we're connected.
            </span>
          </h1>

          <p className="text-slate-600 text-lg max-w-2xl mx-auto mt-6 leading-relaxed">
            Discover healthcare services, connect with professionals,
            access trusted information and become part of a connected
            healthcare community.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
            <button
              onClick={() => setAuthMode('signup')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              Create your account
              <ArrowRight size={18} />
            </button>

            <button
              onClick={() => document.getElementById('ecosystem')?.scrollIntoView({ behavior: 'smooth' })}
              className="border border-slate-300 hover:bg-slate-50 px-8 py-4 rounded-xl font-semibold"
            >
              Explore HEELING
            </button>
          </div>

          <p className="text-sm text-slate-400 mt-6">
            Starting in Nigeria. Built for the world.
          </p>
        </section>

        <section id="ecosystem" className="px-6 py-20 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest">
              One connected ecosystem
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mt-3">
              Everything healthcare, connected.
            </h2>
            <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
              Bringing people, professionals and healthcare organisations
              together in one digital environment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                title: 'Personal Healthcare',
                text: 'A connected space for individuals and patients.'
              },
              {
                icon: Stethoscope,
                title: 'Professional Network',
                text: 'Connect with verified healthcare professionals.'
              },
              {
                icon: Building2,
                title: 'Healthcare Organisations',
                text: 'Bring hospitals, clinics and healthcare businesses together.'
              },
              {
                icon: HeartPulse,
                title: 'Healthcare Marketplace',
                text: 'Discover healthcare products and services.'
              },
              {
                icon: MessageCircle,
                title: 'Communication',
                text: 'Connect and communicate within the ecosystem.'
              },
              {
                icon: ShieldCheck,
                title: 'Trust & Verification',
                text: 'Support a more trustworthy healthcare environment.'
              }
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.title}
                  className="border border-slate-200 rounded-2xl p-7 hover:shadow-lg transition-shadow"
                >
                  <div className="bg-blue-50 text-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5">
                    <Icon size={24} />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-slate-500 leading-relaxed">{item.text}</p>
                </div>
              )
            })}
          </div>
        </section>

        <footer className="bg-slate-950 text-white px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-blue-400">HEELING</h2>
          <p className="text-slate-400 mt-2">Healthcare, Connected.</p>
          <p className="text-slate-500 text-sm mt-8">
            © 2026 HEELING. All rights reserved.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App
