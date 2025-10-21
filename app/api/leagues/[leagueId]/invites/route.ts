import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db'
import { generateInviteCode, getInviteExpiration } from '@/lib/utils/invite'
import { z } from 'zod'

type RouteContext = {
  params: { leagueId: string }
}

const createInviteSchema = z.object({
  email: z.string().email().optional(),
  expiresInDays: z.number().int().min(1).max(30).default(7),
})

// GET /api/leagues/[leagueId]/invites - Get all invites for a league
export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is the commissioner
    const league = await prisma.league.findUnique({
      where: { id: params.leagueId },
      select: { commissionerId: true },
    })

    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }

    if (league.commissionerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Only the commissioner can view invites' },
        { status: 403 }
      )
    }

    const invites = await prisma.leagueInvite.findMany({
      where: { leagueId: params.leagueId },
      include: {
        usedByUser: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ invites })
  } catch (error) {
    console.error('Error fetching invites:', error)
    return NextResponse.json(
      { error: 'Failed to fetch invites' },
      { status: 500 }
    )
  }
}

// POST /api/leagues/[leagueId]/invites - Create a new invite
export async function POST(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is the commissioner
    const league = await prisma.league.findUnique({
      where: { id: params.leagueId },
      select: { commissionerId: true, name: true },
    })

    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }

    if (league.commissionerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Only the commissioner can create invites' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const validatedData = createInviteSchema.parse(body)

    // Generate unique invite code
    let inviteCode = generateInviteCode()

    // Ensure uniqueness (very unlikely collision, but check anyway)
    let existingInvite = await prisma.leagueInvite.findUnique({
      where: { inviteCode },
    })

    while (existingInvite) {
      inviteCode = generateInviteCode()
      existingInvite = await prisma.leagueInvite.findUnique({
        where: { inviteCode },
      })
    }

    const invite = await prisma.leagueInvite.create({
      data: {
        leagueId: params.leagueId,
        email: validatedData.email || '',
        inviteCode,
        expiresAt: getInviteExpiration(validatedData.expiresInDays),
      },
    })

    return NextResponse.json({ invite }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating invite:', error)
    return NextResponse.json(
      { error: 'Failed to create invite' },
      { status: 500 }
    )
  }
}
