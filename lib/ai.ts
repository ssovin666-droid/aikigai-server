export interface Message {
  role: 'user' | 'assistant'
  content: string
}

/** Anthropic requires alternating roles, starting with user. */
export function normalizeMessages(messages: Message[]): Message[] {
  const firstUserIdx = messages.findIndex(m => m.role === 'user')
  if (firstUserIdx === -1) return []

  const result: Message[] = [{ ...messages[firstUserIdx] }]

  for (let i = firstUserIdx + 1; i < messages.length; i++) {
    const m = messages[i]
    const last = result[result.length - 1]

    if (m.role === last.role) {
      if (m.role === 'user') {
        result[result.length - 1] = {
          role: 'user',
          content: `${last.content}\n\n${m.content}`,
        }
      } else {
        result[result.length - 1] = { ...m }
      }
    } else {
      result.push({ ...m })
    }
  }

  return result
}

export async function askAI(
  messages: Message[],
  system: string,
  maxTokens = 600
): Promise<string> {
  if (messages.length === 0 || messages[0].role === 'assistant') {
    return ''
  }

  const apiMessages = normalizeMessages(messages)
  if (apiMessages.length === 0) {
    return ''
  }

  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: maxTokens,
      system,
      messages: apiMessages,
    }),
  })

  const data = await res.json()
  if (data.error) return 'Ошибка: ' + data.error.message
  return data.content?.map((b: { text?: string }) => b.text || '').join('') || ''
}

// Parse JSON safely from AI response
export function parseJSON(raw: string): any {
  try {
    return JSON.parse(raw.replace(/```json|```/g, '').trim())
  } catch {
    return null
  }
}
