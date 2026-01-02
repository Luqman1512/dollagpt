const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function sendChatMessage(
  messages: ChatMessage[],
  onChunk?: (chunk: string) => void
): Promise<string> {
  console.log('sendChatMessage called with', messages.length, 'messages')
  console.log('API Key exists:', !!OPENAI_API_KEY)
  
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured')
  }

  const requestBody = {
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are DOLLAH GPT, an intelligent and helpful AI assistant. Be concise, friendly, and helpful in your responses.',
      },
      ...messages,
    ],
  }
  
  console.log('Sending request to OpenAI:', requestBody)

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify(requestBody),
  })

  console.log('Response status:', response.status)

  if (!response.ok) {
    const errorText = await response.text()
    console.error('OpenAI API Error:', response.status, errorText)
    throw new Error(`Failed to get response from AI: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  console.log('Response data:', data)
  const content = data.choices?.[0]?.message?.content || ''
  console.log('Extracted content:', content)
  
  // Simulate streaming for better UX
  if (onChunk && content) {
    const words = content.split(' ')
    for (let i = 0; i < words.length; i++) {
      const word = words[i] + (i < words.length - 1 ? ' ' : '')
      onChunk(word)
      await new Promise(resolve => setTimeout(resolve, 30))
    }
  }

  return content
}
