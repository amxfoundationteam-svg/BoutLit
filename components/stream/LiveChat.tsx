'use client'
import { useEffect, useRef, useState } from 'react'
import Pusher from 'pusher-js'

interface Message { userId: string; name: string; message: string; ts: number }
interface Props    { channel: string }

export function LiveChat({ channel }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput]       = useState('')
  const [sending, setSending]   = useState(false)
  const bottomRef               = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    })
    const ch = pusher.subscribe(`stream-${channel}`)
    ch.bind('chat-message', (data: Message) => {
      setMessages(m => [...m.slice(-199), data])
    })
    return () => { ch.unbind_all(); pusher.unsubscribe(`stream-${channel}`) }
  }, [channel])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || sending) return
    setSending(true)
    await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel, message: input.trim() }),
    })
    setInput('')
    setSending(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
        {messages.map((m, i) => (
          <div key={i}>
            <span className="font-semibold text-gray-800">{m.name}: </span>
            <span className="text-gray-600">{m.message}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} className="border-t border-gray-100 p-3 flex gap-2">
        <input
          value={input} onChange={e => setInput(e.target.value)}
          placeholder="Say something…"
          className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
        />
        <button type="submit" disabled={sending || !input.trim()}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-40">
          Send
        </button>
      </form>
    </div>
  )
}
