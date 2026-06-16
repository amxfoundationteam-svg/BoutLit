'use client'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { WalletBadge } from '@/components/wallet/WalletBadge'
import { useState } from 'react'

export function Navbar() {
  const { data: session } = useSession()
  const role = (session?.user as any)?.role
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2">
      <nav className="rounded-full bg-white/90 backdrop-blur shadow-lg border border-gray-100 px-4 py-2 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-extrabold text-xl text-red-600 tracking-tight">
          <span className="inline-block w-7 h-7 rounded-full bg-red-600 text-white text-xs flex items-center justify-center font-black">B</span>
          BoutLit
        </Link>

        {/* Center nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/" className="px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors">Home</Link>
          <Link href="/browse" className="px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors">Browse</Link>
          <Link href="/feed" className="px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors">Live Now</Link>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {session ? (
            <>
              {role === 'BUYER' && <WalletBadge />}
              {role === 'SELLER' && (
                <Link href="/seller/dashboard" className="hidden md:block px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600">
                  Dashboard
                </Link>
              )}
              <Link href="/orders" className="hidden md:block px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600">Orders</Link>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="rounded-full border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden md:block px-3 py-1.5 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600">
                Log in
              </Link>
              <Link href="/register" className="rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors shadow-sm">
                Sign up free
              </Link>
            </>
          )}
        </div>
      </nav>
    </div>
  )
}
