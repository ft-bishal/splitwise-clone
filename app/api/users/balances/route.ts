import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calculateUserOverallBalance } from '@/lib/balance'

// GET /api/users/balances — overall balance summary across all groups
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  // Get all groups the user is in
  const memberships = await prisma.groupMember.findMany({
    where: { userId },
    include: {
      group: {
        include: {
          expenses: {
            include: { splits: true },
          },
          settlements: true,
        },
      },
    },
  })

  const allExpenses = memberships.flatMap((m) => m.group.expenses)
  const allSettlements = memberships.flatMap((m) => m.group.settlements)

  const overall = calculateUserOverallBalance(allExpenses, allSettlements, userId)

  // Per-group breakdown
  const byGroup = memberships.map((m) => {
    const group = m.group
    const groupBalance = calculateUserOverallBalance(
      group.expenses,
      group.settlements,
      userId
    )
    return {
      groupId: group.id,
      groupName: group.name,
      groupEmoji: group.emoji,
      netBalance: groupBalance.netBalance,
    }
  })

  return NextResponse.json({
    data: {
      ...overall,
      byGroup,
    },
  })
}
