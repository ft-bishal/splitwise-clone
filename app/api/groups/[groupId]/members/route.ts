import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { addMemberSchema } from '@/lib/validations'

type Params = { params: { groupId: string } }

// POST /api/groups/[groupId]/members — add member by email
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { groupId } = params
  const body = await req.json()
  const parsed = addMemberSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  // Check requester is a member (any role can add)
  const requesterMembership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: session.user.id } },
  })

  if (!requesterMembership) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Find user by email
  const userToAdd = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, name: true, email: true, avatarUrl: true },
  })

  if (!userToAdd) {
    return NextResponse.json(
      { error: 'No user found with that email address' },
      { status: 404 }
    )
  }

  // Check if already a member
  const existing = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: userToAdd.id } },
  })

  if (existing) {
    return NextResponse.json(
      { error: 'This user is already a member of the group' },
      { status: 409 }
    )
  }

  const member = await prisma.groupMember.create({
    data: {
      groupId,
      userId: userToAdd.id,
      role: 'MEMBER',
    },
    include: {
      user: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
    },
  })

  return NextResponse.json({ data: member }, { status: 201 })
}
