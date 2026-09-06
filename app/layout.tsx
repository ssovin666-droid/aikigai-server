import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AiKigai',
  description: 'Speak Your Ikigai — AI Makes It Happen',
  manifest: '/manifest.json',
  themeColor: '#F5F0E8',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'AiKigai' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-cream overflow-hidden h-screen">
        {children}
      </body>
    </html>
  )
}
