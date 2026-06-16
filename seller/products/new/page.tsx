'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Stream = { id: string; title: string }

export default function NewProductPage() {
  const router = useRouter()
  const [form, setForm] = useState({ title: '', description: '', price: '', inventory: '', imageUrl: '', streamId: '' })
  const [streams, setStreams] = useState<Stream[]>([])
  const [loading, setLoading] = useState(false)

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  useEffect(() => {
    fetch('/api/streams').then(r => r.json()).then(setStreams)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        price:     parseFloat(form.price),
        inventory: parseInt(form.inventory, 10),
        streamId:  form.streamId || null,
      }),
    })
    setLoading(false)
    if (res.ok) router.push('/seller/dashboard')
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-24 pb-10 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Add a product</h1>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-100 bg-white p-8 space-y-5">
        {[
          { key: 'title',       label: 'Product name',  type: 'text',   placeholder: '',        required: true },
          { key: 'description', label: 'Description',   type: 'text',   placeholder: 'Optional' },
          { key: 'price',       label: 'Price ($)',      type: 'number', placeholder: '29.99',   required: true },
          { key: 'inventory',   label: 'Quantity',       type: 'number', placeholder: '10',      required: true },
          { key: 'imageUrl',    label: 'Image URL',      type: 'url',    placeholder: 'https://...' },
        ].map(f => (
          <div key={f.key}>
            <label className="mb-1 block text-sm font-medium text-gray-700">{f.label}</label>
            <input
              type={f.type} value={(form as any)[f.key]} placeholder={f.placeholder}
              onChange={e => set(f.key, e.target.value)} required={f.required}
              step={f.key === 'price' ? '0.01' : undefined} min={f.key === 'price' || f.key === 'inventory' ? '0' : undefined}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        ))}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Pin to stream (optional)</label>
          <select value={form.streamId} onChange={e => set('streamId', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
            <option value="">None</option>
            {streams.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </div>
        <button type="submit" disabled={loading}
          className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
          {loading ? 'Saving…' : 'Add product'}
        </button>
      </form>
    </div>
  )
}
