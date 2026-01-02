import { useState, useEffect, useCallback } from 'react'
import { supabase, Conversation, Message } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export function useConversations() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  const fetchConversations = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (!error && data) {
      setConversations(data)
    }
  }, [user])

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  const createConversation = async (title?: string) => {
    if (!user) return null

    const { data, error } = await supabase
      .from('conversations')
      .insert({
        user_id: user.id,
        title: title || 'New Chat',
      })
      .select()
      .single()

    if (!error && data) {
      setConversations(prev => [data, ...prev])
      setCurrentConversation(data)
      setMessages([])
      return data
    }
    return null
  }

  const selectConversation = async (conversation: Conversation) => {
    setCurrentConversation(conversation)
    setLoading(true)

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true })

    if (!error && data) {
      setMessages(data)
    }
    setLoading(false)
  }

  const addMessage = async (content: string, role: 'user' | 'assistant') => {
    if (!currentConversation) return null

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: currentConversation.id,
        role,
        content,
      })
      .select()
      .single()

    if (!error && data) {
      setMessages(prev => [...prev, data])

      // Update conversation title if first message
      if (messages.length === 0 && role === 'user') {
        const title = content.slice(0, 50) + (content.length > 50 ? '...' : '')
        await updateConversation(currentConversation.id, { title })
      }

      // Update conversation timestamp
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', currentConversation.id)

      return data
    }
    return null
  }

  const updateConversation = async (id: string, updates: Partial<Conversation>) => {
    const { error } = await supabase
      .from('conversations')
      .update(updates)
      .eq('id', id)

    if (!error) {
      setConversations(prev =>
        prev.map(c => c.id === id ? { ...c, ...updates } : c)
      )
      if (currentConversation?.id === id) {
        setCurrentConversation(prev => prev ? { ...prev, ...updates } : null)
      }
    }
  }

  const deleteConversation = async (id: string) => {
    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', id)

    if (!error) {
      setConversations(prev => prev.filter(c => c.id !== id))
      if (currentConversation?.id === id) {
        setCurrentConversation(null)
        setMessages([])
      }
    }
  }

  const clearCurrentConversation = () => {
    setCurrentConversation(null)
    setMessages([])
  }

  const searchConversations = async (query: string) => {
    if (!user || !query.trim()) {
      fetchConversations()
      return
    }

    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', user.id)
      .ilike('title', `%${query}%`)
      .order('updated_at', { ascending: false })

    if (!error && data) {
      setConversations(data)
    }
  }

  return {
    conversations,
    currentConversation,
    messages,
    loading,
    createConversation,
    selectConversation,
    addMessage,
    updateConversation,
    deleteConversation,
    clearCurrentConversation,
    searchConversations,
    setMessages,
    fetchConversations,
  }
}
