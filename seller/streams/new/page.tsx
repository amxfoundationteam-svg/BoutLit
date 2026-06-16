'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
  'Apparel & Clothing','Footwear & Shoes','Accessories & Jewelry','Beauty & Personal Care',
  'Health & Wellness','Electronics & Gadgets','Home & Kitchen','Furniture & Home Decor',
  'Pet Supplies','Toys & Games','Books & Media','Sports & Outdoors','Automotive','Baby & Kids',
  'Groceries & Food','Beverages & Snacks','Office Supplies','Tools & Home Improvement',
  'Garden & Outdoor','Luggage & Travel','Holiday Collections','Digital Products','Subscriptions','Gift Cards',
]

export default function NewStreamPage() {
  const router = useRouter()
  const [form, setForm] = useState({ title: '', description: '', scheduledAt: '', thumbnailUrl: '', category: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/streams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, scheduledAt: form.scheduledAt || null }),
    })
    setLoading(false)
    if (!res.ok) { setError('Failed to create stream'); return }
    const data = await res.json()
    router.push(`/seller/streams/${data.id}/live`)
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-24 pb-10 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Create a stream</h1>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-100 bg-white p-8 space-y-5">
        {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Title *</label>
          <input
            type="text" required value={form.title} placeholder="What's your stream about?"
            onChange={e => set('title', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Category</label>
          <select
            value={form.category} onChange={e => set('category', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">Select a category</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={form.description} placeholder="Tell viewers what you'll be selling…"
            onChange={e => set('description', e.target.value)} rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Schedule (optional)</label>
          <input
            type="datetime-local" value={form.scheduledAt}
            onChange={e => set('scheduledAt', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Thumbnail URL</label>
          <input
            type="url" value={form.thumbnailUrl} placeholder="https://..."
            onChange={e => set('thumbnailUrl', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <button type="submit" disabled={loading}
          className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
          {loading ? 'Creating…' : 'Create stream'}
        </button>
      </form>
    </div>
  )
}
