import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createSettlementSchema } from '@/lib/validations'

type Params = { params: { groupId: string } }

// GET /api/groups/[groupId]/settlements
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params

  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })
  if (!membership) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const settlements = await prisma.settlement.findMany({
    where: { groupId },
    include: {
      payer: { select: { id: true, name: true, email: true, avatarUrl: true } },
      payee: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ data: settlements })
}

// POST /api/groups/[groupId]/settlements
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params
  const body = await req.json()
  const parsed = createSettlementSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const { payeeId, amount, note } = parsed.data

  // Disallow self-settlement
  if (payeeId === session.user.id) {
    return NextResponse.json(
      { error: 'Cannot record a payment to yourself' },
      { status: 400 }
    )
  }

  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })
  if (!membership) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const settlement = await prisma.settlement.create({
    data: {
      groupId,
      payerId: session.user.id,
      payeeId,
      amount,
      note,
    },
    include: {
      payer: { select: { id: true, name: true, email: true, avatarUrl: true } },
      payee: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  })

  // Touch group updatedAt
  await prisma.group.update({
    where: { id: groupId },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ data: settlement }, { status: 201 })
}
