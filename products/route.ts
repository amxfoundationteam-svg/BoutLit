import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const seller = await prisma.sellerProfile.findUnique({ where: { userId } })
  if (!seller) return NextResponse.json({ error: 'Not a seller' }, { status: 403 })
  const products = await prisma.product.findMany({ where: { sellerId: seller.id }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json(products)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const seller = await prisma.sellerProfile.findUnique({ where: { userId } })
  if (!seller) return NextResponse.json({ error: 'Not a seller' }, { status: 403 })

  const { title, description, price, inventory, imageUrl, streamId } = await req.json()
  const product = await prisma.product.create({
    data: { sellerId: seller.id, title, description, price: Math.round(price * 100), inventory, imageUrl, streamId },
  })
  return NextResponse.json(product, { status: 201 })
}
