'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

const CATEGORIES = [
  { name: 'Apparel & Clothing', emoji: '👗', color: 'from-pink-50 to-rose-50' },
  { name: 'Footwear & Shoes', emoji: '👟', color: 'from-blue-50 to-indigo-50' },
  { name: 'Accessories & Jewelry', emoji: '💍', color: 'from-yellow-50 to-amber-50' },
  { name: 'Beauty & Personal Care', emoji: '💄', color: 'from-fuchsia-50 to-pink-50' },
  { name: 'Health & Wellness', emoji: '💊', color: 'from-green-50 to-emerald-50' },
  { name: 'Electronics & Gadgets', emoji: '📱', color: 'from-sky-50 to-blue-50' },
  { name: 'Home & Kitchen', emoji: '🏠', color: 'from-orange-50 to-amber-50' },
  { name: 'Furniture & Home Decor', emoji: '🛋️', color: 'from-stone-50 to-gray-50' },
  { name: 'Pet Supplies', emoji: '🐾', color: 'from-lime-50 to-green-50' },
  { name: 'Toys & Games', emoji: '🧸', color: 'from-purple-50 to-violet-50' },
  { name: 'Books & Media', emoji: '📚', color: 'from-teal-50 to-cyan-50' },
  { name: 'Sports & Outdoors', emoji: '⚽', color: 'from-emerald-50 to-teal-50' },
  { name: 'Automotive', emoji: '🚗', color: 'from-zinc-50 to-slate-50' },
  { name: 'Baby & Kids', emoji: '👶', color: 'from-rose-50 to-pink-50' },
  { name: 'Groceries & Food', emoji: '🛒', color: 'from-green-50 to-lime-50' },
  { name: 'Beverages & Snacks', emoji: '🥤', color: 'from-cyan-50 to-sky-50' },
  { name: 'Office Supplies', emoji: '📎', color: 'from-blue-50 to-indigo-50' },
  { name: 'Tools & Home Improvement', emoji: '🔧', color: 'from-orange-50 to-red-50' },
  { name: 'Garden & Outdoor', emoji: '🌱', color: 'from-lime-50 to-emerald-50' },
  { name: 'Luggage & Travel', emoji: '🧳', color: 'from-amber-50 to-yellow-50' },
  { name: 'Holiday Collections', emoji: '🎄', color: 'from-red-50 to-rose-50' },
  { name: 'Digital Products', emoji: '💻', color: 'from-violet-50 to-purple-50' },
  { name: 'Subscriptions', emoji: '🔔', color: 'from-yellow-50 to-orange-50' },
  { name: 'Gift Cards', emoji: '🎁', color: 'from-pink-50 to-fuchsia-50' },
]

function BrowseContent() {
  const params = useSearchParams()
  const active = params.get('category')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="h-20" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Browse Categories</h1>
          <p className="text-gray-500 mt-1">Shop live streams by category. Earn 15% cashback on every purchase.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/browse?category=${encodeURIComponent(cat.name)}`}
              className={`flex flex-col items-center gap-3 rounded-2xl p-4 border-2 transition-all hover:shadow-md ${
                active === cat.name
                  ? 'border-red-500 bg-red-50'
                  : 'border-transparent bg-white hover:border-red-200'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-3xl shadow-sm`}>
                {cat.emoji}
              </div>
              <span className="text-xs font-semibold text-center text-gray-700 leading-tight">{cat.name}</span>
            </Link>
          ))}
        </div>

        {active && (
          <div className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Live streams in <span className="text-red-600">{active}</span></h2>
              <Link href="/browse" className="text-sm text-gray-400 hover:text-gray-600">Clear filter</Link>
            </div>
            <div className="rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
              <p className="text-gray-400 text-lg">No live streams in this category yet.</p>
              <p className="text-sm text-gray-300 mt-2">Check back soon or <Link href="/feed" className="text-red-500 hover:underline">browse all live streams</Link>.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function BrowsePage() {
  return (
    <Suspense>
      <BrowseContent />
    </Suspense>
  )
}
