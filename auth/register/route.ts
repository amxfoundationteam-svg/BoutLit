import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { Role } from '@prisma/client'

export async function POST(req: NextRequest) {
  const { name, email, password, role } = await req.json()

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const userRole: Role = role === 'SELLER' ? 'SELLER' : 'BUYER'

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: userRole,
      wallet: { create: { balance: 0 } },
      ...(userRole === 'SELLER' && {
        sellerProfile: { create: { displayName: name } },
      }),
    },
  })

  return NextResponse.json({ id: user.id, email: user.email, role: user.role }, { status: 201 })
}
