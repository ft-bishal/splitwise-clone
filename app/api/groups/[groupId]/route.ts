import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateGroupSchema } from '@/lib/validations'

type Params = { params: { groupId: string } }

// GET /api/groups/[groupId]
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true, avatarUrl: true },
          },
        },
        orderBy: { joinedAt: 'asc' },
      },
      expenses: {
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
        take: 20,
      },
      _count: { select: { expenses: true } },
    },
  })

  if (!group) {
    return NextResponse.json({ error: 'Group not found' }, { status: 404 })
  }

  // Check user is a member
  const isMember = group.members.some((m) => m.userId === session.user!.id)
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ data: group })
}

// PUT /api/groups/[groupId]
export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params
  const body = await req.json()
  const parsed = updateGroupSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  // Check user is admin
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })

  if (!membership || membership.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Only admins can edit groups' }, { status: 403 })
  }

  const group = await prisma.group.update({
    where: { id: groupId },
    data: parsed.data,
  })

  return NextResponse.json({ data: group })
}

// DELETE /api/groups/[groupId]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params

  // Check user is admin
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })

  if (!membership || membership.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Only admins can delete groups' }, { status: 403 })
  }

  await prisma.group.delete({ where: { id: groupId } })

  return NextResponse.json({ message: 'Group deleted successfully' })
}
