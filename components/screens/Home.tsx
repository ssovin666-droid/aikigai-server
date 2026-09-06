'use client'
import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, PERSONAS, Task, resolvePersona } from '@/lib/store'
import { askAI, parseJSON } from '@/lib/ai'
import SphereChat from './SphereChat'
import CalendarScreen from './CalendarScreen'
import DocumentsScreen from './DocumentsScreen'

type NavTab = 'home' | 'spheres' | 'calendar' | 'docs' | 'analytics'

const SECTOR_ANGLES = [90, 0, 270, 180] // top, right, bottom, left
const SECTOR_LABELS = ['Бизнес', 'Личное', 'Здоровье', 'Поездки']
const SECTOR_CATS   = ['biz', 'personal', 'health', 'travel']
const SECTOR_COLORS = ['#E8EDF8', '#E8F4F0', '#FDF0F0', '#F5F0FD']
const SECTOR_TC     = ['#2B3A6B', '#1a5c4a', '#6b1a1a', '#3a1a6b']
const SECTOR_ICONS  = ['💼', '🌸', '❤️', '✈️']

function getSectorFromAngle(a: number) {
  if (a >= 45 && a < 135) return 0
  if (a >= 315 || a < 45)  return 1
  if (a >= 225 && a < 315) return 2
  return 3
}

export default function Home() {
  const { profile, tasks, addTask, toggleTask } = useStore()
  const [tab, setTab] = useState<NavTab>('home')
  const [activeSphere, setActiveSphere] = useState<string | null>(null)
  const [pressing, setPressing] = useState(false)
  const [curSector, setCurSector] = useState<number | null>(null)
  const [showRing, setShowRing] = useState(false)
  const [status, setStatus] = useState('Зажми и веди к сфере')
  const [aiReply, setAiReply] = useState('')
  const [pendingTask, setPendingTask] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const outerRef = useRef<HTMLDivElement>(null)

  const persona = resolvePersona(profile?.persona)
  const p = PERSONAS[persona]

  const getAngle = (cx: number, cy: number, x: number, y: number) =>
    ((Math.atan2(-(y - cy), (x - cx)) * 180 / Math.PI) + 360) % 360

  const onPressStart = useCallback((e: any) => {
    e.preventDefault()
    setPressing(true); setCurSector(null); setShowRing(true)
    setStatus('Веди к сфере...')
  }, [])

  const onPressMove = useCallback((e: any) => {
    if (!pressing || !outerRef.current) return
    e.preventDefault()
    const t = e.touches?.[0] ?? e
    const r = outerRef.current.getBoundingClientRect()
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2
    const dist = Math.sqrt((t.clientX - cx) ** 2 + (t.clientY - cy) ** 2)
    if (dist > 30) {
      const s = getSectorFromAngle(getAngle(cx, cy, t.clientX, t.clientY))
      setCurSector(s)
      setStatus('→ ' + SECTOR_LABELS[s])
    } else {
      setCurSector(null); setStatus('Веди к сфере...')
    }
  }, [pressing])

  const onPressEnd = useCallback(() => {
    if (!pressing) return
    setPressing(false); setShowRing(false)
    if (curSector !== null) {
      const label = SECTOR_LABELS[curSector]
      setStatus('Говори — ' + label + '...')
      startVoice(curSector)
    } else {
      setStatus('Зажми и веди к сфере')
    }
    setCurSector(null)
  }, [pressing, curSector])

  function startVoice(sectorIdx: number) {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) {
      const txt = prompt('Голос недоступен. Введи задачу для "' + SECTOR_LABELS[sectorIdx] + '":')
      if (txt) sendToAI(txt, sectorIdx)
      else setStatus('Зажми и веди к сфере')
      return
    }
    const rec = new SR(); rec.lang = 'ru-RU'; rec.interimResults = false
    rec.onresult = (e: any) => {
      const txt = e.results[0][0].transcript
      setStatus('"' + txt + '"')
      sendToAI(txt, sectorIdx)
    }
    rec.onerror = rec.onend = () => { if (!pendingTask) setStatus('Зажми и веди к сфере') }
    rec.start()
  }

  async function sendToAI(text: string, sectorIdx: number) {
    setLoading(true); setAiReply('')
    const sphere = SECTOR_LABELS[sectorIdx]
    const cat = SECTOR_CATS[sectorIdx]
    const context = profile?.spheres.find(s => s.id === cat)?.answers?.main || ''
    const system = `Ты AiKigai — ассистент ${p.name}. ${p.desc}
Пользователь выбрал сферу "${sphere}". Контекст: ${context || 'не указан'}.
Отвечай ТОЛЬКО JSON без markdown: {"title":"краткое название задачи","priority":"high|mid|low","deadline":"дата или null","reply":"${persona === 'eugene' || persona === 'max' || persona === 'kit' ? 'прямо и коротко' : 'тепло'}, 1 предложение по-русски"}`
    try {
      const raw = await askAI([{ role: 'user', content: text }], system, 400)
      const parsed = parseJSON(raw)
      if (parsed) {
        setAiReply(parsed.reply || 'Добавляю!')
        setPendingTask({ ...parsed, sphere, cat, sectorIdx })
      } else {
        setAiReply(raw)
      }
    } catch {
      setAiReply('Ошибка соединения')
    }
    setLoading(false)
  }

  function confirmTask() {
    if (!pendingTask) return
    const task: Task = {
      id: Date.now().toString(),
      title: pendingTask.title || 'Новая задача',
      sphere: pendingTask.cat,
      priority: pendingTask.priority || 'mid',
      deadline: pendingTask.deadline || undefined,
      done: false,
      createdAt: new Date().toISOString(),
    }
    addTask(task)
    setAiReply(''); setPendingTask(null)
    setStatus('Зажми и веди к сфере')
  }

  const todayTasks = tasks.filter(t => !t.done).slice(0, 6)
  const tagColors: Record<string, string> = { biz: '#E8EDF8', personal: '#E8F4F0', health: '#FDF0F0', travel: '#F5F0FD' }
  const tagTextColors: Record<string, string> = { biz: '#2B3A6B', personal: '#1a5c4a', health: '#6b1a1a', travel: '#3a1a6b' }
  const sphereNames: Record<string, string> = { biz: 'Бизнес', personal: 'Личное', health: 'Здоровье', travel: 'Поездки', family: 'Семья', finance: 'Финансы', growth: 'Развитие', spirit: 'Духовное' }

  if (activeSphere) return <SphereChat sphereId={activeSphere} onBack={() => setActiveSphere(null)} />
  if (tab === 'calendar') return <CalendarScreen onTabChange={setTab} activeTab={tab} />
  if (tab === 'docs') return <DocumentsScreen onTabChange={setTab} activeTab={tab} />

  return (
    <div className="h-screen bg-cream flex flex-col overflow-hidden">

      {/* Topbar */}
      <div className="flex items-center justify-between pt-14 pb-3 px-5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-navy rounded-lg flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 200 200" fill="none" className="w-5 h-5">
              <path d="M55 155 C45 145 35 128 38 108 C41 88 58 75 72 78 C68 62 67 46 76 36 C86 25 102 23 115 31 C122 35 126 44 124 54 C137 46 156 50 164 63 C172 76 169 94 157 103 C167 116 166 135 153 145 C141 154 125 152 117 141 C114 154 105 167 91 168 C77 169 66 159 65 146 C61 153 58 159 55 155Z" fill="#B09A3A"/>
            </svg>
          </div>
          <span className="font-syne font-black text-navy text-lg tracking-tight">AiKigai</span>
        </div>
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-sm">🔔</button>
          <button className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-sm">{p.emoji}</button>
        </div>
      </div>

      {/* Greeting */}
      <div className="mx-5 mb-3 bg-gold-light border border-yellow-200 rounded-2xl px-4 py-2.5 flex items-center gap-2 flex-shrink-0">
        <span className="text-gold text-sm">☀️</span>
        <p className="text-navy text-xs leading-snug">
          <strong>{p.name} говорит:</strong>{' '}
          {persona === 'eugene' || persona === 'max' || persona === 'kit'
            ? 'Сегодня ' + (todayTasks.length || 0) + ' задач. Не тупи, делай.'
            : 'Доброе утро! ' + (todayTasks.length || 0) + ' задачки ждут тебя 🌸'}
        </p>
      </div>

      {/* Scroll area */}
      <div className="flex-1 overflow-y-auto px-5">

        {/* Spheres row */}
        <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">Мои сферы</p>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4" style={{ scrollbarWidth: 'none' }}>
          {(profile?.spheres || []).map(s => (
            <button key={s.id} onClick={() => setActiveSphere(s.id)}
              className="flex-shrink-0 flex flex-col items-center gap-1 bg-white border border-gray-100 rounded-2xl px-3 py-2.5 active:scale-95 transition-transform min-w-[64px]">
              <span className="text-xl">{s.icon}</span>
              <span className="text-xs font-medium text-navy whitespace-nowrap">{s.name}</span>
            </button>
          ))}
        </div>

        {/* Tasks */}
        <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">На сегодня</p>
        <div className="space-y-2 mb-4">
          {todayTasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center text-muted text-sm">
              Задач нет — добавь голосом 🎙
            </div>
          ) : todayTasks.map(t => (
            <motion.div key={t.id} layout
              className="bg-white rounded-2xl border border-gray-100 px-3 py-2.5 flex items-center gap-2.5"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${t.priority === 'high' ? 'bg-red-400' : t.priority === 'mid' ? 'bg-yellow-400' : 'bg-green-400'}`}/>
              <button onClick={() => toggleTask(t.id)}
                className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${t.done ? 'bg-navy border-navy' : 'border-gray-300'}`}>
                {t.done && <span className="text-gold2 text-xs">✓</span>}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium text-navy truncate ${t.done ? 'line-through text-muted' : ''}`}>{t.title}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: tagColors[t.sphere] || '#F5F0E8', color: tagTextColors[t.sphere] || '#2B3A6B' }}>
                    {sphereNames[t.sphere] || t.sphere}
                  </span>
                  {t.deadline && <span className="text-xs text-muted">{t.deadline}</span>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="h-4"/>
      </div>

      {/* AI reply strip */}
      <AnimatePresence>
        {(aiReply || loading) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="mx-5 mb-2 bg-white border border-gray-100 rounded-2xl px-3 py-2.5 flex items-start gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-navy text-gold2 flex-shrink-0">{p.name}</span>
            <p className="text-sm text-navy flex-1">
              {loading ? <span className="typing"><span/><span/><span/></span> : aiReply}
            </p>
          </motion.div>
        )}
        {pendingTask && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mx-5 mb-2 bg-gold-light border border-yellow-200 rounded-2xl px-3 py-2.5 flex items-center gap-2">
            <span className="text-gold text-sm flex-shrink-0">✚</span>
            <p className="text-sm text-navy flex-1">{pendingTask.sphere}: {pendingTask.title}</p>
            <button onClick={confirmTask} className="text-xs font-medium text-navy border border-navy rounded-lg px-2 py-1 flex-shrink-0">
              Добавить
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Radial mic area */}
      <div className="flex-shrink-0 flex flex-col items-center pb-2 pt-1">
        <p className="text-xs text-muted mb-1">{status}</p>
        <div className="relative w-44 h-28 flex items-center justify-center" ref={outerRef}>
          {/* Sectors */}
          <AnimatePresence>
            {showRing && (
              <motion.div className="absolute inset-0" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}>
                {[
                  { cls: 'top-0 left-1/2 -translate-x-1/2', idx: 0 },
                  { cls: 'top-1/2 right-0 -translate-y-1/2', idx: 1 },
                  { cls: 'bottom-0 left-1/2 -translate-x-1/2', idx: 2 },
                  { cls: 'top-1/2 left-0 -translate-y-1/2', idx: 3 },
                ].map(({ cls, idx }) => (
                  <div key={idx} className={`absolute w-12 h-12 rounded-full flex flex-col items-center justify-center gap-0.5 border transition-transform ${cls} ${curSector === idx ? 'scale-125 border-2' : 'border border-gray-200'}`}
                    style={{ background: SECTOR_COLORS[idx], borderColor: curSector === idx ? SECTOR_TC[idx] : undefined }}>
                    <span className="text-base pointer-events-none">{SECTOR_ICONS[idx]}</span>
                    <span className="text-[8px] font-medium pointer-events-none" style={{ color: SECTOR_TC[idx] }}>{SECTOR_LABELS[idx]}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          {/* Center mic button */}
          <button
            className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl z-10 relative transition-all select-none
              ${pressing ? 'scale-110 bg-navy2' : 'bg-navy'}
              ${loading ? 'bg-red-500 animate-pulse-mic' : ''}`}
            onMouseDown={onPressStart} onMouseMove={onPressMove} onMouseUp={onPressEnd}
            onTouchStart={onPressStart} onTouchMove={onPressMove} onTouchEnd={onPressEnd}>
            🎙
          </button>
        </div>
      </div>

      {/* Navbar */}
      <div className="flex justify-around items-center pb-8 pt-2 bg-white border-t border-gray-100 flex-shrink-0">
        {([
          { id: 'home', icon: '🏠', label: 'Главная' },
          { id: 'spheres', icon: '⭕', label: 'Сферы' },
          { id: 'calendar', icon: '📅', label: 'Календарь' },
          { id: 'docs', icon: '📁', label: 'Документы' },
          { id: 'analytics', icon: '📊', label: 'Анализ' },
        ] as { id: NavTab; icon: string; label: string }[]).map(item => (
          <button key={item.id} onClick={() => setTab(item.id)}
            className={`flex flex-col items-center gap-0.5 px-2 transition-all ${tab === item.id ? 'opacity-100' : 'opacity-40'}`}>
            <span className="text-xl">{item.icon}</span>
            <span className={`text-[9px] font-medium ${tab === item.id ? 'text-navy' : 'text-muted'}`}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
