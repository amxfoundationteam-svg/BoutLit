'use client'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'

type Stream = {
  id: string; title: string; status: string; agoraChannel: string;
  products: Array<{ id: string; title: string; price: number; inventory: number; imageUrl: string | null }>
}

export default function HostLivePage() {
  const { id } = useParams<{ id: string }>()
  const [stream, setStream] = useState<Stream | null>(null)
  const [isLive, setIsLive] = useState(false)
  const clientRef = useRef<any>(null)
  const tracksRef = useRef<any[]>([])

  useEffect(() => {
    fetch(`/api/streams/${id}`).then(r => r.json()).then(d => {
      setStream(d)
      setIsLive(d.status === 'LIVE')
    })
  }, [id])

  async function toggleLive() {
    if (!stream) return

    if (!isLive) {
      // Start broadcasting
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default
      const tokenRes = await fetch('/api/agora-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: stream.agoraChannel, uid: 0, role: 'publisher' }),
      })
      const { token } = await tokenRes.json()

      const client = AgoraRTC.createClient({ mode: 'live', codec: 'h264' })
      client.setClientRole('host')
      await client.join(process.env.NEXT_PUBLIC_AGORA_APP_ID!, stream.agoraChannel, token, null)

      const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks()
      await client.publish([audioTrack, videoTrack])
      videoTrack.play('host-video')

      clientRef.current = client
      tracksRef.current = [audioTrack, videoTrack]

      await fetch(`/api/streams/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'LIVE' }),
      })
      setIsLive(true)
    } else {
      // Stop broadcasting
      tracksRef.current.forEach(t => { t.stop(); t.close() })
      await clientRef.current?.leave()
      clientRef.current = null
      tracksRef.current = []

      await fetch(`/api/streams/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ENDED' }),
      })
      setIsLive(false)
    }
  }

  if (!stream) return <div className="flex min-h-screen items-center justify-center text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-5xl px-4 pt-24 pb-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{stream.title}</h1>
          <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${
            isLive ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-gray-100 text-gray-500'
          }`}>{isLive ? '🔴 LIVE' : 'Offline'}</span>
        </div>
        <button
          onClick={toggleLive}
          className={`rounded-lg px-6 py-2.5 text-sm font-semibold text-white ${
            isLive ? 'bg-gray-700 hover:bg-gray-800' : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          {isLive ? 'End stream' : 'Go live'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Video preview */}
        <div className="col-span-2 aspect-video rounded-2xl bg-black overflow-hidden relative">
          <div id="host-video" className="w-full h-full" />
          {!isLive && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
              Camera preview will appear here when you go live
            </div>
          )}
        </div>

        {/* Pinned products */}
        <div className="space-y-3 overflow-y-auto max-h-[50vh]">
          <p className="text-sm font-semibold text-gray-700">Pinned products</p>
          {stream.products.length === 0 ? (
            <p className="text-xs text-gray-400">No products pinned. Add products from your dashboard.</p>
          ) : (
            stream.products.map(p => (
              <div key={p.id} className="rounded-xl border border-gray-100 bg-white p-4">
                {p.imageUrl && <img src={p.imageUrl} alt={p.title} className="w-full h-24 object-cover rounded-lg mb-2" />}
                <p className="text-sm font-medium text-gray-800">{p.title}</p>
                <p className="text-sm font-bold text-red-600">${(p.price / 100).toFixed(2)}</p>
                <p className="text-xs text-gray-400">{p.inventory} in stock</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
        Share your stream link: <strong>{typeof window !== 'undefined' ? window.location.origin : ''}/stream/{stream.id}</strong>
      </div>
    </div>
  )
}
