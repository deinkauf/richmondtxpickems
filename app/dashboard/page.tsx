import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/session'
import { prisma } from '@/lib/db'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user's leagues
  const leagues = await prisma.league.findMany({
    where: {
      OR: [
        { commissionerId: user.id },
        {
          members: {
            some: {
              userId: user.id,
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

  const isCommissioner = (leagueId: string) => {
    const league = leagues.find(l => l.id === leagueId)
    return league?.commissionerId === user.id
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <Link href="/leagues/create">
          <Button>Create League</Button>
        </Link>
      </div>

      <div className="mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Welcome back, {user.name}!</CardTitle>
            <CardDescription>
              {leagues.length === 0
                ? "You haven't joined any leagues yet. Create your first league to get started!"
                : `You're in ${leagues.length} ${leagues.length === 1 ? 'league' : 'leagues'}`}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-4">Your Leagues</h2>
        {leagues.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <p className="text-center text-muted-foreground mb-4">
                No leagues yet
              </p>
              <div className="flex justify-center">
                <Link href="/leagues/create">
                  <Button>Create Your First League</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {leagues.map((league) => (
              <Link key={league.id} href={`/leagues/${league.id}`}>
                <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                  <CardHeader>
                    <CardTitle>{league.name}</CardTitle>
                    <CardDescription>
                      {league.seasonYear} Season
                      {isCommissioner(league.id) && (
                        <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                          Commissioner
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        Commissioner: {league.commissioner.username}
                      </p>
                      <p className="text-muted-foreground">
                        Members: {league._count.members}
                      </p>
                      <p className="text-muted-foreground">
                        Status: {league.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
