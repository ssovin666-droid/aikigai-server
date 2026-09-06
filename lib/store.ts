'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type PersonaId = 'valerie' | 'eugene' | 'max' | 'sofi' | 'doc' | 'kit'
export type ToneId = 'direct' | 'warm' | 'humor' | 'coach' | 'neutral'
export type SphereId = 'biz' | 'personal' | 'health' | 'travel' | 'family' | 'finance' | 'growth' | 'spirit'

export interface SphereProfile {
  id: SphereId | string
  name: string
  icon: string
  color: string
  bgColor: string
  answers: Record<string, string>
}

export interface Task {
  id: string
  title: string
  sphere: string
  priority: 'high' | 'mid' | 'low'
  deadline?: string
  done: boolean
  createdAt: string
}

export interface UserProfile {
  name: string
  persona: PersonaId
  tone: ToneId
  spheres: SphereProfile[]
  onboardingDone: boolean
  gender?: string
  age?: number
  main_request?: string
}

interface Store {
  profile: UserProfile | null
  tasks: Task[]
  setProfile: (p: UserProfile) => void
  updateProfile: (p: Partial<UserProfile>) => void
  addTask: (t: Task) => void
  toggleTask: (id: string) => void
  reset: () => void
}

export const DEFAULT_SPHERES: SphereProfile[] = [
  { id: 'biz',      name: 'Бизнес',    icon: '💼', color: '#2B3A6B', bgColor: '#E8EDF8', answers: {} },
  { id: 'personal', name: 'Личное',    icon: '🌸', color: '#1a5c4a', bgColor: '#E8F4F0', answers: {} },
  { id: 'health',   name: 'Здоровье',  icon: '❤️', color: '#6b1a1a', bgColor: '#FDF0F0', answers: {} },
  { id: 'travel',   name: 'Поездки',   icon: '✈️', color: '#3a1a6b', bgColor: '#F5F0FD', answers: {} },
  { id: 'family',   name: 'Семья',     icon: '👨‍👩‍👧', color: '#5c3a1a', bgColor: '#FDF5EC', answers: {} },
  { id: 'finance',  name: 'Финансы',   icon: '💰', color: '#1a4a1a', bgColor: '#EDF8ED', answers: {} },
  { id: 'growth',   name: 'Развитие',  icon: '🌱', color: '#2a1a5c', bgColor: '#F3F0FD', answers: {} },
  { id: 'spirit',   name: 'Духовное',  icon: '🧘', color: '#4a3a1a', bgColor: '#FDF8EC', answers: {} },
]

export const PERSONAS = {
  valerie: { name: 'Валери', emoji: '🌸', desc: 'Тёплое присутствие. Как старшая сестра — слышит, понимает, поддерживает.' },
  eugene:  { name: 'Юджин',  emoji: '🎯', desc: 'Честный и прямой. Уважает тебя достаточно чтобы говорить правду.' },
  // legacy aliases (persisted profiles)
  sofi: { name: 'Валери', emoji: '🌸', desc: 'Тёплое присутствие. Как старшая сестра — слышит, понимает, поддерживает.' },
  max:  { name: 'Юджин',  emoji: '🎯', desc: 'Честный и прямой. Уважает тебя достаточно чтобы говорить правду.' },
  doc:  { name: 'Валери', emoji: '🌸', desc: 'Тёплое присутствие. Как старшая сестра — слышит, понимает, поддерживает.' },
  kit:  { name: 'Юджин',  emoji: '🎯', desc: 'Честный и прямой. Уважает тебя достаточно чтобы говорить правду.' },
}

export function resolvePersona(persona?: string | null): PersonaId {
  if (persona && persona in PERSONAS) return persona as PersonaId
  return 'valerie'
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      profile: null,
      tasks: [],
      setProfile: (profile) => set({ profile }),
      updateProfile: (p) => set((s) => ({ profile: s.profile ? { ...s.profile, ...p } : null })),
      addTask: (t) => set((s) => ({ tasks: [t, ...s.tasks] })),
      toggleTask: (id) => set((s) => ({
        tasks: s.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
      })),
      reset: () => set({ profile: null, tasks: [] }),
    }),
    { name: 'aikigai-store' }
  )
)
