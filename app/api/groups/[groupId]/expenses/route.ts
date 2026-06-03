import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createExpenseSchema } from '@/lib/validations'

type Params = { params: { groupId: string } }

// GET /api/groups/[groupId]/expenses — paginated expense list
export async function GET(req: NextRequest, { params }: Params) {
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

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const pageSize = 20

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where: { groupId },
      include: {
        paidBy: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        createdBy: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        splits: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
          },
        },
        _count: { select: { messages: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.expense.count({ where: { groupId } }),
  ])

  return NextResponse.json({
    data: expenses,
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  })
}

// POST /api/groups/[groupId]/expenses — create expense
export async function POST(req: NextRequest, { params }: Params) {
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

  const body = await req.json()
  const parsed = createExpenseSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const { description, amount, currency, paidById, splitType, splits } = parsed.data

  // Validate zero amount
  if (amount <= 0) {
    return NextResponse.json({ error: 'Amount must be greater than ₹0' }, { status: 400 })
  }

  // Validate split sums
  if (splitType === 'UNEQUAL') {
    const sum = splits.reduce((acc, s) => acc + (s.amount || 0), 0)
    if (Math.abs(sum - amount) > 0.01) {
      return NextResponse.json(
        { error: `Split amounts (₹${sum.toFixed(2)}) must equal total (₹${amount.toFixed(2)})` },
        { status: 400 }
      )
    }
  }

  if (splitType === 'PERCENTAGE') {
    const sum = splits.reduce((acc, s) => acc + (s.percentage || 0), 0)
    if (Math.abs(sum - 100) > 0.01) {
      return NextResponse.json(
        { error: `Percentages must sum to 100% (currently ${sum.toFixed(2)}%)` },
        { status: 400 }
      )
    }
  }

  // Calculate amounts for EQUAL and SHARE
  let finalSplits = splits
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

  const expense = await prisma.expense.create({
    data: {
      groupId,
      description,
      amount,
      currency: currency || 'INR',
      paidById,
      splitType,
      createdById: session.user.id,
      splits: {
        create: finalSplits.map((s) => ({
          userId: s.userId,
          amount: s.amount || 0,
          percentage: s.percentage || null,
          shares: s.shares || null,
        })),
      },
    },
    include: {
      paidBy: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
      createdBy: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
      splits: {
        include: {
          user: {
            select: { id: true, name: true, email: true, avatarUrl: true },
          },
        },
      },
    },
  })

  // Touch the group's updatedAt
  await prisma.group.update({
    where: { id: groupId },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ data: expense }, { status: 201 })
}
