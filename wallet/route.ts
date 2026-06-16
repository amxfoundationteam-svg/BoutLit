import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id

  const [wallet, txs] = await prisma.$transaction([
    prisma.wallet.upsert({
      where:  { userId },
      create: { userId, balance: 0 },
      update: {},
    }),
    prisma.walletTx.findMany({
      where:   { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ])

  return NextResponse.json({ balance: wallet.balance, transactions: txs })
}
