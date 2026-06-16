import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { StreamStatus } from '@prisma/client'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const stream = await prisma.stream.findUnique({
    where: { id: params.id },
    include: {
      seller:   { select: { displayName: true, avatarUrl: true, userId: true } },
      products: { where: { inventory: { gt: 0 } } },
    },
  })
  if (!stream) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(stream)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { status } = await req.json() as { status: StreamStatus }
  const userId = (session.user as any).id

  const stream = await prisma.stream.findUnique({
    where:   { id: params.id },
    include: { seller: true },
  })
  if (!stream) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (stream.seller.userId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const data: Record<string, unknown> = { status }
  if (status === 'LIVE')  data.startedAt = new Date()
  if (status === 'ENDED') data.endedAt   = new Date()

  const updated = await prisma.stream.update({ where: { id: params.id }, data })
  return NextResponse.json(updated)
}
