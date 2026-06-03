import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/users?search=query — search users by name or email
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search')?.trim()

  if (!search || search.length < 2) {
    return NextResponse.json({ data: [] })
  }

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ],
      NOT: { id: session.user.id }, // exclude self from results
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
    },
    take: 10,
  })

  return NextResponse.json({ data: users })
}
