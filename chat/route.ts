import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pusherServer } from '@/lib/pusher'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { channel, message } = await req.json()
  const user = session.user as any

  await pusherServer.trigger(`stream-${channel}`, 'chat-message', {
    userId: user.id,
    name:   user.name,
    message,
    ts:     Date.now(),
  })

  return NextResponse.json({ ok: true })
}
