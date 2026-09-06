'use client'
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, PERSONAS, DEFAULT_SPHERES, PersonaId } from '@/lib/store'

const ONBOARDING_PERSONAS: PersonaId[] = ['valerie', 'eugene']

const ONBOARDING_QUESTIONS = [
  { sphere: 'biz',     q: 'Чем вы занимаетесь? Расскажите о вашей работе или бизнесе в двух словах.' },
  { sphere: 'health',  q: 'Как бы вы оценили своё здоровье и уровень энергии сейчас?' },
  { sphere: 'personal', q: 'Какая ваша главная личная цель на ближайшие три месяца?' },
]

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { setProfile } = useStore()
  const [step, setStep] = useState<'persona' | 'questions' | 'done'>('persona')
  const [persona, setPersona] = useState<PersonaId>('valerie')
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [transcript, setTranscript] = useState('')
  const [recording, setRecording] = useState(false)
  const [thinking, setThinking] = useState(false)
  const recRef = useRef<any>(null)

  const personaData = PERSONAS[persona]

  function startRecording() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) { alert('Голос недоступен — введите текст'); return }
    const rec = new SR()
    rec.lang = 'ru-RU'
    rec.interimResults = false
    rec.onresult = (e: any) => {
      setTranscript(e.results[0][0].transcript)
      setRecording(false)
    }
    rec.onerror = () => setRecording(false)
    rec.onend = () => setRecording(false)
    recRef.current = rec
    rec.start()
    setRecording(true)
  }

  async function nextQuestion() {
    if (!transcript.trim()) return
    const q = ONBOARDING_QUESTIONS[qIndex]
    const newAnswers = { ...answers, [q.sphere]: transcript }
    setAnswers(newAnswers)
    setTranscript('')

    if (qIndex < ONBOARDING_QUESTIONS.length - 1) {
      setQIndex(qIndex + 1)
    } else {
      // Done — save profile
      setThinking(true)
      const spheres = DEFAULT_SPHERES.map(s => ({
        ...s,
        answers: (newAnswers[s.id] ? { main: newAnswers[s.id] } : {}) as Record<string, string>,
      }))
      setProfile({
        name: '',
        persona,
        tone: 'warm',
        spheres,
        onboardingDone: true,
      })
      setThinking(false)
      setStep('done')
      setTimeout(onDone, 1500)
    }
  }

  if (step === 'done') return (
    <div className="h-screen bg-cream flex flex-col items-center justify-center gap-4">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl">✨</motion.div>
      <p className="font-syne font-bold text-navy text-xl">Всё готово!</p>
      <p className="text-muted text-sm">Открываю твоё приложение...</p>
    </div>
  )

  return (
    <div className="h-screen bg-cream flex flex-col overflow-hidden">
      {/* Header */}
      <div className="pt-14 pb-4 px-6">
        <div className="flex items-center gap-2 mb-1">
          <div className="h-1 flex-1 rounded-full bg-cream2">
            <div className="h-1 rounded-full bg-gold2 transition-all duration-500"
              style={{ width: step === 'persona' ? '33%' : `${33 + (qIndex + 1) * 22}%` }}/>
          </div>
        </div>
        <p className="text-xs text-muted">Настройка профиля</p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <AnimatePresence mode="wait">

          {/* STEP 1: Choose Persona */}
          {step === 'persona' && (
            <motion.div key="persona" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
              <h2 className="font-syne font-bold text-navy text-2xl mb-2">Выбери ассистента</h2>
              <p className="text-muted text-sm mb-6">С кем тебе комфортнее работать?</p>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {ONBOARDING_PERSONAS.map(id => {
                  const p = PERSONAS[id]
                  return (
                    <button key={id} onClick={() => setPersona(id)}
                      className={`p-4 rounded-2xl border text-left transition-all active:scale-95 ${
                        persona === id ? 'border-gold2 bg-gold-light' : 'border-gray-200 bg-white'
                      }`}>
                      <div className="text-3xl mb-2">{p.emoji}</div>
                      <div className="font-semibold text-navy text-sm">{p.name}</div>
                      <div className="text-muted text-xs mt-1 leading-snug">{p.desc}</div>
                    </button>
                  )
                })}
              </div>
              <button onClick={() => setStep('questions')}
                className="w-full bg-navy text-cream py-4 rounded-2xl font-medium text-base active:scale-95 transition-transform">
                Выбрать {personaData.emoji} {personaData.name}
              </button>
            </motion.div>
          )}

          {/* STEP 2: Voice Questions */}
          {step === 'questions' && (
            <motion.div key={qIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              {/* Persona bubble */}
              <div className="flex items-start gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-navy flex items-center justify-center text-xl flex-shrink-0">
                  {personaData.emoji}
                </div>
                <div className="bg-white rounded-2xl rounded-tl-none p-4 flex-1 border border-gray-100">
                  <p className="text-navy text-sm leading-relaxed">{ONBOARDING_QUESTIONS[qIndex].q}</p>
                </div>
              </div>

              {/* Voice input area */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
                {transcript ? (
                  <p className="text-navy text-sm">{transcript}</p>
                ) : (
                  <p className="text-muted text-sm">{recording ? 'Слушаю...' : 'Нажми микрофон или напиши'}</p>
                )}
              </div>

              {/* Text input fallback */}
              <input
                className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm text-navy outline-none mb-4"
                placeholder="Или напиши здесь..."
                value={transcript}
                onChange={e => setTranscript(e.target.value)}
              />

              <div className="flex gap-3">
                <button onClick={startRecording}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-xl flex-shrink-0 transition-all
                    ${recording ? 'bg-red-500 animate-pulse-mic' : 'bg-navy'}`}>
                  🎙
                </button>
                <button onClick={nextQuestion} disabled={!transcript.trim() || thinking}
                  className="flex-1 bg-navy text-cream py-4 rounded-2xl font-medium text-sm disabled:opacity-40 active:scale-95 transition-transform">
                  {thinking ? 'Обрабатываю...' : qIndex < ONBOARDING_QUESTIONS.length - 1 ? 'Далее →' : 'Готово ✓'}
                </button>
              </div>

              <p className="text-center text-xs text-muted mt-4">
                Вопрос {qIndex + 1} из {ONBOARDING_QUESTIONS.length}
              </p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  )
}
