import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { generateAgoraToken } from '@/lib/agora'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { channel, uid, role } = await req.json()
  const token = generateAgoraToken(channel, uid, role)
  return NextResponse.json({ token })
}
