'use client'
import { useEffect, useState } from 'react'

type Order = {
  id: string; quantity: number; subtotal: number; rewardAmount: number
  walletAmountApplied: number; status: string; createdAt: string
  product: { title: string; imageUrl: string | null }
}

const statusColors: Record<string, string> = {
  PAID:      'bg-green-100 text-green-700',
  PENDING:   'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-red-100 text-red-600',
  REFUNDED:  'bg-gray-100 text-gray-500',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/orders').then(r => r.json()).then(d => { setOrders(d); setLoading(false) })
  }, [])

  if (loading) return <div className="flex min-h-screen items-center justify-center text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-3xl px-4 pt-24 pb-10 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Your orders</h1>
      {orders.length === 0 ? (
        <p className="text-gray-400">No orders yet. Go watch a stream and buy something!</p>
      ) : (
        <div className="space-y-3">
          {orders.map(o => (
            <div key={o.id} className="rounded-2xl border border-gray-100 bg-white p-5 flex gap-4">
              {o.product.imageUrl && (
                <img src={o.product.imageUrl} alt={o.product.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-gray-800 truncate">{o.product.title}</p>
                  <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[o.status] ?? 'bg-gray-100 text-gray-500'}`}>
                    {o.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">Qty: {o.quantity} · ${(o.subtotal / 100).toFixed(2)}</p>
                {o.walletAmountApplied > 0 && (
                  <p className="text-xs text-blue-500">−${(o.walletAmountApplied / 100).toFixed(2)} wallet credits applied</p>
                )}
                {o.status === 'PAID' && (
                  <p className="text-xs text-green-600 font-medium mt-1">+${(o.rewardAmount / 100).toFixed(2)} cashback earned</p>
                )}
                <p className="text-xs text-gray-300 mt-1">{new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
