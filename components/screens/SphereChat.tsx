'use client'
import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useStore, PERSONAS, resolvePersona } from '@/lib/store'
import { askAI, Message } from '@/lib/ai'
import { supabase } from '@/lib/supabase'
import { buildMasterPrompt } from '@/lib/master'

function mapPersonaToMaster(persona: string): 'eugene' | 'valerie' {
  return persona === 'eugene' || persona === 'max' || persona === 'kit' ? 'eugene' : 'valerie'
}

async function saveChatMessage(sphereId: string, role: Message['role'], content: string) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from('chat_history').insert({
    user_id: user.id,
    sphere_id: sphereId,
    role,
    content,
  })
}

export default function SphereChat({ sphereId, onBack }: { sphereId: string; onBack: () => void }) {
  const { profile } = useStore()
  const persona = resolvePersona(profile?.persona)
  const p = PERSONAS[persona]
  const sphere = profile?.spheres.find(s => s.id === sphereId)

  const systemPrompt = buildMasterPrompt(mapPersonaToMaster(persona), {
    name: profile?.name || '',
    gender: profile?.gender || '',
    age: profile?.age,
    main_request: profile?.main_request || '',
    sphere_id: sphereId,
    sphere_answers: profile?.spheres?.find((s: any) => s.id === sphereId)?.answers?.main || '',
  })

  const greeting =
    mapPersonaToMaster(persona) === 'eugene'
      ? `Что по ${sphere?.name || 'сфере'}? Говори.`
      : `Привет! Чем могу помочь в разделе "${sphere?.name}"? 🌸`

  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: greeting },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [recording, setRecording] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const userMessagesRef = useRef<Message[]>([])

  useEffect(() => {
    let cancelled = false

    async function loadHistory() {
      setHistoryLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || cancelled) {
        if (!cancelled) setHistoryLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('chat_history')
        .select('role, content, created_at')
        .eq('user_id', user.id)
        .eq('sphere_id', sphereId)
        .order('created_at', { ascending: false })
        .limit(10)

      if (cancelled) return

      if (!error && data && data.length > 0) {
        const history = [...data].reverse().map(row => ({
          role: row.role as Message['role'],
          content: row.content as string,
        }))
        setMessages([{ role: 'assistant', content: greeting }, ...history])
        userMessagesRef.current = history.filter(m => m.role === 'user')
      } else {
        setMessages([{ role: 'assistant', content: greeting }])
        userMessagesRef.current = []
      }

      setHistoryLoading(false)
    }

    loadHistory()
    return () => { cancelled = true }
  }, [sphereId, greeting])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send() {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setLoading(true)

    const userMessage: Message = { role: 'user', content: text }
    const apiMessages = [...userMessagesRef.current, userMessage]
    userMessagesRef.current = apiMessages

    setMessages(prev => [...prev, userMessage])
    await saveChatMessage(sphereId, 'user', text)

    try {
      const reply = await askAI(apiMessages, systemPrompt, 600)
      const assistantContent = reply || 'Не удалось получить ответ. Попробуй ещё раз.'
      setMessages(prev => [...prev, { role: 'assistant', content: assistantContent }])
      await saveChatMessage(sphereId, 'assistant', assistantContent)
    } catch {
      const errContent = 'Ошибка соединения. Попробуй ещё раз.'
      setMessages(prev => [...prev, { role: 'assistant', content: errContent }])
      await saveChatMessage(sphereId, 'assistant', errContent)
    } finally {
      setLoading(false)
    }
  }

  function startVoice() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return
    const rec = new SR(); rec.lang = 'ru-RU'; rec.interimResults = false
    rec.onresult = (e: any) => { setInput(e.results[0][0].transcript); setRecording(false) }
    rec.onerror = rec.onend = () => setRecording(false)
    rec.start(); setRecording(true)
  }

  return (
    <div className="h-screen bg-cream flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 pt-14 pb-3 px-5 flex-shrink-0">
        <button onClick={onBack} className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-navy">
          ←
        </button>
        <div className="flex items-center gap-2 flex-1">
          <span className="text-2xl">{sphere?.icon || '⭕'}</span>
          <div>
            <p className="font-syne font-bold text-navy text-base">{sphere?.name || 'Сфера'}</p>
            <p className="text-xs text-muted">{p.emoji} {p.name}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-2 space-y-3">
        {historyLoading ? (
          <p className="text-sm text-muted text-center py-8">Загрузка истории...</p>
        ) : (
          messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-2 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-base flex-shrink-0 mt-1">
                  {p.emoji}
                </div>
              )}
              <div className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-navy text-cream rounded-tr-sm'
                  : 'bg-white text-navy border border-gray-100 rounded-tl-sm'
              }`}>
                {m.content}
              </div>
            </motion.div>
          ))
        )}
        {loading && (
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-base flex-shrink-0">{p.emoji}</div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
              <span className="typing"><span/><span/><span/></span>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-5 pb-10 pt-3">
        <div className="flex gap-2 items-center bg-white border border-gray-200 rounded-2xl px-4 py-2.5 focus-within:border-gold2 transition-colors">
          <input
            className="flex-1 bg-transparent text-sm text-navy outline-none placeholder:text-muted"
            placeholder="Напиши или скажи..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
          />
          <button onClick={startVoice}
            className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm transition-colors ${recording ? 'bg-red-500' : 'bg-cream2'}`}>
            🎙
          </button>
          <button onClick={send} disabled={!input.trim() || loading}
            className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center text-sm disabled:opacity-40 transition-opacity">
            ↑
          </button>
        </div>
      </div>
    </div>
  )
}
