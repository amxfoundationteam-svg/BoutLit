import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import Stripe from 'stripe'

export const config = { api: { bodyParser: false } }

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent
    const { orderId, buyerId, productId, rewardAmount, walletAmountApplied } = pi.metadata

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order || order.status === 'PAID') return NextResponse.json({ received: true })

    const reward = parseInt(rewardAmount, 10)
    const walletSpend = parseInt(walletAmountApplied, 10)
    const qty = order.quantity

    await prisma.$transaction(async tx => {
      await tx.order.update({ where: { id: orderId }, data: { status: 'PAID' } })

      await tx.product.update({
        where: { id: productId },
        data:  { inventory: { decrement: qty } },
      })

      // Deduct wallet credits that were applied
      if (walletSpend > 0) {
        await tx.wallet.update({ where: { userId: buyerId }, data: { balance: { decrement: walletSpend } } })
        await tx.walletTx.create({
          data: { userId: buyerId, type: 'SPEND', amount: -walletSpend, orderId, note: 'Wallet credits applied' },
        })
      }

      // Credit 15% reward
      await tx.wallet.upsert({
        where:  { userId: buyerId },
        create: { userId: buyerId, balance: reward },
        update: { balance: { increment: reward } },
      })
      await tx.walletTx.create({
        data: { userId: buyerId, type: 'REWARD', amount: reward, orderId, note: '15% cashback reward' },
      })
    })
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object as Stripe.PaymentIntent
    const { orderId } = pi.metadata
    if (orderId) {
      await prisma.order.update({ where: { id: orderId }, data: { status: 'CANCELLED' } })
    }
  }

  return NextResponse.json({ received: true })
}
