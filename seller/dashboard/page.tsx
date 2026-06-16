'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

type Stream  = { id: string; title: string; status: string; createdAt: string }
type Product = { id: string; title: string; price: number; inventory: number }

export default function SellerDashboard() {
  const searchParams = useSearchParams()
  const stripeStatus = searchParams.get('stripe')

  const [stripeOnboarded, setStripeOnboarded] = useState<boolean | null>(null)
  const [streams,  setStreams]  = useState<Stream[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/stripe/connect').then(r => r.json()),
      fetch('/api/streams').then(r => r.json()),
      fetch('/api/products').then(r => r.json()),
    ]).then(([stripe, s, p]) => {
      setStripeOnboarded(stripe.onboarded)
      setStreams(Array.isArray(s) ? s : [])
      setProducts(Array.isArray(p) ? p : [])
      setLoading(false)
    })
  }, [])

  async function connectStripe() {
    const res = await fetch('/api/stripe/connect', { method: 'POST' })
    const { url } = await res.json()
    window.location.href = url
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-5xl px-4 pt-24 pb-10 space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Seller Dashboard</h1>
        <Link href="/seller/streams/new"
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
          + New stream
        </Link>
      </div>

      {stripeStatus === 'success' && (
        <div className="rounded-xl bg-green-50 border border-green-200 px-5 py-4 text-sm text-green-700">
          Stripe account connected! You can now receive payments.
        </div>
      )}

      {/* Stripe Connect banner */}
      {!stripeOnboarded && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-orange-800">Connect Stripe to start selling</p>
            <p className="text-sm text-orange-600 mt-1">You keep 80% of every sale. BoutLit handles tax, payouts, and fraud.</p>
          </div>
          <button onClick={connectStripe}
            className="flex-shrink-0 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700">
            Connect Stripe
          </button>
        </div>
      )}

      {/* Fee breakdown explainer */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 grid grid-cols-3 gap-6 text-center">
        {[
          { label: 'You receive',     value: '80%', color: 'text-green-600',  desc: 'per sale' },
          { label: 'Buyer cashback',  value: '15%', color: 'text-blue-600',   desc: 'of sale price' },
          { label: 'Platform fee',    value: '5%',  color: 'text-gray-400',   desc: 'net (of the 20%)' },
        ].map(item => (
          <div key={item.label}>
            <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
            <p className="text-sm font-medium text-gray-700 mt-1">{item.label}</p>
            <p className="text-xs text-gray-400">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Streams */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-gray-800">Your streams</h2>
        {streams.length === 0 ? (
          <p className="text-sm text-gray-400">No streams yet. <Link href="/seller/streams/new" className="text-red-600 hover:underline">Create your first stream.</Link></p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {streams.map(s => (
              <div key={s.id} className="rounded-xl border border-gray-100 bg-white p-5 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">{s.title}</p>
                  <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                    s.status === 'LIVE' ? 'bg-red-100 text-red-700' :
                    s.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
                  }`}>{s.status}</span>
                </div>
                {s.status !== 'ENDED' && (
                  <Link href={`/seller/streams/${s.id}/live`}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
                    {s.status === 'LIVE' ? 'Go live' : 'Manage'}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Products */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Products</h2>
          <Link href="/seller/products/new" className="text-sm font-medium text-red-600 hover:underline">+ Add product</Link>
        </div>
        {products.length === 0 ? (
          <p className="text-sm text-gray-400">No products yet.</p>
        ) : (
          <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden divide-y divide-gray-100">
            {products.map(p => (
              <div key={p.id} className="flex items-center justify-between px-5 py-4">
                <p className="font-medium text-gray-800">{p.title}</p>
                <div className="flex items-center gap-6 text-sm text-gray-500">
                  <span>${(p.price / 100).toFixed(2)}</span>
                  <span className={p.inventory === 0 ? 'text-red-500' : ''}>{p.inventory} left</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
