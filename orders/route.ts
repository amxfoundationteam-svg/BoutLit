import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const buyerId = (session.user as any).id
  const orders = await prisma.order.findMany({
    where:   { buyerId },
    include: { product: { select: { title: true, imageUrl: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}
