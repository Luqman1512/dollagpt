import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, MessageSquare, LogIn } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { sendChatMessage, ChatMessage } from '@/lib/aiml-api'
import ChatMessageComponent from '@/components/chat/ChatMessage'
import TypingIndicator from '@/components/chat/TypingIndicator'

interface LocalMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export default function FreeChatPage() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState<LocalMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingContent])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    console.log('Sending message:', userMessage)
    setInput('')
    setIsLoading(true)
    setStreamingContent('')

    // Add user message
    const newUserMessage: LocalMessage = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: userMessage,
      created_at: new Date().toISOString(),
    }
    console.log('Adding user message:', newUserMessage)
    setMessages(prev => [...prev, newUserMessage])

    try {
      // Prepare messages for API
      const chatMessages: ChatMessage[] = [
        ...messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user' as const, content: userMessage },
      ]

      // Stream response
      let fullResponse = ''
      console.log('Calling API with messages:', chatMessages)
      const response = await sendChatMessage(chatMessages, (chunk) => {
        fullResponse += chunk
        setStreamingContent(fullResponse)
      })
      console.log('API Response:', response, 'Full response:', fullResponse)

      // If no streaming, use direct response
      if (!fullResponse && response) {
        fullResponse = response
      }

      if (!fullResponse) {
        throw new Error('No response from API')
      }

      // Add AI response
      const aiMessage: LocalMessage = {
        id: 'ai-' + Date.now(),
        role: 'assistant',
        content: fullResponse,
        created_at: new Date().toISOString(),
      }
      console.log('Adding AI message:', aiMessage)
      setMessages(prev => [...prev, aiMessage])
      setStreamingContent('')
      setIsLoading(false)
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: LocalMessage = {
        id: 'error-' + Date.now(),
        role: 'assistant',
        content: `Maaf, berlaku ralat: ${error instanceof Error ? error.message : 'Unknown error'}`,
        created_at: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMessage])
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const suggestions = [
    'Apa khabar?',
    'Bagaimana cuaca hari ini?',
    'Ceritakan tentang AI',
    'Apa makanan kegemaran?',
  ]

  return (
    <div className="h-screen flex flex-col bg-background noise-bg">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-black" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg">DOLLAH GPT</h1>
            <p className="text-xs text-muted-foreground">Free Chat (No History)</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => navigate('/')}
        >
          <LogIn className="w-4 h-4" />
          Sign In
        </Button>
      </header>

      {/* Chat Area */}
      <ScrollArea className="flex-1">
        <div className="max-w-3xl mx-auto p-4">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-16 px-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-6">
                <MessageSquare className="w-8 h-8 text-white/60" />
              </div>
              <h2 className="font-display text-2xl font-bold mb-2">
                Free Chat Mode
              </h2>
              <p className="text-muted-foreground text-center mb-8 max-w-md">
                Cuba DOLLAH GPT secara percuma! Chat history tidak akan disimpan. 
                Sign in untuk save conversation anda.
              </p>
              <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInput(suggestion)
                      textareaRef.current?.focus()
                    }}
                    className="p-3 rounded-xl bg-card/50 border border-border/50 text-sm text-left hover:bg-card/80 hover:border-white/20 transition-all duration-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <ChatMessageComponent
                  key={message.id}
                  message={message}
                />
              ))}
              {streamingContent && (
                <ChatMessageComponent
                  key="streaming"
                  message={{
                    id: 'streaming',
                    conversation_id: '',
                    role: 'assistant',
                    content: streamingContent,
                    created_at: new Date().toISOString(),
                  }}
                  isStreaming
                />
              )}
              {isLoading && !streamingContent && (
                <TypingIndicator />
              )}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Info Banner */}
      <div className="px-4 py-2 bg-card/30 border-t border-border/30">
        <p className="text-xs text-muted-foreground text-center">
          💡 Chat history tidak disimpan. <button onClick={() => navigate('/')} className="text-white underline hover:no-underline">Sign in</button> untuk save conversation.
        </p>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-end gap-2">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="min-h-[52px] max-h-[200px] resize-none pr-12 bg-card border-border/50 focus:border-white/30"
              rows={1}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="absolute right-2 bottom-2 h-8 w-8 bg-white text-black hover:bg-white/90 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Press Enter to send, Shift + Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}
