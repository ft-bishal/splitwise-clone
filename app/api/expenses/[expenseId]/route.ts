import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateExpenseSchema } from '@/lib/validations'

type Params = { params: { expenseId: string } }

// GET /api/expenses/[expenseId]
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { expenseId } = params

  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: {
      paidBy: { select: { id: true, name: true, email: true, avatarUrl: true } },
      createdBy: { select: { id: true, name: true, email: true, avatarUrl: true } },
      splits: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
      messages: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
        orderBy: { createdAt: 'asc' },
        take: 50,
      },
    },
  })

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
  }

  // Verify user is a group member
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: expense.groupId, userId: session.user.id } },
  })
  if (!membership) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ data: expense })
}

// PUT /api/expenses/[expenseId]
export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { expenseId } = params

  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: { splits: true },
  })

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
  }

  // Only creator or admin can edit
  const membership = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId: expense.groupId, userId: session.user.id },
    },
  })

  const canEdit =
    expense.createdById === session.user.id || membership?.role === 'ADMIN'

  if (!canEdit) {
    return NextResponse.json(
      { error: 'Only the creator or an admin can edit this expense' },
      { status: 403 }
    )
  }

  const body = await req.json()
  const parsed = updateExpenseSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const { description, amount, currency, paidById, splitType, splits } = parsed.data

  // Recalculate splits if provided
  let finalSplits = splits
  if (splits && splitType && amount) {
    if (splitType === 'EQUAL') {
      const each = amount / splits.length
      finalSplits = splits.map((s) => ({ ...s, amount: Math.round(each * 100) / 100 }))
    } else if (splitType === 'SHARE') {
      const totalShares = splits.reduce((acc, s) => acc + (s.shares || 1), 0)
      finalSplits = splits.map((s) => ({
        ...s,
        amount: Math.round((amount * ((s.shares || 1) / totalShares)) * 100) / 100,
      }))
    } else if (splitType === 'PERCENTAGE') {
      finalSplits = splits.map((s) => ({
        ...s,
        amount: Math.round((amount * ((s.percentage || 0) / 100)) * 100) / 100,
      }))
    }
  }

  // Update expense in a transaction
  const updated = await prisma.$transaction(async (tx) => {
    const updatedExpense = await tx.expense.update({
      where: { id: expenseId },
      data: {
        ...(description && { description }),
        ...(amount && { amount }),
        ...(currency && { currency }),
        ...(paidById && { paidById }),
        ...(splitType && { splitType }),
      },
    })

    if (finalSplits && finalSplits.length > 0) {
      await tx.expenseSplit.deleteMany({ where: { expenseId } })
      await tx.expenseSplit.createMany({
        data: finalSplits.map((s) => ({
          expenseId,
          userId: s.userId,
          amount: s.amount || 0,
          percentage: s.percentage || null,
          shares: s.shares || null,
        })),
      })
    }

    return updatedExpense
  })

  return NextResponse.json({ data: updated })
}

// DELETE /api/expenses/[expenseId]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { expenseId } = params

  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
  })

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 })
  }

  const membership = await prisma.groupMember.findUnique({
    where: {
      groupId_userId: { groupId: expense.groupId, userId: session.user.id },
    },
  })

  const canDelete =
    expense.createdById === session.user.id || membership?.role === 'ADMIN'

  if (!canDelete) {
    return NextResponse.json(
      { error: 'Only the creator or an admin can delete this expense' },
      { status: 403 }
    )
  }

  await prisma.expense.delete({ where: { id: expenseId } })

  return NextResponse.json({ message: 'Expense deleted successfully' })
}
