'use client'
import { motion } from 'framer-motion'

export default function Splash({ onStart }: { onStart: () => void }) {
  return (
    <div className="h-screen bg-cream flex flex-col items-center justify-between px-8 py-20 overflow-hidden relative">
      {/* Wave decoration */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">
        <path d="M-20 260 Q140 160 220 300 Q300 440 450 260" stroke="#2B3A6B" strokeWidth="0.6" fill="none" opacity="0.11"/>
        <path d="M-20 285 Q150 178 235 325 Q318 460 458 278" stroke="#2B3A6B" strokeWidth="0.5" fill="none" opacity="0.08"/>
        <path d="M0 510 Q155 428 278 518 Q368 592 458 478" stroke="#8B7A2E" strokeWidth="0.6" fill="none" opacity="0.1"/>
        <circle cx="252" cy="158" r="6" fill="#8B7A2E" opacity="0.3"/>
        <circle cx="288" cy="208" r="4" fill="#8B7A2E" opacity="0.22"/>
      </svg>

      <motion.div
        className="flex flex-col items-center gap-4 z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo */}
        <div className="w-32 h-32 flex items-center justify-center">
          <svg viewBox="0 0 200 200" fill="none" className="w-full h-full">
            <path d="M55 155 C45 145 35 128 38 108 C41 88 58 75 72 78 C68 62 67 46 76 36 C86 25 102 23 115 31 C122 35 126 44 124 54 C137 46 156 50 164 63 C172 76 169 94 157 103 C167 116 166 135 153 145 C141 154 125 152 117 141 C114 154 105 167 91 168 C77 169 66 159 65 146 C61 153 58 159 55 155Z" fill="#B09A3A"/>
            <path d="M55 155 C45 145 35 128 38 108 C41 88 58 75 72 78 C68 62 67 46 76 36 C86 25 102 23 115 31 C122 35 126 44 124 54 C137 46 156 50 164 63 C172 76 169 94 157 103 C167 116 166 135 153 145 C141 154 125 152 117 141 C114 154 105 167 91 168 C77 169 66 159 65 146 C61 153 58 159 55 155Z" stroke="#2B3A6B" strokeWidth="4" fill="none"/>
            <ellipse cx="78" cy="116" rx="15" ry="18" fill="#F5F0E8"/>
            <circle cx="148" cy="40" r="9" fill="#B09A3A" stroke="#2B3A6B" strokeWidth="3"/>
            <circle cx="171" cy="88" r="6" fill="#B09A3A" stroke="#2B3A6B" strokeWidth="2.5"/>
          </svg>
        </div>

        <h1 className="font-syne text-5xl font-black text-navy tracking-tight">AiKigai</h1>
        <p className="text-muted text-sm text-center leading-relaxed">
          Speak Your Ikigai<br/>AI Makes It Happen
        </p>
      </motion.div>

      <motion.div
        className="flex flex-col items-center gap-3 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <button
          onClick={onStart}
          className="bg-navy text-cream px-10 py-4 rounded-full font-medium text-base flex items-center gap-2 active:scale-95 transition-transform"
        >
          <span>🎙</span> Say your plan
        </button>
        <p className="text-xs text-muted">Твой личный AI-ассистент</p>
      </motion.div>
    </div>
  )
}
