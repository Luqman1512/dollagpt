import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Plus, Send, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAuth } from '@/contexts/AuthContext'
import { useConversations } from '@/hooks/useConversations'
import { sendChatMessage, ChatMessage } from '@/lib/aiml-api'
import ChatSidebar from '@/components/chat/ChatSidebar'
import ChatMessageComponent from '@/components/chat/ChatMessage'
import UserMenu from '@/components/chat/UserMenu'
import EmptyState from '@/components/chat/EmptyState'
import TypingIndicator from '@/components/chat/TypingIndicator'

export default function ChatPage() {
  const { user } = useAuth()
  const {
    conversations,
    currentConversation,
    messages,
    createConversation,
    selectConversation,
    addMessage,
    updateConversation,
    deleteConversation,
    clearCurrentConversation,
    searchConversations,
    setMessages,
  } = useConversations()

  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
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
    setInput('')
    setIsLoading(true)
    setStreamingContent('')

    // Create conversation if not exists
    let conversationId = currentConversation?.id
    if (!conversationId) {
      const newConv = await createConversation()
      if (!newConv) {
        setIsLoading(false)
        return
      }
      conversationId = newConv.id
    }

    // Add user message optimistically
    await addMessage(userMessage, 'user')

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
      const response = await sendChatMessage(chatMessages, (chunk) => {
        fullResponse += chunk
        setStreamingContent(fullResponse)
      })

      // If no streaming, use direct response
      if (!fullResponse && response) {
        fullResponse = response
      }

      // Save AI response
      await addMessage(fullResponse, 'assistant')
      setStreamingContent('')
    } catch (error) {
      console.error('Error sending message:', error)
      // Add error message
      setMessages(prev => [...prev, {
        id: 'error-' + Date.now(),
        conversation_id: conversationId!,
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        created_at: new Date().toISOString(),
      }])
    }

    setIsLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleNewChat = () => {
    clearCurrentConversation()
    setIsSidebarOpen(false)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion)
    textareaRef.current?.focus()
  }

  return (
    <div className="h-screen flex bg-background noise-bg">
      {/* Sidebar */}
      <ChatSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        conversations={conversations}
        currentConversation={currentConversation}
        onSelectConversation={(conv) => {
          selectConversation(conv)
          setIsSidebarOpen(false)
        }}
        onNewChat={handleNewChat}
        onDeleteConversation={deleteConversation}
        onRenameConversation={(id, title) => updateConversation(id, { title })}
        onSearch={searchConversations}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="font-display text-xl font-bold text-gradient">
              DOLLAH GPT
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNewChat}
              className="hover:bg-white/10"
            >
              <Plus className="w-5 h-5" />
            </Button>
            <UserMenu />
          </div>
        </header>

        {/* Messages Area */}
        <ScrollArea className="flex-1 px-4">
          <div className="max-w-3xl mx-auto py-8">
            {messages.length === 0 && !streamingContent ? (
              <EmptyState onSuggestionClick={handleSuggestionClick} />
            ) : (
              <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <ChatMessageComponent message={message} />
                  </motion.div>
                ))}

                {streamingContent && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <ChatMessageComponent
                      message={{
                        id: 'streaming',
                        conversation_id: currentConversation?.id || '',
                        role: 'assistant',
                        content: streamingContent,
                        created_at: new Date().toISOString(),
                      }}
                    />
                  </motion.div>
                )}

                {isLoading && !streamingContent && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start mb-6"
                  >
                    <TypingIndicator />
                  </motion.div>
                )}
              </AnimatePresence>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 border-t border-border/50 bg-card/30 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-end gap-2 p-3 rounded-2xl bg-background/50 border border-border/50 focus-within:border-white/30 transition-colors">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message DOLLAH GPT..."
                className="flex-1 min-h-[24px] max-h-[200px] bg-transparent border-0 resize-none focus:ring-0 focus-visible:ring-0 p-0 text-base placeholder:text-muted-foreground"
                rows={1}
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="shrink-0 h-10 w-10 rounded-xl bg-white text-black hover:bg-white/90 disabled:opacity-30 transition-all duration-200 active:scale-95"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              DOLLAH GPT can make mistakes. Consider checking important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
