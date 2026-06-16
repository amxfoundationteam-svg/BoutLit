import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

// POST /api/stripe/connect  — create or fetch onboarding link for seller
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const seller = await prisma.sellerProfile.findUnique({ where: { userId } })
  if (!seller) return NextResponse.json({ error: 'Not a seller' }, { status: 403 })

  let accountId = seller.stripeAccountId

  if (!accountId) {
    const account = await stripe.accounts.create({ type: 'express' })
    accountId = account.id
    await prisma.sellerProfile.update({ where: { userId }, data: { stripeAccountId: accountId } })
  }

  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${process.env.NEXTAUTH_URL}/seller/dashboard?stripe=refresh`,
    return_url:  `${process.env.NEXTAUTH_URL}/seller/dashboard?stripe=success`,
    type: 'account_onboarding',
  })

  return NextResponse.json({ url: accountLink.url })
}

// GET /api/stripe/connect  — check onboarding status
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const seller = await prisma.sellerProfile.findUnique({ where: { userId } })
  if (!seller?.stripeAccountId) return NextResponse.json({ onboarded: false })

  const account = await stripe.accounts.retrieve(seller.stripeAccountId)
  const onboarded = account.charges_enabled

  if (onboarded && !seller.stripeOnboarded) {
    await prisma.sellerProfile.update({ where: { userId }, data: { stripeOnboarded: true } })
  }

  return NextResponse.json({ onboarded })
}
