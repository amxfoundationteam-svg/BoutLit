'use client'
import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface Product {
  id: string; title: string; price: number; inventory: number; imageUrl: string | null
}

interface Props { product: Product; walletBalance: number }

function CheckoutForm({ clientSecret, rewardAmount, onSuccess }: {
  clientSecret: string; rewardAmount: number; onSuccess: () => void
}) {
  const stripe   = useStripe()
  const elements = useElements()
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: 'if_required',
    })
    setLoading(false)
    if (error) { setError(error.message ?? 'Payment failed'); return }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
        You will earn <strong>${(rewardAmount / 100).toFixed(2)}</strong> in wallet credits after this purchase!
      </div>
      <PaymentElement />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={loading || !stripe}
        className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
        {loading ? 'Processing…' : 'Pay now'}
      </button>
    </form>
  )
}

export function ProductCard({ product, walletBalance }: Props) {
  const [open, setOpen]             = useState(false)
  const [clientSecret, setCS]       = useState<string | null>(null)
  const [rewardAmount, setReward]   = useState(0)
  const [useWallet, setUseWallet]   = useState(false)
  const [walletApplied, setWA]      = useState(0)
  const [chargeAmount, setCA]       = useState(0)
  const [success, setSuccess]       = useState(false)
  const [loading, setLoading]       = useState(false)

  async function startCheckout() {
    setLoading(true)
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, quantity: 1, useWalletCredits: useWallet }),
    })
    const data = await res.json()
    setLoading(false)
    if (data.fulfilledByWallet) { setSuccess(true); return }
    setCS(data.clientSecret)
    setReward(data.rewardAmount)
    setWA(data.walletAmountApplied)
    setCA(data.chargeAmount)
    setOpen(true)
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
        <p className="text-2xl">🎉</p>
        <p className="font-semibold text-green-700 mt-2">Order placed!</p>
        <p className="text-sm text-green-600 mt-1">Cashback credited to your wallet.</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3">
      {product.imageUrl && (
        <img src={product.imageUrl} alt={product.title} className="w-full h-40 object-cover rounded-xl" />
      )}
      <div>
        <p className="font-semibold text-gray-800">{product.title}</p>
        <p className="text-xl font-bold text-red-600 mt-1">${(product.price / 100).toFixed(2)}</p>
        <p className="text-xs text-green-600 font-medium">
          Earn ${(product.price * 0.15 / 100).toFixed(2)} cashback
        </p>
      </div>
      {product.inventory === 0 ? (
        <p className="text-sm text-red-500 font-medium">Sold out</p>
      ) : (
        <>
          {walletBalance > 0 && (
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={useWallet} onChange={e => setUseWallet(e.target.checked)} />
              Use ${(Math.min(walletBalance, product.price) / 100).toFixed(2)} wallet credits
            </label>
          )}
          {!open ? (
            <button onClick={startCheckout} disabled={loading}
              className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
              {loading ? 'Loading…' : 'Buy now'}
            </button>
          ) : clientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm clientSecret={clientSecret} rewardAmount={rewardAmount} onSuccess={() => setSuccess(true)} />
            </Elements>
          ) : null}
        </>
      )}
    </div>
  )
}
