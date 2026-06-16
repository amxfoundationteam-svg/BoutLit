'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

type Stream = {
  id: string; title: string; status: string; thumbnailUrl: string | null; category: string | null
  seller: { displayName: string; avatarUrl: string | null }
  products: Array<{ price: number }>
}

export default function FeedPage() {
  const [streams, setStreams] = useState<Stream[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/streams').then(r => r.json()).then(d => { setStreams(Array.isArray(d) ? d : []); setLoading(false) })
  }, [])

  const live = streams.filter(s => s.status === 'LIVE')
  const scheduled = streams.filter(s => s.status === 'SCHEDULED')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="h-20" />
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Live Now</h1>
            <p className="text-gray-500 text-sm mt-0.5">Shop live streams — earn 15% cashback automatically on every buy</p>
          </div>
          {live.length > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-red-100 text-red-600 px-3 py-1 text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse inline-block" />
              {live.length} live
            </span>
          )}
        </div>

        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1,2,3].map(i => (
              <div key={i} className="rounded-2xl bg-white border border-gray-100 overflow-hidden animate-pulse">
                <div className="aspect-video bg-gray-100" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <>
            {live.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse inline-block" /> Live streams
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {live.map(s => <StreamCard key={s.id} stream={s} />)}
                </div>
              </section>
            )}

            {scheduled.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-gray-800 mb-3">📅 Coming up</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {scheduled.map(s => <StreamCard key={s.id} stream={s} />)}
                </div>
              </section>
            )}

            {streams.length === 0 && (
              <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white p-16 text-center">
                <div className="text-5xl mb-4">🎥</div>
                <p className="text-gray-500 font-medium">No live streams yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  <Link href="/register" className="text-red-500 hover:underline">Sign up as a seller</Link> to start your first live stream
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function StreamCard({ stream }: { stream: Stream }) {
  const maxCashback = stream.products.length > 0
    ? (Math.max(...stream.products.map(p => p.price)) * 0.15 / 100).toFixed(2)
    : null

  return (
    <Link href={`/stream/${stream.id}`}
      className="group rounded-2xl bg-white border border-gray-100 overflow-hidden hover:shadow-lg hover:border-red-200 transition-all">
      <div className="aspect-video bg-gradient-to-br from-red-50 to-orange-50 relative overflow-hidden">
        {stream.thumbnailUrl ? (
          <img src={stream.thumbnailUrl} alt={stream.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🎥</div>
        )}
        {stream.status === 'LIVE' && (
          <span className="absolute top-3 left-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse inline-block" /> LIVE
          </span>
        )}
        {stream.category && (
          <span className="absolute top-3 right-3 rounded-full bg-black/50 backdrop-blur px-2 py-0.5 text-xs text-white font-medium">
            {stream.category}
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="font-semibold text-gray-800 truncate group-hover:text-red-600 transition-colors">{stream.title}</p>
        <p className="text-sm text-gray-500 mt-0.5">{stream.seller.displayName}</p>
        {maxCashback && (
          <p className="text-xs text-green-600 font-medium mt-2 flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-full bg-green-100 text-green-600 text-center leading-3">✓</span>
            Earn up to ${maxCashback} cashback
          </p>
        )}
      </div>
    </Link>
  )
}
