import { useState } from 'react'
import Auth from './Auth'

import {
  Activity,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  Stethoscope,
  Building2,
  Users,
  MessageCircle
} from 'lucide-react'

function App() {
  const [authMode, setAuthMode] = useState<'signup' | 'signin' | null>(null)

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

                  <h3 className="font-bold text-lg mb-2">
                    {item.title}
                  </h3>

                  <p className="text-slate-500 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              )
            })}

          </div>
        </section>

        <footer className="bg-slate-950 text-white px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-blue-400">
            HEELING
          </h2>

          <p className="text-slate-400 mt-2">
            Healthcare, Connected.
          </p>

          <p className="text-slate-500 text-sm mt-8">
            © 2026 HEELING. All rights reserved.
          </p>
        </footer>

      </main>
    </div>
  )
}

export default App
