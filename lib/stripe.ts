import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const PLATFORM_FEE_RATE = 0.20   // 20% charged to buyer
export const SELLER_RATE       = 0.80   // 80% goes to seller
export const BUYER_REWARD_RATE = 0.15   // 15% of subtotal credited to buyer wallet
export const PLATFORM_NET_RATE = 0.05   // 5% platform keeps

export function calcFees(subtotalCents: number) {
  const platformFee   = Math.round(subtotalCents * PLATFORM_FEE_RATE)
  const sellerAmount  = Math.round(subtotalCents * SELLER_RATE)
  const rewardAmount  = Math.round(subtotalCents * BUYER_REWARD_RATE)
  return { platformFee, sellerAmount, rewardAmount }
}
