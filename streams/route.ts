import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const streams = await prisma.stream.findMany({
    where: { status: { in: ['LIVE', 'SCHEDULED'] } },
    include: { seller: { select: { displayName: true, avatarUrl: true } }, products: true },
    orderBy: [{ status: 'asc' }, { scheduledAt: 'asc' }],
  })
  return NextResponse.json(streams)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const seller = await prisma.sellerProfile.findUnique({ where: { userId } })
  if (!seller) return NextResponse.json({ error: 'Not a seller' }, { status: 403 })

  const { title, description, scheduledAt, thumbnailUrl, category } = await req.json()

  const stream = await prisma.stream.create({
    data: {
      sellerId:    seller.id,
      title,
      description,
      thumbnailUrl,
      category,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    },
  })

  return NextResponse.json(stream, { status: 201 })
}
