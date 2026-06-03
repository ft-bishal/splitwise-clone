import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

type Params = { params: { groupId: string; userId: string } }

// DELETE /api/groups/[groupId]/members/[userId]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId, userId } = params

  // Only admins can remove members (or self-removal)
  const requesterMembership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })

  const isSelf = userId === session.user.id
  const isAdmin = requesterMembership?.role === 'ADMIN'

  if (!requesterMembership || (!isSelf && !isAdmin)) {
    return NextResponse.json(
      { error: 'Only admins can remove other members' },
      { status: 403 }
    )
  }

  // Check if member has unsettled balances
  const memberExpenses = await prisma.expense.findMany({
    where: {
      groupId,
      OR: [{ paidById: userId }, { splits: { some: { userId } } }],
    },
    include: { splits: true },
  })

  const settlements = await prisma.settlement.findMany({
    where: {
      groupId,
      OR: [{ payerId: userId }, { payeeId: userId }],
    },
  })

  // Calculate net balance
  let net = 0
  for (const expense of memberExpenses) {
    if (expense.paidById === userId) {
      net += Number(expense.amount)
    }
    for (const split of expense.splits) {
      if (split.userId === userId) {
        net -= Number(split.amount)
      }
    }
  }
  for (const s of settlements) {
    if (s.payerId === userId) net += Number(s.amount)
    if (s.payeeId === userId) net -= Number(s.amount)
  }

  if (Math.abs(net) > 0.01) {
    return NextResponse.json(
      {
        error: `Cannot remove member with unsettled balance of ₹${Math.abs(net).toFixed(2)}`,
      },
      { status: 400 }
    )
  }

  await prisma.groupMember.delete({
    where: { groupId_userId: { groupId, userId } },
  })

  return NextResponse.json({ message: 'Member removed successfully' })
}
