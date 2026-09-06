# AiKigai

Speak Your Ikigai — AI Makes It Happen

## Быстрый старт

### 1. Установи зависимости
```bash
npm install
```

### 2. Добавь API ключ
Открой файл `.env.local` и вставь свой ключ Anthropic:
```
ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Запусти приложение
```bash
npm run dev
```

Открой http://localhost:3000

## Деплой на Vercel

1. Зайди на vercel.com
2. Импортируй этот репозиторий
3. Добавь переменную окружения `ANTHROPIC_API_KEY`
4. Нажми Deploy

## Стек

- **Next.js 14** — фреймворк
- **TypeScript** — типизация  
- **Tailwind CSS** — стили
- **Framer Motion** — анимации
- **Claude API** — AI мозг
- **Zustand** — стейт менеджмент

## Структура

```
app/
  page.tsx          — роутер (splash/onboarding/home)
  layout.tsx        — корневой layout
  globals.css       — стили и шрифты
  api/ai/route.ts   — прокси к Anthropic API

components/screens/
  Splash.tsx        — заставка
  Onboarding.tsx    — онбординг с выбором персонажа
  Home.tsx          — главный экран с радиальным меню
  SphereChat.tsx    — чат с AI по каждой сфере
  CalendarScreen.tsx — календарь и документы

lib/
  ai.ts             — хелпер для вызова AI
  store.ts          — глобальный стейт (Zustand)
```
