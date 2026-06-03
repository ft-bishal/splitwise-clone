import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calculateGroupBalances } from '@/lib/balance'

type Params = { params: { groupId: string } }

// GET /api/groups/[groupId]/balances — simplified debt graph
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params

  // Verify membership
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })
  if (!membership) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const [expenses, settlements, members] = await Promise.all([
    prisma.expense.findMany({
      where: { groupId },
      include: { splits: true },
    }),
    prisma.settlement.findMany({ where: { groupId } }),
    prisma.groupMember.findMany({
      where: { groupId },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    }),
  ])

  const transactions = calculateGroupBalances(expenses, settlements)

  // Enrich with user data
  const userMap = new Map(members.map((m) => [m.userId, m.user]))

  const enriched = transactions
    .filter((t) => t.amount > 0.01)
    .map((t) => ({
      ...t,
      fromUser: userMap.get(t.from),
      toUser: userMap.get(t.to),
    }))

  const totalSpent = expenses.reduce((acc, e) => acc + Number(e.amount), 0)

  return NextResponse.json({
    data: {
      transactions: enriched,
      totalSpent: Math.round(totalSpent * 100) / 100,
      memberCount: members.length,
    },
  })
}
