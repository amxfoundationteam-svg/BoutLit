'use client'
import { useEffect, useState } from 'react'

type Tx = { id: string; type: string; amount: number; note: string | null; createdAt: string }

export default function WalletPage() {
  const [balance, setBalance]   = useState<number>(0)
  const [txs, setTxs]           = useState<Tx[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetch('/api/wallet').then(r => r.json()).then(d => {
      setBalance(d.balance)
      setTxs(d.transactions)
      setLoading(false)
    })
  }, [])

  const typeStyle = (t: string) =>
    t === 'REWARD' ? 'text-green-600' : t === 'SPEND' ? 'text-red-500' : 'text-gray-500'
  const typeLabel = (t: string) =>
    t === 'REWARD' ? '+ Cashback' : t === 'SPEND' ? '- Used' : '↑ Withdrawal'

  if (loading) return <div className="flex min-h-screen items-center justify-center text-gray-400">Loading…</div>

  return (
    <div className="mx-auto max-w-xl px-4 pt-24 pb-10 space-y-8">
      {/* Balance card */}
      <div className="rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 p-8 text-white shadow-lg">
        <p className="text-sm font-medium opacity-80">Available balance</p>
        <p className="mt-1 text-5xl font-bold">${(balance / 100).toFixed(2)}</p>
        <p className="mt-3 text-xs opacity-70">Earn 15% cashback on every purchase. Use at checkout.</p>
      </div>

      {/* How it works */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-600 space-y-2">
        <p className="font-semibold text-gray-800">How BoutLit rewards work</p>
        <p>Every time you buy, BoutLit charges a 20% platform fee — and gives <strong>15% straight back to you</strong> as wallet credits.</p>
        <p>Example: spend $100 → earn $15 in credits automatically.</p>
        <p>Credits apply at your next checkout (toggle "Use wallet credits" at checkout).</p>
      </div>

      {/* Transaction history */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">Transaction history</h2>
        {txs.length === 0 ? (
          <p className="text-sm text-gray-400">No transactions yet. Make your first purchase to earn rewards!</p>
        ) : (
          <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white overflow-hidden">
            {txs.map(tx => (
              <div key={tx.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className={`text-sm font-medium ${typeStyle(tx.type)}`}>{typeLabel(tx.type)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{tx.note ?? tx.type}</p>
                  <p className="text-xs text-gray-300">{new Date(tx.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-sm font-semibold ${tx.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {tx.amount > 0 ? '+' : ''}${(Math.abs(tx.amount) / 100).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
