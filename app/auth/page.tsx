'use client'
import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)

    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password })
        if (err) throw err
        router.replace('/')
        return
      }

      const { data, error: err } = await supabase.auth.signUp({ email, password })
      if (err) throw err

      if (data.session) {
        router.replace('/')
        return
      }

      setInfo('Проверь почту для подтверждения аккаунта, затем войди.')
      setMode('login')
    } catch (err: any) {
      setError(err?.message || 'Не удалось выполнить вход')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen bg-cream flex flex-col items-center justify-center px-6 relative overflow-hidden">
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
        <path d="M-20 260 Q140 160 220 300 Q300 440 450 260" stroke="#2B3A6B" strokeWidth="0.6" fill="none" opacity="0.11"/>
        <path d="M0 510 Q155 428 278 518 Q368 592 458 478" stroke="#8B7A2E" strokeWidth="0.6" fill="none" opacity="0.1"/>
        <circle cx="252" cy="158" r="6" fill="#8B7A2E" opacity="0.3"/>
      </svg>

      <motion.div
        className="w-full max-w-sm z-10"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center mb-8">
          <h1 className="font-syne text-4xl font-black text-navy tracking-tight">AiKigai</h1>
          <p className="text-muted text-sm mt-2">
            {mode === 'login' ? 'Войди в свой аккаунт' : 'Создай аккаунт'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3.5 text-sm text-navy outline-none placeholder:text-muted focus:border-gold2 transition-colors"
          />
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder="Пароль"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3.5 text-sm text-navy outline-none placeholder:text-muted focus:border-gold2 transition-colors"
          />

          {error && (
            <p className="text-sm text-red-600 px-1">{error}</p>
          )}
          {info && (
            <p className="text-sm text-gold px-1">{info}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-cream rounded-2xl py-3.5 font-medium text-sm disabled:opacity-50 active:scale-[0.98] transition-transform"
          >
            {loading ? '...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login')
            setError('')
            setInfo('')
          }}
          className="w-full mt-4 text-sm text-muted hover:text-navy transition-colors"
        >
          {mode === 'login'
            ? 'Нет аккаунта? Зарегистрируйся'
            : 'Уже есть аккаунт? Войти'}
        </button>
      </motion.div>
    </div>
  )
}
