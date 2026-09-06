'use client'
import { useStore } from '@/lib/store'

type NavTab = 'home' | 'spheres' | 'calendar' | 'docs' | 'analytics'

function Navbar({ active, onChange }: { active: NavTab; onChange: (t: NavTab) => void }) {
  return (
    <div className="flex justify-around items-center pb-8 pt-2 bg-white border-t border-gray-100 flex-shrink-0">
      {([
        { id: 'home', icon: '🏠', label: 'Главная' },
        { id: 'spheres', icon: '⭕', label: 'Сферы' },
        { id: 'calendar', icon: '📅', label: 'Календарь' },
        { id: 'docs', icon: '📁', label: 'Документы' },
        { id: 'analytics', icon: '📊', label: 'Анализ' },
      ] as { id: NavTab; icon: string; label: string }[]).map(item => (
        <button key={item.id} onClick={() => onChange(item.id)}
          className={`flex flex-col items-center gap-0.5 px-2 ${active === item.id ? 'opacity-100' : 'opacity-40'}`}>
          <span className="text-xl">{item.icon}</span>
          <span className={`text-[9px] font-medium ${active === item.id ? 'text-navy' : 'text-muted'}`}>{item.label}</span>
        </button>
      ))}
    </div>
  )
}

function TopBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 pt-14 pb-3 px-5 flex-shrink-0">
      <div className="w-8 h-8 bg-navy rounded-lg flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 200 200" fill="none" className="w-5 h-5">
          <path d="M55 155 C45 145 35 128 38 108 C41 88 58 75 72 78 C68 62 67 46 76 36 C86 25 102 23 115 31 C122 35 126 44 124 54 C137 46 156 50 164 63 C172 76 169 94 157 103 C167 116 166 135 153 145 C141 154 125 152 117 141 C114 154 105 167 91 168 C77 169 66 159 65 146 C61 153 58 159 55 155Z" fill="#B09A3A"/>
        </svg>
      </div>
      <span className="font-syne font-black text-navy text-lg">{title}</span>
    </div>
  )
}

export function CalendarScreen({ onTabChange, activeTab }: { onTabChange: (t: NavTab) => void; activeTab: NavTab }) {
  const { tasks } = useStore()
  const days = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
  const today = new Date()
  const month = today.getMonth()
  const year = today.getFullYear()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const offset = firstDay === 0 ? 6 : firstDay - 1
  const monthName = today.toLocaleString('ru', { month: 'long', year: 'numeric' })

  const taskDays = new Set(tasks.map(t => {
    if (!t.deadline) return null
    const d = new Date(t.deadline)
    return d.getMonth() === month && d.getFullYear() === year ? d.getDate() : null
  }).filter(Boolean))

  const upcoming = tasks.filter(t => !t.done).slice(0, 5)

  return (
    <div className="h-screen bg-cream flex flex-col overflow-hidden">
      <TopBar title="Календарь"/>
      <div className="flex-1 overflow-y-auto px-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-syne font-bold text-navy text-lg capitalize">{monthName}</h2>
          <div className="flex gap-1">
            <button className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-muted text-sm">‹</button>
            <button className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-muted text-sm">›</button>
          </div>
        </div>
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1 mb-4">
          {days.map(d => <div key={d} className="text-center text-xs text-muted font-medium py-1">{d}</div>)}
          {Array(offset).fill(null).map((_, i) => <div key={'e'+i}/>)}
          {Array(daysInMonth).fill(null).map((_, i) => {
            const day = i + 1
            const isToday = day === today.getDate()
            const hasTask = taskDays.has(day)
            return (
              <div key={day} className={`relative text-center text-xs py-2 rounded-lg cursor-pointer ${isToday ? 'bg-navy text-cream font-bold' : 'text-navy hover:bg-white'}`}>
                {day}
                {hasTask && !isToday && <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold2"/>}
              </div>
            )
          })}
        </div>
        {/* Upcoming tasks */}
        <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">Ближайшее</p>
        <div className="space-y-2 mb-4">
          {upcoming.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center text-muted text-sm">Задач нет</div>
          ) : upcoming.map(t => (
            <div key={t.id} className="bg-white rounded-2xl border border-gray-100 px-3 py-2.5 flex items-center gap-2.5">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.priority === 'high' ? 'bg-red-400' : t.priority === 'mid' ? 'bg-yellow-400' : 'bg-green-400'}`}/>
              <p className="text-sm font-medium text-navy flex-1 truncate">{t.title}</p>
              {t.deadline && <span className="text-xs text-muted">{t.deadline}</span>}
            </div>
          ))}
        </div>
        <div className="h-4"/>
      </div>
      <Navbar active={activeTab} onChange={onTabChange}/>
    </div>
  )
}

export default CalendarScreen

export function DocumentsScreen({ onTabChange, activeTab }: { onTabChange: (t: NavTab) => void; activeTab: NavTab }) {
  const folders = [
    { icon: '🪪', name: 'Паспорта',  count: 3, bg: '#E8EDF8' },
    { icon: '✈️', name: 'Билеты',    count: 7, bg: '#F5F0FD' },
    { icon: '🏥', name: 'Здоровье',  count: 12, bg: '#FDF0F0' },
    { icon: '👨‍👩‍👧', name: 'Семья',    count: 5, bg: '#E8F4F0' },
  ]
  const recent = [
    { icon: '📄', name: 'Паспорт_2024.pdf',         date: '12 янв 2024',   color: '#E24B4A' },
    { icon: '📄', name: 'Билет_Москва.pdf',          date: 'сегодня',       color: '#2B3A6B' },
    { icon: '📄', name: 'Анализы_апрель_2026.pdf',   date: '3 апр 2026',    color: '#B09A3A' },
  ]
  return (
    <div className="h-screen bg-cream flex flex-col overflow-hidden">
      <TopBar title="Документы"/>
      <div className="flex-1 overflow-y-auto px-5">
        {/* Search */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl px-4 py-2.5 mb-4">
          <span className="text-muted text-sm">🔍</span>
          <input className="flex-1 bg-transparent text-sm text-navy outline-none placeholder:text-muted" placeholder="Найди мой паспорт..."/>
        </div>
        {/* Folders */}
        <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">Папки</p>
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          {folders.map(f => (
            <button key={f.name} className="bg-white border border-gray-100 rounded-2xl p-3 flex items-center gap-3 active:scale-95 transition-transform text-left">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: f.bg }}>{f.icon}</div>
              <div><p className="text-sm font-medium text-navy">{f.name}</p><p className="text-xs text-muted">{f.count} файлов</p></div>
            </button>
          ))}
        </div>
        {/* Recent */}
        <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">Последние</p>
        <div className="space-y-2 mb-4">
          {recent.map(r => (
            <div key={r.name} className="bg-white border border-gray-100 rounded-2xl px-3 py-2.5 flex items-center gap-3">
              <span className="text-xl" style={{ color: r.color }}>📄</span>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium text-navy truncate">{r.name}</p><p className="text-xs text-muted">{r.date}</p></div>
              <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-muted text-sm">👁</button>
            </div>
          ))}
        </div>
        <div className="h-4"/>
      </div>
      <Navbar active={activeTab} onChange={onTabChange}/>
    </div>
  )
}
