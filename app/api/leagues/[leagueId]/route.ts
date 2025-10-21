import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db'
import { updateLeagueSchema } from '@/lib/validations/league'
import { z } from 'zod'

type RouteContext = {
  params: { leagueId: string }
}

// GET /api/leagues/[leagueId] - Get a specific league
export async function GET(
  req: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const league = await prisma.league.findUnique({
      where: { id: params.leagueId },
      include: {
        commissioner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        members: {
          where: { isActive: true },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                profileImageUrl: true,
              },
            },
          },
          orderBy: {
            totalPoints: 'desc',
          },
        },
        _count: {
          select: {
            members: true,
            leagueGames: true,
          },
        },
      },
    })

    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }

    // Check if user is a member or commissioner
    const isMember = league.members.some(
      (member) => member.userId === session.user.id
    )
    const isCommissioner = league.commissionerId === session.user.id

    if (!isMember && !isCommissioner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ league, isCommissioner })
  } catch (error) {
    console.error('Error fetching league:', error)
    return NextResponse.json(
      { error: 'Failed to fetch league' },
      { status: 500 }
    )
  }
}

// PATCH /api/leagues/[leagueId] - Update a league (commissioner only)
export async function PATCH(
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
        { error: 'Only the commissioner can update the league' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const validatedData = updateLeagueSchema.parse(body)

    const updatedLeague = await prisma.league.update({
      where: { id: params.leagueId },
      data: validatedData,
      include: {
        commissioner: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({ league: updatedLeague })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating league:', error)
    return NextResponse.json(
      { error: 'Failed to update league' },
      { status: 500 }
    )
  }
}

// DELETE /api/leagues/[leagueId] - Delete a league (commissioner only)
export async function DELETE(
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
        { error: 'Only the commissioner can delete the league' },
        { status: 403 }
      )
    }

    await prisma.league.delete({
      where: { id: params.leagueId },
    })

    return NextResponse.json({ message: 'League deleted successfully' })
  } catch (error) {
    console.error('Error deleting league:', error)
    return NextResponse.json(
      { error: 'Failed to delete league' },
      { status: 500 }
    )
  }
}
