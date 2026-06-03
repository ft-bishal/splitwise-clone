'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { format } from 'date-fns'
import { Send, MessageSquare, Loader2 } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { pusherClient } from '@/lib/pusher-client'
import { UserAvatar } from '@/components/shared/UserAvatar'

type Message = {
  id: string
  content: string
  createdAt: string | Date
  user: { id: string; name: string; avatarUrl: string | null }
}

type ExpenseChatProps = {
  expenseId: string
  initialMessages?: Message[]
}

export function ExpenseChat({ expenseId, initialMessages = [] }: ExpenseChatProps) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Subscribe to Pusher channel
  useEffect(() => {
    const channel = pusherClient.subscribe(`expense-chat-${expenseId}`)

    channel.bind('new-message', (data: Message) => {
      setMessages((prev) => {
        // Avoid duplicates
        if (prev.some((m) => m.id === data.id)) return prev
        return [...prev, data]
      })
    })

    return () => {
      pusherClient.unsubscribe(`expense-chat-${expenseId}`)
    }
  }, [expenseId])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || sending) return
    const content = input.trim()
    setInput('')
    setSending(true)

    try {
      await axios.post(`/api/expenses/${expenseId}/messages`, { content })
    } catch {
      toast.error('Failed to send message')
      setInput(content) // restore on error
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
        <MessageSquare size={16} className="text-brand-primary" />
        <span className="font-semibold text-slate-900 text-sm">
          Chat ({messages.length})
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[200px] max-h-[400px]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <MessageSquare size={28} className="text-slate-300 mb-2" />
            <p className="text-sm text-slate-400">
              No messages yet. Start a conversation!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.user.id === session?.user?.id
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}
              >
                <UserAvatar
                  name={msg.user.name}
                  avatarUrl={msg.user.avatarUrl}
                  size="sm"
                />
                <div
                  className={`max-w-[70%] ${
                    isMe ? 'items-end' : 'items-start'
                  } flex flex-col gap-0.5`}
                >
                  <span className={`text-xs text-slate-400 ${isMe ? 'text-right' : ''}`}>
                    {isMe ? 'You' : msg.user.name} ·{' '}
                    {format(new Date(msg.createdAt), 'h:mm a')}
                  </span>
                  <div
                    className={`px-3 py-2 rounded-2xl text-sm ${
                      isMe
                        ? 'bg-brand-primary text-white rounded-tr-sm'
                        : 'bg-slate-100 text-slate-900 rounded-tl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-slate-100">
        <div className="flex gap-2">
          <input
            id="chat-input"
            type="text"
            placeholder="Add a comment..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input-field flex-1"
            disabled={sending}
          />
          <button
            id="chat-send"
            onClick={sendMessage}
            disabled={!input.trim() || sending}
            className="btn-primary px-4 py-2 flex items-center gap-1.5 disabled:opacity-50"
          >
            {sending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
