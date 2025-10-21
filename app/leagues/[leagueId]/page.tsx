import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/session'
import { prisma } from '@/lib/db'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function LeaguePage({
  params,
}: {
  params: { leagueId: string }
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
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
            },
          },
        },
        orderBy: {
          totalPoints: 'desc',
        },
      },
    },
  })

  if (!league) {
    redirect('/dashboard')
  }

  const isMember = league.members.some((member) => member.userId === user.id)
  const isCommissioner = league.commissionerId === user.id

  if (!isMember && !isCommissioner) {
    redirect('/dashboard')
  }

  const settings = league.settings as any

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">{league.name}</h1>
          <p className="text-muted-foreground">
            {league.seasonYear} Season
            {isCommissioner && (
              <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                You are the Commissioner
              </span>
            )}
          </p>
        </div>
        {isCommissioner && (
          <Link href={`/leagues/${league.id}/admin`}>
            <Button>Admin Dashboard</Button>
          </Link>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>League Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Commissioner:</span>
              <span className="text-sm text-muted-foreground">
                {league.commissioner.username}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Members:</span>
              <span className="text-sm text-muted-foreground">
                {league.members.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Status:</span>
              <span className="text-sm text-muted-foreground">
                {league.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Pick Visibility:</span>
              <span className="text-sm text-muted-foreground">
                {settings?.picksVisibleBeforeGames ? 'Visible' : 'Hidden until games start'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Games selected this week will appear here in Phase 3
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members ({league.members.length})</CardTitle>
          <CardDescription>
            League standings and member statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {league.members.map((member, index) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-muted-foreground w-6">
                    #{index + 1}
                  </span>
                  <div>
                    <p className="font-medium">{member.user.username}</p>
                    {member.userId === league.commissionerId && (
                      <p className="text-xs text-muted-foreground">Commissioner</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{member.totalPoints} pts</p>
                  <p className="text-xs text-muted-foreground">
                    {member.totalCorrectPicks}/{member.totalPicks} correct
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
