'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/store'
import { supabase } from '@/lib/supabase'
import Splash from '@/components/screens/Splash'
import Onboarding from '@/components/screens/Onboarding'
import Home from '@/components/screens/Home'

export default function Page() {
  const router = useRouter()
  const { profile } = useStore()
  const [authChecked, setAuthChecked] = useState(false)
  const [screen, setScreen] = useState<'splash' | 'onboarding' | 'home'>('splash')

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      if (!session) {
        router.replace('/auth')
        return
      }
      setAuthChecked(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/auth')
      else setAuthChecked(true)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router])

  useEffect(() => {
    if (profile?.onboardingDone) setScreen('home')
  }, [profile])

  if (!authChecked) {
    return (
      <div className="h-screen bg-cream flex items-center justify-center">
        <p className="font-syne text-navy text-lg">AiKigai</p>
      </div>
    )
  }

  if (screen === 'splash') return <Splash onStart={() => setScreen(profile?.onboardingDone ? 'home' : 'onboarding')} />
  if (screen === 'onboarding') return <Onboarding onDone={() => setScreen('home')} />
  return <Home />
}
