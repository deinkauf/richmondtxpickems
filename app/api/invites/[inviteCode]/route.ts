import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db'

type RouteContext = {
  params: { inviteCode: string }
}

// GET /api/invites/[inviteCode] - Get invite details
export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const invite = await prisma.leagueInvite.findUnique({
      where: { inviteCode: params.inviteCode },
      include: {
        league: {
          include: {
            commissioner: {
              select: {
                username: true,
              },
            },
            _count: {
              select: {
                members: true,
              },
            },
          },
        },
      },
    })

    if (!invite) {
      return NextResponse.json({ error: 'Invite not found' }, { status: 404 })
    }

    // Check if invite is expired
    if (new Date() > invite.expiresAt) {
      return NextResponse.json({ error: 'Invite has expired' }, { status: 410 })
    }

    // Check if invite has already been used
    if (invite.usedByUserId) {
      return NextResponse.json(
        { error: 'Invite has already been used' },
        { status: 410 }
      )
    }

    return NextResponse.json({ invite })
  } catch (error) {
    console.error('Error fetching invite:', error)
    return NextResponse.json(
      { error: 'Failed to fetch invite' },
      { status: 500 }
    )
  }
}

// POST /api/invites/[inviteCode] - Accept an invite
export async function POST(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const invite = await prisma.leagueInvite.findUnique({
      where: { inviteCode: params.inviteCode },
      include: {
        league: true,
      },
    })

    if (!invite) {
      return NextResponse.json({ error: 'Invite not found' }, { status: 404 })
    }

    // Check if invite is expired
    if (new Date() > invite.expiresAt) {
      return NextResponse.json({ error: 'Invite has expired' }, { status: 410 })
    }

    // Check if invite has already been used
    if (invite.usedByUserId) {
      return NextResponse.json(
        { error: 'Invite has already been used' },
        { status: 410 }
      )
    }

    // Check if user is already a member
    const existingMember = await prisma.leagueMember.findUnique({
      where: {
        leagueId_userId: {
          leagueId: invite.leagueId,
          userId: session.user.id,
        },
      },
    })

    if (existingMember) {
      return NextResponse.json(
        { error: 'You are already a member of this league' },
        { status: 400 }
      )
    }

    // Add user to league and mark invite as used
    const [member, updatedInvite] = await prisma.$transaction([
      prisma.leagueMember.create({
        data: {
          leagueId: invite.leagueId,
          userId: session.user.id,
        },
      }),
      prisma.leagueInvite.update({
        where: { id: invite.id },
        data: {
          usedByUserId: session.user.id,
        },
      }),
    ])

    return NextResponse.json({
      message: 'Successfully joined league',
      league: invite.league,
      member,
    })
  } catch (error) {
    console.error('Error accepting invite:', error)
    return NextResponse.json(
      { error: 'Failed to accept invite' },
      { status: 500 }
    )
  }
}
