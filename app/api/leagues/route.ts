import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db'
import { createLeagueSchema } from '@/lib/validations/league'
import { z } from 'zod'

// GET /api/leagues - Get all leagues for the current user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const leagues = await prisma.league.findMany({
      where: {
        OR: [
          { commissionerId: session.user.id },
          {
            members: {
              some: {
                userId: session.user.id,
                isActive: true,
              },
            },
          },
        ],
      },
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
              },
            },
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ leagues })
  } catch (error) {
    console.error('Error fetching leagues:', error)
    return NextResponse.json(
      { error: 'Failed to fetch leagues' },
      { status: 500 }
    )
  }
}

// POST /api/leagues - Create a new league
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validatedData = createLeagueSchema.parse(body)

    // Create the league
    const league = await prisma.league.create({
      data: {
        name: validatedData.name,
        commissionerId: session.user.id,
        seasonYear: validatedData.seasonYear,
        settings: validatedData.settings,
      },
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

    // Automatically add the commissioner as a member
    await prisma.leagueMember.create({
      data: {
        leagueId: league.id,
        userId: session.user.id,
      },
    })

    return NextResponse.json({ league }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating league:', error)
    return NextResponse.json(
      { error: 'Failed to create league' },
      { status: 500 }
    )
  }
}
