import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { stripe, calcFees } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const buyerId = (session.user as any).id
  const { productId, quantity = 1, useWalletCredits = false } = await req.json()

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { seller: true },
  })
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  if (product.inventory < quantity) return NextResponse.json({ error: 'Insufficient inventory' }, { status: 409 })
  if (!product.seller.stripeOnboarded || !product.seller.stripeAccountId) {
    return NextResponse.json({ error: 'Seller not ready to receive payments' }, { status: 422 })
  }

  const subtotal = product.price * quantity
  const { platformFee, sellerAmount, rewardAmount } = calcFees(subtotal)

  // Optionally deduct wallet credits
  let walletAmountApplied = 0
  let chargeAmount = subtotal
  if (useWalletCredits) {
    const wallet = await prisma.wallet.findUnique({ where: { userId: buyerId } })
    const available = wallet?.balance ?? 0
    walletAmountApplied = Math.min(available, subtotal)
    chargeAmount = Math.max(0, subtotal - walletAmountApplied)
  }

  // Create pending order first so we have an ID
  const order = await prisma.order.create({
    data: {
      buyerId,
      productId,
      quantity,
      subtotal,
      platformFee,
      sellerAmount,
      rewardAmount,
      walletAmountApplied,
      status: 'PENDING',
    },
  })

  if (chargeAmount === 0) {
    // Fully covered by wallet — no Stripe charge needed
    await fulfillOrder(order.id, buyerId, walletAmountApplied, rewardAmount, productId, quantity)
    return NextResponse.json({ orderId: order.id, fulfilledByWallet: true })
  }

  const adjustedFee = Math.round(platformFee * (chargeAmount / subtotal))

  const paymentIntent = await stripe.paymentIntents.create({
    amount: chargeAmount,
    currency: 'usd',
    application_fee_amount: adjustedFee,
    transfer_data: { destination: product.seller.stripeAccountId },
    metadata: {
      orderId:   order.id,
      buyerId,
      productId,
      rewardAmount: rewardAmount.toString(),
      walletAmountApplied: walletAmountApplied.toString(),
    },
  })

  await prisma.order.update({
    where: { id: order.id },
    data:  { stripePaymentIntentId: paymentIntent.id },
  })

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    orderId: order.id,
    subtotal,
    chargeAmount,
    walletAmountApplied,
    rewardAmount,
  })
}

async function fulfillOrder(
  orderId: string,
  buyerId: string,
  walletAmountApplied: number,
  rewardAmount: number,
  productId: string,
  quantity: number,
) {
  await prisma.$transaction([
    prisma.order.update({ where: { id: orderId }, data: { status: 'PAID' } }),
    prisma.product.update({ where: { id: productId }, data: { inventory: { decrement: quantity } } }),
    prisma.wallet.update({ where: { userId: buyerId }, data: { balance: { decrement: walletAmountApplied } } }),
    prisma.walletTx.create({
      data: { userId: buyerId, type: 'SPEND', amount: -walletAmountApplied, orderId, note: 'Wallet credits applied' },
    }),
    prisma.wallet.upsert({
      where:  { userId: buyerId },
      create: { userId: buyerId, balance: rewardAmount },
      update: { balance: { increment: rewardAmount } },
    }),
    prisma.walletTx.create({
      data: { userId: buyerId, type: 'REWARD', amount: rewardAmount, orderId, note: '15% cashback reward' },
    }),
  ])
}
