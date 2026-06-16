'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export function WalletBadge() {
  const [balance, setBalance] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/wallet').then(r => r.json()).then(d => setBalance(d.balance))
  }, [])

  if (balance === null) return null

  return (
    <Link href="/wallet" className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700 hover:bg-green-100">
      <span>💰</span>
      <span>${(balance / 100).toFixed(2)}</span>
    </Link>
  )
}
