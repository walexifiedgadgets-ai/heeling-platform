import { supabase } from './lib/supabase'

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
  console.log('HEELING Supabase client:', supabase)

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* Navigation */}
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
          <button className="text-sm font-semibold text-slate-700">
            Sign in
          </button>

          <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold">
            Get started
          </button>
        </div>
      </header>

      {/* Hero */}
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

            <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2">
              Create your account
              <ArrowRight size={18} />
            </button>

            <button className="border border-slate-300 hover:bg-slate-50 px-8 py-4 rounded-xl font-semibold">
              Explore HEELING
            </button>

          </div>

          <p className="text-sm text-slate-400 mt-6">
            Starting in Nigeria. Built for the world.
          </p>

        </section>

        {/* Ecosystem */}
        <section className="px-6 py-20 max-w-6xl mx-auto">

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
