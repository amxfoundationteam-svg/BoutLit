'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { VideoPlayer } from '@/components/stream/VideoPlayer'
import { LiveChat }    from '@/components/stream/LiveChat'
import { ProductCard } from '@/components/stream/ProductCard'

type Stream = {
  id: string; title: string; status: string; agoraChannel: string;
  seller: { displayName: string; avatarUrl: string | null }
  products: Array<{ id: string; title: string; price: number; inventory: number; imageUrl: string | null }>
}

export default function StreamViewerPage() {
  const { id }         = useParams<{ id: string }>()
  const { data: sess } = useSession()
  const [stream, setStream]         = useState<Stream | null>(null)
  const [agoraToken, setAgoraToken] = useState<string | null>(null)
  const [walletBalance, setBalance] = useState(0)

  useEffect(() => {
    fetch(`/api/streams/${id}`).then(r => r.json()).then(async d => {
      setStream(d)
      if (d.status === 'LIVE') {
        const tr = await fetch('/api/agora-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ channel: d.agoraChannel, uid: 0, role: 'subscriber' }),
        })
        const { token } = await tr.json()
        setAgoraToken(token)
      }
    })
    if (sess) {
      fetch('/api/wallet').then(r => r.json()).then(d => setBalance(d.balance ?? 0))
    }
  }, [id, sess])

  if (!stream) return <div className="flex min-h-screen items-center justify-center text-gray-400">Loading…</div>

  const isLive = stream.status === 'LIVE'

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-6">
      {/* Stream header */}
      <div className="mb-4 flex items-center gap-3">
        {stream.seller.avatarUrl && (
          <img src={stream.seller.avatarUrl} alt={stream.seller.displayName} className="w-10 h-10 rounded-full object-cover" />
        )}
        <div>
          <h1 className="font-bold text-gray-900">{stream.title}</h1>
          <p className="text-sm text-gray-500">{stream.seller.displayName}</p>
        </div>
        <span className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
          isLive ? 'bg-red-600 text-white animate-pulse' : 'bg-gray-200 text-gray-600'
        }`}>{isLive ? '🔴 LIVE' : stream.status}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[75vh]">
        {/* Video + products */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex-1 rounded-2xl overflow-hidden bg-black">
            {isLive && agoraToken ? (
              <VideoPlayer
                channel={stream.agoraChannel}
                token={agoraToken}
                appId={process.env.NEXT_PUBLIC_AGORA_APP_ID!}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500 text-sm">
                {stream.status === 'SCHEDULED' ? 'Stream hasn\'t started yet' : 'Stream has ended'}
              </div>
            )}
          </div>

          {/* Products row */}
          {stream.products.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {stream.products.map(p => (
                <div key={p.id} className="min-w-[220px]">
                  <ProductCard product={p} walletBalance={walletBalance} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live chat */}
        <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden flex flex-col">
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-semibold text-gray-800">Live chat</p>
          </div>
          {sess ? (
            <LiveChat channel={stream.agoraChannel} />
          ) : (
            <div className="flex-1 flex items-center justify-center p-4 text-center text-sm text-gray-400">
              <p><a href="/login" className="text-red-600 hover:underline">Sign in</a> to join the chat</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
